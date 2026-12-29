(function () {
  if (!window.SB_URL || !window.SB_KEY || !window.supabase) return;
  var sb = supabase.createClient(SB_URL, SB_KEY), BASE = "sb_base", busy = false, last = 0;
  var KEYS = /^(film_|kpst|kbst|kpusers)/, IMG = "img:";
  ["pointerdown", "keydown"].forEach(function (n) { addEventListener(n, function () { last = Date.now(); }, true); });

  var btn = document.createElement("button");
  btn.style.cssText = "position:fixed;left:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));z-index:99999;padding:6px 10px;border-radius:20px;border:1px solid #999;background:#fff;color:#111;font:12px Cairo,sans-serif";
  document.body.appendChild(btn);
  function status(t) { btn.textContent = "☁ " + t; }

  var box = document.createElement("div");
  box.style.cssText = "display:none;position:fixed;inset:0;z-index:100000;background:#000a;align-items:center;justify-content:center";
  box.innerHTML = '<div style="background:#fff;color:#111;padding:16px;border-radius:12px;width:260px;display:grid;gap:8px" dir="rtl"><b>ربط الجهاز بالسحابة</b><input type="email" placeholder="الإيميل" dir="ltr" data-sys><input type="password" placeholder="كلمة السر" dir="ltr" data-sys><button>دخول</button><button>إغلاق</button></div>';
  document.body.appendChild(box);
  var inp = box.querySelectorAll("input"), bs = box.querySelectorAll("button");
  btn.onclick = function () { box.style.display = "flex"; };
  bs[1].onclick = function () { box.style.display = "none"; };
  bs[0].onclick = async function () {
    var r = await sb.auth.signInWithPassword({ email: inp[0].value.trim(), password: inp[1].value });
    if (r.error) return alert("فشل الدخول: " + r.error.message);
    box.style.display = "none"; sync();
  };

  function hash(s) { if (s == null) return ""; for (var h = 5381, i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h + ":" + s.length; }
  function req(r) { return new Promise(function (ok, no) { r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); }
  function db() { var r = indexedDB.open("film_order_images", 1); r.onupgradeneeded = function () { r.result.createObjectStore("img"); }; return req(r); }
  function toUrl(b) { return new Promise(function (ok) { var f = new FileReader(); f.onload = function () { ok(f.result); }; f.readAsDataURL(b); }); }

  async function localData(d) {
    var o = {};
    Object.keys(localStorage).filter(function (k) { return KEYS.test(k); }).forEach(function (k) { o[k] = localStorage.getItem(k); });
    var st = d.transaction("img").objectStore("img");
    var a = await Promise.all([req(st.getAllKeys()), req(st.getAll())]);
    for (var i = 0; i < a[0].length; i++) {
      var v = a[1][i];
      o[IMG + JSON.stringify(a[0][i])] = JSON.stringify(v instanceof Blob ? { blob: await toUrl(v) } : { val: v });
    }
    return o;
  }

  async function apply(d, k, v) {
    if (k.indexOf(IMG)) { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return; }
    var id = JSON.parse(k.slice(IMG.length)), x = v == null ? null : JSON.parse(v);
    if (x && x.blob) x.val = await (await fetch(x.blob)).blob();
    var st = d.transaction("img", "readwrite").objectStore("img");
    await req(x ? st.put(x.val, id) : st.delete(id));
  }

  async function sync() {
    if (busy) return; busy = true;
    try {
      var s = (await sb.auth.getSession()).data.session;
      if (!s) { status("سجّل الدخول"); return; }
      var base = JSON.parse(localStorage.getItem(BASE) || "{}");
      if (base._u !== s.user.id) base = { _u: s.user.id };
      var r = await sb.from("kv").select("k,updated_at").limit(1000);
      if (r.error) throw r.error;
      var remote = {}; r.data.forEach(function (x) { remote[x.k] = x.updated_at; });
      var d = await db(), local = await localData(d), push = [], pull = [];
      new Set(Object.keys(local).concat(Object.keys(remote), Object.keys(base))).forEach(function (k) {
        if (k === "_u") return;
        var b = base[k], h = hash(local[k]);
        if (b ? h !== b.h : !remote[k]) push.push({ owner: s.user.id, k: k, v: k in local ? local[k] : null });
        else if (remote[k] && (!b || remote[k] !== b.t)) pull.push(k);
      });
      if (push.length) {
        var p = await sb.from("kv").upsert(push).select("k,updated_at");
        if (p.error) throw p.error;
        var sent = {}; push.forEach(function (x) { sent[x.k] = x.v; });
        p.data.forEach(function (x) { base[x.k] = { h: hash(sent[x.k]), t: x.updated_at }; });
      }
      var a = document.activeElement, idle = Date.now() - last > 8000 && !(a && /INPUT|TEXTAREA|SELECT/.test(a.tagName));
      var changed = false;
      if (pull.length && idle) {
        var g = await sb.from("kv").select("k,v,updated_at").in("k", pull);
        if (g.error) throw g.error;
        for (var row of g.data) {
          if (hash(row.v) !== hash(local[row.k])) { await apply(d, row.k, row.v); changed = true; }
          base[row.k] = { h: hash(row.v), t: row.updated_at };
        }
      }
      localStorage.setItem(BASE, JSON.stringify(base));
      if (changed) { Storage.prototype.setItem = Storage.prototype.removeItem = function () {}; location.reload(); return; }
      status("متزامن");
    } catch (e) { console.error(e); status("غير متصل"); }
    finally { busy = false; }
  }
  status("..."); sync(); setInterval(sync, 5000);
})();
