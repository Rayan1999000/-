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
  // one "disconnected" page for every case, in the app's own style
  // offline mode: a copy of the data (and of unsaved changes) stays on this device
  var SNAP = "kp_offline_v1", held = {}, down = false, stored = true, timer0 = 0, retryAt = 0;
  function snapshot() { try { return JSON.parse(rGet(SNAP)); } catch (e) { return null; } }
  function persist() {
    clearTimeout(timer0); timer0 = 0;
    if (!ready) return;
    var pack = function (skip) {
      var trim = function (o) { var r = {}; Object.keys(o).forEach(function (k) { if (!skip || k.indexOf("img:") || k in pending) r[k] = o[k]; }); return r; };
      return JSON.stringify({ uid: uid, mem: trim(mem), base: trim(base), stamps: trim(stamps), pending: pending, held: held });
    };
    try { rSet(SNAP, pack(false)); stored = true; }
    catch (e) { try { rSet(SNAP, pack(true)); stored = true; } catch (x) { stored = false; } } // full: drop saved pictures first
  }
  function persistSoon() { if (!timer0) timer0 = setTimeout(persist, 300); }
  function badge(show) {
    var d = document.getElementById("kpoffb");
    if (!show) { if (d) d.remove(); return; }
    if (!document.body) return addEventListener("DOMContentLoaded", function () { badge(down); });
    if (!d) { d = document.body.appendChild(document.createElement("div")); d.id = "kpoffb"; d.dir = "rtl"; d.setAttribute("role", "status");
      d.style.cssText = "position:fixed;top:env(safe-area-inset-top,0px);left:50%;transform:translateX(-50%);z-index:2147483646;padding:3px 12px;border-radius:0 0 10px 10px;background:#b45309;color:#fff;font:700 11px Cairo,sans-serif;white-space:nowrap;pointer-events:none"; }
    d.textContent = stored ? "من غير نت · شغلك محفوظ على الجهاز" : "من غير نت · الذاكرة مليانة، متقفلش التطبيق";
  }
  var lost = false; // true: data never loaded, so reload when the connection returns
  function offline(show, title) {
    if (ready) { down = show; persist(); return badge(show); } // data is on screen: keep working
    function run() {
      var d = document.getElementById("koff");
      if (!show) { if (!d) return; if (lost) return location.reload(); return d.remove(); }
      if (d) return;
      d = document.body.appendChild(document.createElement("div"));
      d.id = "koff"; d.dir = "rtl"; d.setAttribute("role", "alert");
      d.style.cssText = "position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:24px;background:#0f766e;color:#fff;font:16px Cairo,sans-serif;text-align:center";
      d.innerHTML = '<img alt="" src="data:image/png;base64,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" style="width:148px;height:148px">' +
        '<b style="margin-top:-6px;font-size:24px;font-weight:800;line-height:1.4">' + ((window.CFG && CFG.app) || "كراوية باك").replace(/[<>&]/g, "") + '</b>' +
        '<b style="margin-top:36px;font-size:21px;font-weight:700;line-height:1.5">' + (title || "غير متصل بالسيرفر") + '</b>' +
        '<span style="max-width:290px;font-size:15px;line-height:1.9;opacity:.85">راجع النت، هنرجع تلقائي أول ما الاتصال يرجع</span>' +
        '<button type="button" onclick="kpRetry(this)" style="display:flex;align-items:center;justify-content:center;gap:10px;min-width:200px;height:52px;margin-top:22px;padding:0 26px;border:0;border-radius:99px;background:#fff;color:#0f766e;font:800 16px Cairo,sans-serif;box-shadow:0 8px 22px rgba(0,0,0,.18)">' +
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/></svg>حاول تاني</button>';
      if (document.activeElement) document.activeElement.blur();
    }
    document.body ? run() : addEventListener("DOMContentLoaded", run);
  }
  window.kpOffline = offline;
  // retry: never reload over unsaved changes (that is what raised the browser's confirm box); save them first
  window.kpRetry = function (b) {
    var dirty = false;
    try { dirty = Object.keys(pending).length > 0; } catch (e) {}
    if (!dirty) return location.reload();
    b.disabled = true; b.style.opacity = ".6";
    var again = function () { b.disabled = false; b.style.opacity = "1"; };
    flush().then(function (ok) {
      if (ok && !Object.keys(pending).length) location.reload(); else again();
    }, again);
  };
  function login(msg) {
    screen("<b>" + (msg || "تسجيل الدخول") + '</b><input id="sbm" type="email" placeholder="الإيميل" dir="ltr"><input id="sbp" type="password" placeholder="كلمة السر" dir="ltr"><button id="sbb">دخول</button><b id="sbe" role="alert"></b>');
    document.addEventListener("click", function (e) {
      if (e.target.id !== "sbb") return;
      try { auth("password", { email: document.getElementById("sbm").value.trim(), password: document.getElementById("sbp").value }); location.reload(); }
      catch (err) { document.getElementById("sbe").textContent = "فشل الدخول، راجع البيانات والنت"; }
    });
  }

  var base = {}, dirtyAt = {}; // base: last value both sides agreed on
  // keep my change only for the items I really changed; take the other device's for the rest
  // three-way merge: keep what both accounts did since the last shared copy
  var dupWt = {}; // weight of rolls both devices counted, per order
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
  function pick(o, m, t) { return same(m, o) ? t : m; }
  function fields(o, m, t) {
    var r = {}; Object.keys(Object.assign({}, t, m)).forEach(function (k) { var v = pick(o[k], m[k], t[k]); if (v !== undefined) r[k] = v; }); return r;
  }
  function logs(o, m, t) {
    var key = function (e) { return e.t + "|" + e.l; }, set = function (a) { var r = {}; (a || []).forEach(function (e) { r[key(e)] = 1; }); return r; };
    var O = set(o), M = set(m), T = set(t), added = [], removed = [], dup = [], used = [];
    (m || []).forEach(function (e) {
      if (O[key(e)] || T[key(e)]) return;
      var j = e.a ? (t || []).findIndex(function (x, i) { return x.a && !used[i] && !O[key(x)] && Math.abs(x.t - e.t) < 120000; }) : -1;
      if (j >= 0) { used[j] = 1; dup.push(e); } else added.push(e);
    });
    (o || []).forEach(function (e) { if (!M[key(e)] && T[key(e)]) removed.push(e); });
    var gone = set(removed);
    return { list: (t || []).filter(function (e) { return !gone[key(e)]; }).concat(added).sort(function (a, b) { return a.t - b.t; }), added: added, removed: removed, dup: dup };
  }
  function winder(o, m, t) {
    if (!o || !m || !t || o.rid !== m.rid || o.rid !== t.rid) return pick(o, m, t);
    var r = fields(o, m, t), g = logs(o.log, m.log, t.log), c = logs(o.slog, m.slog, t.slog);
    var sum = function (a, f) { return a.reduce(function (n, e) { return n + (e[f] || 0); }, 0); };
    var add = function (k, x, f) { r[k] = Math.max(0, (t[k] || 0) + (f ? sum(x.added, f) - sum(x.removed, f) : x.added.length - x.removed.length)); };
    r.log = g.list; r.slog = c.list;
    add("good", g); add("meters", g, "l"); add("wt", g, "n"); add("scrap", c); add("swt", c, "n");
    if (r.cred !== undefined) r.cred = r.wt;
    if (r.oid !== undefined) dupWt[r.oid] = (dupWt[r.oid] || 0) + sum(g.dup, "n");
    return r;
  }
  function merge(old, mine, theirs) {
    try {
      var o = JSON.parse(old), m = JSON.parse(mine), t = JSON.parse(theirs);
      if (!o || !m || !t || typeof m !== "object" || typeof t !== "object") return mine;
      var all = [].concat(m, t).filter(Boolean);
      if (Array.isArray(m) && all.length && all.every(function (x) { return x.log && x.slog; }))
        return JSON.stringify((m.length > t.length ? m : t).map(function (_, i) { return winder(o[i] || null, m[i] || null, t[i] || null); }));
      var key = function (x) { return x.id !== undefined ? x.id : x.t !== undefined ? x.t : x.w !== undefined && x.s !== undefined ? x.w + "_" + x.s : undefined; };
      var byId = Array.isArray(m) && all.every(function (x) { return key(x) !== undefined; });
      var index = function (v) { var r = {}; Object.keys(v || {}).forEach(function (k) { r[byId ? key(v[k]) : k] = v[k]; }); return r; };
      var O = index(o), M = index(m), T = index(t), out = Array.isArray(m) ? [] : {};
      var ids = Object.keys(T); Object.keys(M).forEach(function (k) { if (!(k in T)) ids.push(k); });
      ids.forEach(function (k) {
        var v = pick(O[k], M[k], T[k]), x = O[k], y = M[k], z = T[k];
        if (x && y && z && typeof x.done === "number" && x.id !== undefined) { // work order: add both amounts
          v = fields(x, y, z); v.done = Math.max(0, z.done + y.done - x.done - (dupWt[x.id] || 0)); delete dupWt[x.id];
        }
        if (v === undefined) return;
        if (byId) out.push(v); else out[k] = v;
      });
      return JSON.stringify(out);
    } catch (e) { return mine; }
  }
  function inList(keys) { return "k=in.(" + encodeURIComponent(keys.map(function (k) { return '"' + k.replace(/["\\]/g, "\\$&") + '"'; }).join(",")) + ")"; }
  function redraw(changed) {
    setTimeout(function () { var keys = changed.map(function (k) { return k.split("@")[0]; });
    if (keys.some(function (k) { return /^kc[rp]?:|^kpusers/.test(k); }) && window.kcRefresh) setTimeout(kcRefresh, 0);
    keys = keys.filter(function (k) { return !/^kc[rp]?:/.test(k); }); // chat must not redraw the whole app
    if (keys.length) (window.kvHooks || []).forEach(function (f) { try { f(keys); } catch (e) { console.error(e); } }); }, 0);
  }
  // network in the background: the screen never waits for the server
  function req(method, path, body, prefer) {
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 15000);
    var h = { apikey: SB_KEY, Authorization: "Bearer " + token, "Content-Type": "application/json" };
    if (prefer) h.Prefer = prefer;
    return fetch(SB_URL + path, { method: method, headers: h, body: body ? JSON.stringify(body) : undefined, signal: ctl.signal })
      .then(function (r) { if (!r.ok) throw r; return r.json(); })
      .finally(function () { clearTimeout(t); });
  }
  // before saving: did another device change the same data since we last saw it?
  async function reconcile(keys) {
    var start = Date.now(), recent = start - last < 3000;
    var rows = await req("GET", "/rest/v1/kv?select=k,v,updated_at&" + inList(keys));
    var changed = [], userAction = recent || last >= start;
    dupWt = {};
    var isW = function (x) { return /"slog"/.test(x.v || "") ? 0 : 1; };
    rows.sort(function (a, b) { return isW(a) - isW(b); });
    rows.forEach(function (x) {
      if (stamps[x.k] === x.updated_at || !(x.k in pending)) return;
      stamps[x.k] = x.updated_at;
      if (x.v === pending[x.k]) return;
      if ((userAction || held[x.k]) && x.v !== null && pending[x.k] !== null) {
        pending[x.k] = mem[x.k] = merge(base[x.k] || (/@|^kc:/.test(x.k) ? "[]" : base[x.k]), pending[x.k], x.v);
      } else if (!userAction && !held[x.k]) { // automatic save (running timers): the other device wins
        delete pending[x.k];
        if (x.v === null) delete mem[x.k]; else mem[x.k] = x.v;
      }
      base[x.k] = x.v;
      changed.push(x.k);
    });
    if (changed.length) redraw(changed);
  }

  var saving = null; // only one save at a time
  function flush() {
    if (saving) return saving;
    queued = false;
    if (!Object.keys(pending).length) return Promise.resolve(true);
    if (navigator.onLine === false) { offline(true); return Promise.resolve(false); }
    if (down && Date.now() < retryAt) return Promise.resolve(false);
    saving = send().then(function () {
      saving = null;
      offline(false);
      if (Object.keys(pending).length) schedule();
      return true;
    }, function () {
      saving = null;
      retryAt = Date.now() + 5000;
      offline(true);
      return false;
    });
    return saving;
  }
  async function send() {
    fresh();
    var keys = Object.keys(pending);
    await reconcile(keys);
    var sent = {};
    var rows = keys.filter(function (k) { return k in pending; }).map(function (k) { sent[k] = pending[k]; return { owner: uid, k: k, v: pending[k] }; });
    if (!rows.length) return;
    (await req("POST", "/rest/v1/kv?on_conflict=owner,k&select=k,updated_at", rows, "resolution=merge-duplicates,return=representation"))
      .forEach(function (x) { stamps[x.k] = x.updated_at; });
    Object.keys(sent).forEach(function (k) { base[k] = sent[k]; if (pending[k] === sent[k]) { delete pending[k]; delete held[k]; } });
    persist();
  }
  function schedule() {
    if (!queued) { queued = true; setTimeout(flush, 20); }
  }
  // call before reloading the page, so nothing unsaved is lost
  window.kvFlush = async function () {
    while (Object.keys(pending).length) {
      if (!(await flush())) { persist(); if (stored) return; await new Promise(function (ok) { setTimeout(ok, 2000); }); }
    }
  };
  var writes = 0;
  function write(k, v) {
    dirtyAt[k] = ++writes;
    if (v === null) delete mem[k]; else mem[k] = v;
    if (!ready) return;
    pending[k] = v;
    if (down || navigator.onLine === false) held[k] = 1;
    persistSoon();
    schedule();
  }

  // growing logs are stored one row per month, so a save only sends the month that changed.
  // the app still reads and writes them as one list.
  var SPLIT = ["film_prod_hist", "film_scrap_hist", "film_down_v1"], joined = {};
  var has = function (k) { return Object.prototype.hasOwnProperty.call(mem, k); };
  function parts(k) { return Object.keys(mem).filter(function (x) { return x.indexOf(k + "@") === 0; }).sort(); }
  function month(e) {
    var t = e && (e.t || e.s || (e.log && e.log[0] && e.log[0].t));
    if (!t) return "0000-00";
    var d = new Date(t); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2);
  }
  function readList(k) {
    var p = parts(k);
    if (!p.length) return has(k) ? mem[k] : null;
    var sig = p.map(function (x) { return mem[x]; }), c = joined[k];
    if (c && c.sig.length === sig.length && c.sig.every(function (v, i) { return v === sig[i]; })) return c.out;
    var out = "[" + sig.map(function (v) { return v.slice(1, -1); }).filter(Boolean).join(",") + "]";
    joined[k] = { sig: sig, out: out };
    return out;
  }
  function writeList(k, v) {
    var list; try { list = JSON.parse(v); } catch (e) {}
    if (!Array.isArray(list)) return write(k, v);
    var by = {};
    list.forEach(function (e) { var n = k + "@" + month(e); (by[n] = by[n] || []).push(e); });
    parts(k).forEach(function (n) { if (!by[n]) write(n, null); });
    Object.keys(by).forEach(function (n) { var t = JSON.stringify(by[n]); if (mem[n] !== t) write(n, t); });
    if (has(k)) write(k, null);
  }
  // move a list saved as one row (older version) into months, without dropping anything
  function migrate() {
    SPLIT.forEach(function (k) {
      if (!has(k)) return;
      try {
        var cur = parts(k).reduce(function (a, n) { return a.concat(JSON.parse(mem[n])); }, []), seen = {};
        cur.forEach(function (e) { seen[JSON.stringify(e)] = 1; });
        var old = JSON.parse(mem[k]).filter(function (e) { return !seen[JSON.stringify(e)]; });
        writeList(k, JSON.stringify(cur.concat(old)));
      } catch (e) { console.error(e); }
    });
  }
  function names() {
    var r = {}; Object.keys(mem).forEach(function (k) { var b = k.split("@")[0]; r[SPLIT.indexOf(b) >= 0 ? b : k] = 1; });
    return Object.keys(r);
  }

  var api = {
    getItem: function (k) { return SPLIT.indexOf(k) >= 0 ? readList(k) : has(k) ? mem[k] : null; },
    setItem: function (k, v) { v = String(v); if (SPLIT.indexOf(k) >= 0) { if (readList(k) !== v) writeList(k, v); } else if (mem[k] !== v) write(String(k), v); },
    removeItem: function (k) { if (SPLIT.indexOf(k) >= 0) parts(k).forEach(function (n) { write(n, null); }); if (k in mem) write(k, null); },
    clear: function () { names().forEach(api.removeItem); },
    key: function (i) { var k = names()[i]; return k === undefined ? null : k; }
  };
  var proxy = new Proxy(mem, {
    get: function (t, p) { return p === "length" ? names().length : api.hasOwnProperty(p) ? P[p] : SPLIT.indexOf(p) >= 0 ? api.getItem(p) || undefined : t[p]; },
    ownKeys: names,
    getOwnPropertyDescriptor: function (t, p) { var v = api.getItem(p); return v === null ? undefined : { value: v, writable: true, enumerable: true, configurable: true }; },
    set: function (t, p, v) { proxy.setItem(p, v); return true; },
    deleteProperty: function (t, p) { proxy.removeItem(p); return true; }
  });
  // override on the prototype, so the app's own permission hook wraps these
  Object.keys(api).forEach(function (n) {
    var native = P[n];
    P[n] = function () { return (this === proxy ? api[n] : native).apply(this, arguments); };
  });
  Object.defineProperty(window, "localStorage", { configurable: true, value: proxy });

  window.kvUsage = function () { fresh(); return req("POST", "/rest/v1/rpc/kv_usage", {}); };
  window.kvFile = {
    // all attachment ids, 1000 per page
    list: function list(from) { fresh(); from = from || 0; return req("GET", "/rest/v1/kv?select=k&k=like.kcf:*&order=k&limit=1000&offset=" + from).then(function (r) { var a = r.map(function (x) { return x.k.slice(4); }); return r.length < 1000 ? a : list(from + 1000).then(function (b) { return a.concat(b); }); }); },
    del: function (ids) { fresh(); return req("DELETE", "/rest/v1/kv?select=k&" + inList(ids.map(function (i) { return "kcf:" + i; })), undefined, "return=representation").then(function (r) { return r.length; }); },
    put: function (id, data) { fresh(); return req("POST", "/rest/v1/kv?on_conflict=owner,k&select=k", [{ owner: uid, k: "kcf:" + id, v: data }], "resolution=merge-duplicates,return=representation"); },
    get: function (id) { fresh(); return req("GET", "/rest/v1/kv?select=v&" + inList(["kcf:" + id])).then(function (r) { if (!r.length || !r[0].v) throw 0; return r[0].v; }); }
  };
  window.kvSet = api.setItem; // chat works for view-only accounts too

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
  var snap = snapshot(), fromCopy = false;
  try {
    if (snap && navigator.onLine === false) throw { status: 0 };
    fresh();
    http("GET", "/rest/v1/kv?select=k,v,updated_at&k=not.like.kcf:*&limit=1000").forEach(function (x) { stamps[x.k] = x.updated_at; if (x.v !== null) mem[x.k] = base[x.k] = x.v; });
  } catch (e) {
    if (!auto() && (e.status === 400 || e.status === 401)) return login("سجّل الدخول من جديد");
    var c = e.status || 0;
    if (snap && (!c || c >= 500)) { // no connection: open with the copy on this device
      fromCopy = true; uid = snap.uid; mem = Object.assign(mem, snap.mem); Object.assign(base, snap.base); Object.assign(stamps, snap.stamps);
      Object.assign(pending, snap.pending); Object.keys(pending).forEach(function (k) { held[k] = 1; });
    } else {
    var why = c === 400 ? "الإيميل أو كلمة السر في ملف الإعدادات مرفوضين" : c === 401 || c === 403 ? "مفتاح الاتصال مرفوض" : c === 404 ? "جدول البيانات مش موجود" : c >= 500 ? "الخدمة متوقفة حالياً" : "غير متصل بالسيرفر، راجع النت";
    lost = true;
    addEventListener("online", function () { location.reload(); });
    setTimeout(function () { location.reload(); }, 8000);
    return offline(true, c && c < 500 ? why : "");
    }
  }
  if (!fromCopy && snap && snap.uid === uid) // changes made offline before the app was closed
    Object.keys(snap.pending || {}).forEach(function (k) {
      var v = snap.pending[k];
      pending[k] = v; held[k] = 1;
      if (v === null) delete mem[k]; else mem[k] = v;
      if (k in snap.base) base[k] = snap.base[k]; else delete base[k];
      if (k in snap.stamps) stamps[k] = snap.stamps[k]; else delete stamps[k];
    });
  ready = true;
  if (fromCopy) offline(true);
  migrate();
  persist();

  // move data left in the browser by the previous version, then erase it
  var old = Object.keys(real).filter(function (k) { return /^(film_|kpst|kbst|kpusers|kblang)/.test(k); });
  old.forEach(function (k) { if (!(k in stamps)) write(k, rGet(k)); });
  flush().then(function (ok) { if (ok && !fromCopy) old.concat("sb_base").forEach(rDel); });

  ["pointerdown", "keydown"].forEach(function (n) { addEventListener(n, function () { last = Date.now(); }, true); });
  addEventListener("beforeunload", function (e) { persist(); if (Object.keys(pending).length && !stored) e.preventDefault(); });
  addEventListener("pagehide", persist);
  addEventListener("offline", function () { offline(true); });
  addEventListener("online", function () { retryAt = 0; check(); });
  function get(path) {
    return fetch(SB_URL + "/rest/v1/kv?" + path, { headers: { apikey: SB_KEY, Authorization: "Bearer " + token } })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); });
  }
  var checking = false, again = false, live = false, checked = 0;
  var check = async function () {
    if (checking) { again = true; return; } // a change arrived mid-check: run once more
    checking = true;
    try { await pull(); } finally { checking = false; checked = Date.now(); if (again) { again = false; setTimeout(check, 0); } }
  };
  var pull = async function () {
    if (!(await flush())) return;
    try {
      fresh();
      var at = writes;
      var diff = (await get("select=k,updated_at&k=not.like.kcf:*&limit=1000")).filter(function (x) { return stamps[x.k] !== x.updated_at; });
      if (down) offline(false);
      if (!diff.length) return;
      var rows = await get("select=k,v,updated_at&" + inList(diff.map(function (x) { return x.k; })));
      var el = document.activeElement;
      if (el && el.id !== "kcin" && (el.tagName === "TEXTAREA" || (el.tagName === "INPUT" && /^(text|number|password|email|search|tel)$/.test(el.type)))) { setTimeout(check, 1000); return; } // typing: try again shortly
      var changed = [];
      rows.forEach(function (x) {
        if (dirtyAt[x.k] > at || x.k in pending) return; // we saved this one meanwhile
        var mine = Object.prototype.hasOwnProperty.call(mem, x.k) ? mem[x.k] : null;
        stamps[x.k] = x.updated_at;
        base[x.k] = x.v;
        if (x.v === mine) return;
        if (x.v === null) delete mem[x.k]; else mem[x.k] = x.v;
        changed.push(x.k);
      });
      if (changed.length) { migrate(); redraw(changed); persistSoon(); }
    } catch (e) {}
  };
  document.addEventListener("visibilitychange", function () { if (!document.hidden) check(); });
  setInterval(function () { // backup for the live connection; runs in the background
    if (!document.hidden && (Object.keys(pending).length || Date.now() - checked >= (live ? 3000 : 1500))) check();
  }, 500);

  // live: Supabase Realtime tells us the moment another device saves
  var lib = document.createElement("script");
  lib.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js";
  lib.onload = function () {
    var sb = supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    var sent, timer;
    function authorize() { if (sent !== token) sb.realtime.setAuth(sent = token); }
    authorize(); setInterval(authorize, 5000);
    sb.channel("kv").on("postgres_changes", { event: "*", schema: "public", table: "kv" }, function () {
      clearTimeout(timer); timer = setTimeout(check, 80);
    }).subscribe(function (s) { live = s === "SUBSCRIBED"; if (live) check(); });
  };
  document.head.appendChild(lib);
})();
