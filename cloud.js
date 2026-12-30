// All app data lives in Supabase. The browser keeps only the login token (sb_rt).
(function () {
  var real = window.localStorage, P = Storage.prototype;
  var rGet = P.getItem.bind(real), rSet = P.setItem.bind(real), rDel = P.removeItem.bind(real);
  var mem = {}, pending = {}, stamps = {}, ready = false, queued = false, token, uid, expires = 0, last = 0;

  window.SB_URL = window.SB_URL || "https://jxelclpotqbalzbwibut.supabase.co";
  window.SB_KEY = window.SB_KEY || "sb_publishable_wwVMcQ2OvEM4xgWnnCe9_w_minDF-L-";

  function http(method, path, body, headers) {
    var x = new XMLHttpRequest();
    x.open(method, SB_URL + path, false); // synchronous: the app reads its data synchronously
    x.setRequestHeader("apikey", SB_KEY);
    x.setRequestHeader("Content-Type", "application/json");
    if (token) x.setRequestHeader("Authorization", "Bearer " + token);
    for (var h in headers || {}) x.setRequestHeader(h, headers[h]);
    x.send(body ? JSON.stringify(body) : null);
    if (x.status >= 300) { var e = new Error(x.responseText); e.status = x.status; throw e; }
    return x.responseText ? JSON.parse(x.responseText) : null;
  }
  function auth(type, body) {
    token = null;
    var r = http("POST", "/auth/v1/token?grant_type=" + type, body);
    token = r.access_token; uid = r.user.id; expires = Date.now() + (r.expires_in - 60) * 1000;
    rSet("sb_rt", r.refresh_token);
  }
  function auto() { return !!(window.SB_EMAIL && window.SB_PASS); }
  function signIn() { auth("password", { email: SB_EMAIL, password: SB_PASS }); }
  function fresh() {
    if (Date.now() <= expires) return;
    var rt = rGet("sb_rt");
    if (!rt) return signIn();
    try { auth("refresh_token", { refresh_token: rt }); }
    catch (e) { if (!auto() || (e.status !== 400 && e.status !== 401)) throw e; signIn(); }
  }

  function screen(html) {
    function show() {
      var d = document.getElementById("kcloud") || document.body.appendChild(document.createElement("div"));
      d.id = "kcloud"; d.dir = "rtl";
      d.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:#0f766e;color:#fff;display:grid;place-content:center;gap:10px;text-align:center;padding:24px;font:16px Cairo,sans-serif";
      d.innerHTML = html;
    }
    document.body ? show() : addEventListener("DOMContentLoaded", show);
  }
  function login(msg) {
    screen("<b>" + (msg || "تسجيل الدخول") + '</b><input id="sbm" type="email" placeholder="الإيميل" dir="ltr"><input id="sbp" type="password" placeholder="كلمة السر" dir="ltr"><button id="sbb">دخول</button>');
    document.addEventListener("click", function (e) {
      if (e.target.id !== "sbb") return;
      try { auth("password", { email: document.getElementById("sbm").value.trim(), password: document.getElementById("sbp").value }); location.reload(); }
      catch (err) { alert("فشل الدخول، راجع البيانات والنت"); }
    });
  }

  var base = {}, dirtyAt = {}; // base: last value both sides agreed on
  // keep my change only for the items I really changed; take the other device's for the rest
  function merge(old, mine, theirs) {
    try {
      var o = JSON.parse(old), m = JSON.parse(mine), t = JSON.parse(theirs);
      if (!o || !m || !t || typeof m !== "object" || typeof t !== "object") return mine;
      var same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
      var byId = Array.isArray(m) && m.concat(t).every(function (x) { return x && (x.id !== undefined || x.t !== undefined); });
      var key = function (x) { return x.id !== undefined ? x.id : x.t; };
      var index = function (v) { var r = {}; Object.keys(v || {}).forEach(function (k) { r[byId ? key(v[k]) : k] = v[k]; }); return r; };
      var O = index(o), M = index(m), T = index(t), out = Array.isArray(m) ? [] : {};
      var ids = Object.keys(T); Object.keys(M).forEach(function (k) { if (!(k in T)) ids.push(k); });
      ids.forEach(function (k) {
        var v = same(M[k], O[k]) ? T[k] : M[k];
        if (v === undefined) return;
        if (byId) out.push(v); else out[k] = v;
      });
      return JSON.stringify(out);
    } catch (e) { return mine; }
  }
  function inList(keys) { return "k=in.(" + encodeURIComponent(keys.map(function (k) { return '"' + k.replace(/["\\]/g, "\\$&") + '"'; }).join(",")) + ")"; }
  function redraw(changed) {
    setTimeout(function () { (window.kvHooks || []).forEach(function (f) { try { f(changed); } catch (e) { console.error(e); } }); }, 0);
  }
  // before saving: did another device change the same data since we last saw it?
  function reconcile() {
    var rows = http("GET", "/rest/v1/kv?select=k,v,updated_at&" + inList(Object.keys(pending)));
    var changed = [], userAction = Date.now() - last < 3000;
    rows.forEach(function (x) {
      if (stamps[x.k] === x.updated_at) return;
      stamps[x.k] = x.updated_at;
      if (x.v === pending[x.k]) return;
      if (userAction && x.v !== null && pending[x.k] !== null) {
        pending[x.k] = mem[x.k] = merge(base[x.k], pending[x.k], x.v);
      } else if (!userAction) { // automatic save (running timers): the other device wins
        delete pending[x.k];
        if (x.v === null) delete mem[x.k]; else mem[x.k] = x.v;
      }
      base[x.k] = x.v;
      changed.push(x.k);
    });
    if (changed.length) redraw(changed);
  }

  function flush() {
    queued = false;
    var keys = Object.keys(pending);
    if (!keys.length) return true;
    try {
      fresh();
      reconcile();
      keys = Object.keys(pending);
      if (!keys.length) return true;
      var rows = keys.map(function (k) { return { owner: uid, k: k, v: pending[k] }; });
      http("POST", "/rest/v1/kv?on_conflict=owner,k&select=k,updated_at", rows, { Prefer: "resolution=merge-duplicates,return=representation" })
        .forEach(function (x) { stamps[x.k] = x.updated_at; });
      keys.forEach(function (k) { base[k] = pending[k]; });
      pending = {};
      var box = document.getElementById("kcloud"); if (box) box.remove();
      return true;
    } catch (e) {
      screen("<b>الحفظ فشل، راجع النت</b><span>ما تقفلش التطبيق، هنحاول تاني</span>");
      return false;
    }
  }
  var writes = 0;
  function write(k, v) {
    dirtyAt[k] = ++writes;
    if (v === null) delete mem[k]; else mem[k] = v;
    if (!ready) return;
    pending[k] = v;
    if (!queued) { queued = true; queueMicrotask(flush); }
  }

  var api = {
    getItem: function (k) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; },
    setItem: function (k, v) { v = String(v); if (mem[k] !== v) write(String(k), v); },
    removeItem: function (k) { if (k in mem) write(k, null); },
    clear: function () { Object.keys(mem).forEach(api.removeItem); },
    key: function (i) { var k = Object.keys(mem)[i]; return k === undefined ? null : k; }
  };
  var proxy = new Proxy(mem, {
    get: function (t, p) { return p === "length" ? Object.keys(t).length : api.hasOwnProperty(p) ? P[p] : t[p]; },
    set: function (t, p, v) { proxy.setItem(p, v); return true; },
    deleteProperty: function (t, p) { proxy.removeItem(p); return true; }
  });
  // override on the prototype, so the app's own permission hook wraps these
  Object.keys(api).forEach(function (n) {
    var native = P[n];
    P[n] = function () { return (this === proxy ? api[n] : native).apply(this, arguments); };
  });
  Object.defineProperty(window, "localStorage", { configurable: true, value: proxy });

  // replaces IndexedDB for order images
  window.kvImages = {
    get: function (id) { var v = proxy.getItem("img:" + JSON.stringify(id)); return { result: v ? JSON.parse(v).val : undefined }; },
    put: function (val, id) { proxy.setItem("img:" + JSON.stringify(id), JSON.stringify({ val: val })); return {}; },
    delete: function (id) { proxy.removeItem("img:" + JSON.stringify(id)); return {}; },
    getAllKeys: function () { return { result: Object.keys(mem).filter(function (k) { return k.indexOf("img:") === 0; }).map(function (k) { return JSON.parse(k.slice(4)); }) }; },
    getAll: function () { var s = this; return { result: s.getAllKeys().result.map(function (id) { return s.get(id).result; }) }; },
    clear: function () { var s = this; s.getAllKeys().result.forEach(function (id) { s.delete(id); }); return {}; }
  };

  if (!window.SB_URL || !window.SB_KEY) return screen("<b>تعذر تشغيل التطبيق</b>");
  if (!rGet("sb_rt") && !auto()) return login();
  try {
    fresh();
    http("GET", "/rest/v1/kv?select=k,v,updated_at&limit=1000").forEach(function (x) { stamps[x.k] = x.updated_at; if (x.v !== null) mem[x.k] = base[x.k] = x.v; });
  } catch (e) {
    if (!auto() && (e.status === 400 || e.status === 401)) return login("سجّل الدخول من جديد");
    var c = e.status || 0;
    var why = c === 400 ? "الإيميل أو كلمة السر في ملف الإعدادات مرفوضين" : c === 401 || c === 403 ? "مفتاح الاتصال مرفوض" : c === 404 ? "جدول البيانات مش موجود" : c >= 500 ? "الخدمة متوقفة حالياً" : "مفيش اتصال، راجع النت";
    return screen('<b>' + why + '</b><small>رمز الخطأ: ' + c + '</small><button onclick="location.reload()" style="border:0;border-radius:10px;padding:10px;background:#fff;color:#0f766e;font:700 15px Cairo,sans-serif">حاول تاني</button>');
  }
  ready = true;

  // move data left in the browser by the previous version, then erase it
  var old = Object.keys(real).filter(function (k) { return /^(film_|kpst|kbst|kpusers|kblang)/.test(k); });
  old.forEach(function (k) { if (!(k in stamps)) write(k, rGet(k)); });
  if (flush()) old.concat("sb_base").forEach(rDel);

  ["pointerdown", "keydown"].forEach(function (n) { addEventListener(n, function () { last = Date.now(); }, true); });
  addEventListener("beforeunload", function (e) { if (Object.keys(pending).length) e.preventDefault(); });
  function get(path) {
    return fetch(SB_URL + "/rest/v1/kv?" + path, { headers: { apikey: SB_KEY, Authorization: "Bearer " + token } })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); });
  }
  var check = async function () {
    if (!flush()) return;
    try {
      fresh();
      var at = writes;
      var diff = (await get("select=k,updated_at&limit=1000")).filter(function (x) { return stamps[x.k] !== x.updated_at; });
      if (!diff.length) return;
      var rows = await get("select=k,v,updated_at&" + inList(diff.map(function (x) { return x.k; })));
      var el = document.activeElement;
      if (el && (el.tagName === "TEXTAREA" || (el.tagName === "INPUT" && /^(text|number|password|email|search|tel)$/.test(el.type)))) return; // typing: apply on the next check
      var changed = [];
      rows.forEach(function (x) {
        if (dirtyAt[x.k] > at) return; // we saved this one meanwhile
        var mine = Object.prototype.hasOwnProperty.call(mem, x.k) ? mem[x.k] : null;
        stamps[x.k] = x.updated_at;
        base[x.k] = x.v;
        if (x.v === mine) return;
        if (x.v === null) delete mem[x.k]; else mem[x.k] = x.v;
        changed.push(x.k);
      });
      if (changed.length) redraw(changed);
    } catch (e) {}
  };
  document.addEventListener("visibilitychange", function () { if (!document.hidden) check(); });
  setInterval(check, 2000); // fallback if the live connection drops

  // live: Supabase Realtime tells us the moment another device saves
  var lib = document.createElement("script");
  lib.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js";
  lib.onload = function () {
    var sb = supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    var sent, timer;
    function authorize() { if (sent !== token) sb.realtime.setAuth(sent = token); }
    authorize(); setInterval(authorize, 5000);
    sb.channel("kv").on("postgres_changes", { event: "*", schema: "public", table: "kv" }, function () {
      clearTimeout(timer); timer = setTimeout(check, 300);
    }).subscribe();
  };
  document.head.appendChild(lib);
})();
