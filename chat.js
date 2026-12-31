// محادثات شبه واتساب: عام + خاص + متصل الآن
(function () {
  if (!window.kvSet) return;
  function get(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function me() { try { var r = sessionStorage.getItem("kprole"); return r && r !== "guest" ? r : ""; } catch (e) { return ""; } }
  function users() { return get("kpusers", {}); }
  function name(n) { if (n === "all") return "الجروب العام"; var u = users()[n]; return (u && u.name) || (n === "admin" ? "مدير النظام" : n); }
  function conv(n) { return n === "all" ? "kc:all" : "kc:" + [me(), n].sort().join("~~"); }
  function msgs(n) { return get(conv(n), []).sort(function (a, b) { return a.t - b.t; }); }
  function unread(n) { var seen = get("kcr:" + me(), {})[conv(n)] || 0; return msgs(n).filter(function (m) { return m.u !== me() && m.t > seen; }).length; }
  function people() { var u = users(); return ["all"].concat(Object.keys(u).filter(function (n) { return n !== me() && !u[n].off; })); }
  function seenAt(n) { return +localStorage.getItem("kcp:" + n) || 0; }
  function online(n) { return Math.abs(Date.now() - seenAt(n)) < 70000; }
  function time(t) { return new Date(t).toLocaleTimeString("ar-EG", { hour: "numeric", minute: "2-digit" }); }
  function day(t) { var d = new Date(t).toDateString(), n = new Date(); if (d === n.toDateString()) return "النهارده"; n.setDate(n.getDate() - 1); return d === n.toDateString() ? "امبارح" : new Date(t).toLocaleDateString("ar-EG", { day: "numeric", month: "long" }); }
  function status(n) { if (n === "all") { var c = people().slice(1).filter(online).length; return c ? c.toLocaleString("ar-EG") + " متصلين الآن" : "كل الحسابات"; } if (online(n)) return "متصل الآن"; var t = seenAt(n); return t ? "آخر ظهور " + day(t) + " " + time(t) : "غير متصل"; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function avatar(n) { var a = el("span", "kav", n === "all" ? "👥" : name(n).trim().charAt(0)); if (n !== "all") a.appendChild(el("u", online(n) ? "on" : "")); return a; }
  function svg(d) { return '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="' + d + '"/></svg>'; }

  var cache = {};
  function load(id) { return cache[id] || (cache[id] = kvFile.get(id).catch(function (e) { delete cache[id]; throw e; })); }
  function save(f) {
    load(f.id).then(function (d) { return fetch(d); }).then(function (r) { return r.blob(); }).then(function (b) {
      var a = el("a"); a.href = URL.createObjectURL(b); a.download = f.n; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
    }).catch(function () { note("تعذر التحميل، راجع النت"); });
  }
  function note(t) { $("kcst").textContent = t; }
  var seeing = window.IntersectionObserver && new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { seeing.unobserve(e.target); show(e.target); } }); });
  function show(img) { load(img.dataset.id).then(function (d) { if (/^data:image\//.test(d)) img.src = d; }).catch(function () { img.alt = "تعذر تحميل الصورة"; }); }
  function attach(d, f) {
    if (f.img) { var i = d.appendChild(el("img", "kcimg")); i.alt = "📷 صورة"; i.dataset.id = f.id; if (seeing) seeing.observe(i); else show(i); }
    var b = d.appendChild(el("button", "kcfile", (f.img ? "⬇ تحميل الصورة" : "📎 " + f.n + " ⬇") + " (" + Math.ceil(f.s / 1024) + " KB)")); b.type = "button"; b.onclick = function () { save(f); };
  }
  function read(blob) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = no; r.readAsDataURL(blob); }); }
  function shrink(file) { // big photos are reduced before sending
    return new Promise(function (ok, no) {
      var i = new Image(), u = URL.createObjectURL(file);
      i.onload = function () {
        var k = Math.min(1, 1280 / Math.max(i.width, i.height)), c = el("canvas"); c.width = i.width * k; c.height = i.height * k;
        var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u); ok(c.toDataURL("image/jpeg", .75));
      };
      i.onerror = no; i.src = u;
    });
  }
  function sendFile(file) {
    if (!file || !open || !me()) return;
    var img = /^image\/(jpeg|png|webp)$/.test(file.type), to = conv(open), from = who;
    if (!img && file.size > 2097152) return note("أقصى حجم للملف 2 ميجا");
    note("جاري الإرسال…");
    var id = from + "-" + Date.now();
    (img ? shrink(file) : read(file)).then(function (data) {
      return kvFile.put(id, data).then(function () {
        cache[id] = Promise.resolve(data);
        var a = get(to, []);
        a.push({ id: id, u: from, t: Date.now(), x: "", f: { id: id, n: img ? file.name.replace(/\.\w+$/, "") + ".jpg" : file.name, s: img ? Math.round(data.length * .75) : file.size, img: img ? 1 : 0 } });
        kvSet(to, JSON.stringify(a.slice(-200))); shown = null; draw();
      });
    }).catch(function () { note("تعذر الإرسال، راجع النت"); });
  }
  var css = el("style");
  css.textContent = "#kcbtn{position:fixed;left:14px;bottom:92px;z-index:4000;display:grid;place-items:center;width:56px;height:56px;padding:0;border:0;border-radius:18px;background:#0f766e;color:#fff;box-shadow:0 6px 18px rgba(15,23,42,.3)}" +
    "#kcbtn b{position:absolute;top:-5px;right:-5px;min-width:22px;border-radius:99px;background:#25d366;font:800 12px/22px Cairo,sans-serif}#kcbtn b:empty{display:none}" +
    "#kchat{position:fixed;inset:0;z-index:4500;display:flex;flex-direction:column;max-width:600px;margin:0 auto;background:#fff;color:#111b21;font:15px Cairo,sans-serif;direction:rtl;text-align:right}body.kbon #kchat{bottom:var(--kbh)}#kchat[hidden],#kcbtn[hidden],#kchat [hidden]{display:none!important}" +
    "#kchat header{display:flex;gap:10px;align-items:center;padding:calc(env(safe-area-inset-top,0px) + 8px) 10px 8px;background:#0f766e;color:#fff}#kctt{flex:1;min-width:0}#kct{display:block;font-size:17px}#kcst{display:block;font-size:12px;opacity:.85}#kchat header button{width:38px;height:38px;padding:0;border:0;background:none;color:#fff;font-size:22px}" +
    "#kclist{flex:1;overflow-y:auto}#kclist.kcw{padding:10px 12px;background:#efeae2;display:flex;flex-direction:column;gap:3px}" +
    ".kcp{display:flex;gap:12px;align-items:center;width:100%;padding:10px 14px;border:0;border-bottom:1px solid #f0f2f5;background:#fff;color:#111b21;font:inherit;text-align:right}.kcmid{flex:1;min-width:0}.kcmid b,.kcmid span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kcmid span{color:#667781;font-size:13px}.kcend{display:flex;flex-direction:column;align-items:flex-end;gap:4px;color:#667781;font-size:11px}.kcend i{min-width:20px;border-radius:99px;background:#25d366;color:#fff;font:800 11px/20px Cairo,sans-serif;text-align:center}" +
    ".kav{position:relative;flex:none;display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:#d9f2ee;color:#0f766e;font-weight:800;font-size:19px}.kav u{position:absolute;bottom:1px;left:1px;width:11px;height:11px;border-radius:50%;border:2px solid #fff;background:#9ca3af}.kav u.on{background:#25d366}" +
    ".kcd{align-self:center;margin:8px 0;padding:2px 12px;border-radius:8px;background:#fff;color:#54656f;font-size:12px}.kcm{max-width:80%;align-self:flex-end;padding:5px 10px 3px;border-radius:12px 0 12px 12px;align-self:flex-start;background:#d9fdd3;box-shadow:0 1px 1px rgba(0,0,0,.12);white-space:pre-wrap;overflow-wrap:anywhere}.kcm:not(.me){align-self:flex-end;background:#fff;border-radius:0 12px 12px 12px}.kcm em{display:block;font-style:normal;font-weight:800;font-size:12px;color:#0f766e}.kcm small{display:block;text-align:left;color:#667781;font-size:10px}" +
    "#kcbar{display:flex;gap:8px;align-items:center;padding:8px 8px calc(env(safe-area-inset-bottom,0px) + 8px);background:#efeae2}#kcin{flex:1;min-width:0;height:46px;margin:0;border:0;border-radius:99px;padding:0 18px;background:#fff;font:inherit}#kcsend{flex:none;display:grid;place-items:center;width:46px;height:46px;padding:0;border:0;border-radius:50%;background:#0f766e;color:#fff}";
  css.textContent += "#kcadd{flex:none;display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:#fff;font-size:20px;cursor:pointer}.kcimg{display:block;width:220px;max-width:100%;min-height:80px;border-radius:8px}.kcfile{display:block;margin:4px 0;padding:7px 10px;border:0;border-radius:8px;background:rgba(15,118,110,.1);color:#0f766e;font:700 13px Cairo,sans-serif;white-space:normal;overflow-wrap:anywhere}";
  document.head.appendChild(css);

  var btn = el("button"); btn.id = "kcbtn"; btn.type = "button"; btn.setAttribute("aria-label", "المحادثات");
  btn.innerHTML = svg("M12 3C6.5 3 2 6.8 2 11.500c0 2.100.9 4 2.400 5.500L3 21l4.700-1.800c1.300.5 2.800.8 4.300.8 5.500 0 10-3.800 10-8.500S17.500 3 12 3zM7.500 13a1.500 1.500 0 110-3 1.500 1.500 0 010 3zm4.500 0a1.500 1.500 0 110-3 1.500 1.500 0 010 3zm4.500 0a1.500 1.500 0 110-3 1.500 1.500 0 010 3z");
  var badge = btn.appendChild(el("b"));
  var box = el("div"); box.id = "kchat"; box.hidden = true;
  box.innerHTML = '<header><button type="button" id="kcback" aria-label="رجوع">→</button><span id="kcav"></span><span id="kctt"><b id="kct"></b><span id="kcst"></span></span><button type="button" id="kcx" aria-label="إغلاق">✕</button></header><div id="kclist"></div><div id="kcbar"><label id="kcadd" aria-label="إرفاق صورة أو ملف">📎<input id="kcf" type="file" hidden></label><input id="kcin" type="text" maxlength="500" placeholder="اكتب رسالة" autocomplete="off"><button type="button" id="kcsend" aria-label="إرسال">' + svg("M21 3L2 11l7 2.500L11.500 21z") + '</button></div>';
  document.body.appendChild(btn); document.body.appendChild(box);
  var $ = function (i) { return document.getElementById(i); };
  var open = null, who = "", shown = null;

  function refresh() {
    var u = me();
    if (u !== who) { who = u; open = null; box.hidden = true; beat(); }
    btn.hidden = !u || !box.hidden;
    if (!u) return;
    badge.textContent = people().reduce(function (a, n) { return a + unread(n); }, 0) || "";
    if (!box.hidden) draw();
  }
  function draw() {
    var list = $("kclist"), bottom = shown !== open || list.scrollHeight - list.scrollTop - list.clientHeight < 80, top = list.scrollTop;
    shown = open;
    $("kcback").hidden = !open; $("kcbar").hidden = !open;
    $("kct").textContent = open ? name(open) : "المحادثات";
    $("kcst").textContent = open ? status(open) : "";
    $("kcav").textContent = ""; if (open) $("kcav").appendChild(avatar(open));
    list.className = open ? "kcw" : ""; list.textContent = "";
    if (!open) {
      var last = function (n) { var a = msgs(n); return a[a.length - 1]; };
      people().sort(function (a, b) { return a === "all" ? -1 : b === "all" ? 1 : ((last(b) || {}).t || 0) - ((last(a) || {}).t || 0); }).forEach(function (n) {
        var m = last(n), c = unread(n), b = list.appendChild(el("button", "kcp")); b.type = "button";
        b.appendChild(avatar(n));
        var mid = b.appendChild(el("span", "kcmid")); mid.appendChild(el("b", "", name(n))); mid.appendChild(el("span", "", m ? (m.u === who ? "أنت: " : "") + (m.f ? (m.f.img ? "📷 صورة" : "📎 " + m.f.n) : m.x) : status(n)));
        var end = b.appendChild(el("span", "kcend", m ? time(m.t) : "")); if (c) end.appendChild(el("i", "", c));
        b.onclick = function () { open = n; draw(); };
      });
      return;
    }
    var a = msgs(open), prev = "";
    a.forEach(function (m) {
      if (day(m.t) !== prev) list.appendChild(el("div", "kcd", prev = day(m.t)));
      var d = list.appendChild(el("div", "kcm" + (m.u === who ? " me" : "")));
      if (open === "all" && m.u !== who) d.appendChild(el("em", "", name(m.u)));
      if (m.f) attach(d, m.f); else d.appendChild(document.createTextNode(m.x));
      d.appendChild(el("small", "", time(m.t)));
    });
    list.scrollTop = bottom ? list.scrollHeight : top;
    if (unread(open)) { var r = get("kcr:" + who, {}); r[conv(open)] = a[a.length - 1].t; kvSet("kcr:" + who, JSON.stringify(r)); }
  }
  function send() {
    var x = $("kcin").value.trim();
    if (!x || !open || !me()) return;
    var a = get(conv(open), []);
    a.push({ id: who + "-" + Date.now(), u: who, t: Date.now(), x: x });
    kvSet(conv(open), JSON.stringify(a.slice(-200)));
    $("kcin").value = ""; shown = null; draw();
  }
  function beat() { if (who && !document.hidden) kvSet("kcp:" + who, String(Date.now())); }
  btn.onclick = function () { box.hidden = false; refresh(); };
  $("kcx").onclick = function () { $("kcin").blur(); box.hidden = true; open = null; refresh(); };
  $("kcback").onclick = function () { $("kcin").blur(); open = null; draw(); };
  $("kcsend").onclick = send;
  $("kcf").onchange = function () { sendFile(this.files[0]); this.value = ""; };
  $("kcin").onkeydown = function (e) { if (e.key === "Enter") send(); };
  window.kcRefresh = refresh;
  setInterval(function () { if (me() !== who) refresh(); }, 1000);
  setInterval(beat, 25000);
  setInterval(function () { if (!box.hidden && !document.hidden) refresh(); }, 15000);
  document.addEventListener("visibilitychange", beat);
  refresh();
})();
