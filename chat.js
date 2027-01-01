// محادثات شبه واتساب: عام + خاص + متصل الآن
(function () {
  if (!window.kvSet) return;
  function get(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function me() { try { var r = sessionStorage.getItem("kprole"); return r && r !== "guest" ? r : ""; } catch (e) { return ""; } }
  function users() { return get("kpusers", {}); }
  function groups() { return get("kc:groups", []).filter(function (g) { return me() === "admin" || g.m.indexOf(me()) >= 0; }); }
  function group(n) { return groups().filter(function (g) { return g.id === n; })[0]; }
  function isG(n) { return n === "all" || /^g:/.test(n); }
  function name(n) { if (n === "all") return "الجروب العام"; if (isG(n)) return (group(n) || {}).n || "مجموعة"; var u = users()[n]; return (u && u.name) || (n === "admin" ? "مدير النظام" : n); }
  function conv(n) { return isG(n) ? "kc:" + n : "kc:" + [me(), n].sort().join("~~"); }
  function msgs(n) { return get(conv(n), []).sort(function (a, b) { return a.t - b.t; }); }
  function unread(n) { var seen = get("kcr:" + me(), {})[conv(n)] || 0; return msgs(n).filter(function (m) { return m.u !== me() && m.t > seen; }).length; }
  function people() { var u = users(); return Object.keys(u).filter(function (n) { return n !== me() && !u[n].off; }); }
  function chats() { return ["all"].concat(groups().map(function (g) { return g.id; }), people()); }
  function seenAt(n) { return +localStorage.getItem("kcp:" + n) || 0; }
  function online(n) { return Math.abs(Date.now() - seenAt(n)) < 70000; }
  function time(t) { return new Date(t).toLocaleTimeString("ar-EG", { hour: "numeric", minute: "2-digit" }); }
  function day(t) { var d = new Date(t).toDateString(), n = new Date(); if (d === n.toDateString()) return "النهارده"; n.setDate(n.getDate() - 1); return d === n.toDateString() ? "امبارح" : new Date(t).toLocaleDateString("ar-EG", { day: "numeric", month: "long" }); }
  function status(n) { if (/^g:/.test(n)) { var g = group(n); return g ? g.m.length.toLocaleString("ar-EG") + " أعضاء: " + g.m.map(name).join("، ") : ""; } if (n === "all") { var c = people().filter(online).length; return c ? c.toLocaleString("ar-EG") + " متصلين الآن" : "كل الحسابات"; } if (online(n)) return "متصل الآن"; var t = seenAt(n); return t ? "آخر ظهور " + day(t) + " " + time(t) : "غير متصل"; }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function avatar(n) { var a = el("span", "kav", n === "all" ? "👥" : name(n).trim().charAt(0)); if (isG(n)) a.className += " g"; else a.appendChild(el("u", online(n) ? "on" : "")); return a; }
  function svg(d) { return '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="' + d + '"/></svg>'; }

  var cache = {};
  function load(id) { return cache[id] || (cache[id] = kvFile.get(id).catch(function (e) { delete cache[id]; throw e; })); }
  function save(f) {
    load(f.id).then(function (d) { return fetch(d); }).then(function (r) { return r.blob(); }).then(function (b) {
      var a = el("a"); a.href = URL.createObjectURL(b); a.download = f.n; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
    }).catch(function () { note("الملف اتمسح أو النت مقطوع"); });
  }
  function note(t) { $("kcst").textContent = t; }
  var seeing = window.IntersectionObserver && new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { seeing.unobserve(e.target); show(e.target); } }); });
  function show(img) { load(img.dataset.id).then(function (d) { if (/^data:image\//.test(d)) img.src = d; }).catch(function () { img.alt = "الصورة مش متاحة"; }); }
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
  css.textContent = `#kcbtn{position:fixed;left:14px;bottom:92px;z-index:4000;display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:14px;background:#0f766e;color:#fff;box-shadow:0 6px 18px rgba(15,23,42,.3)}
#kcbtn b{position:absolute;top:-5px;right:-5px;min-width:22px;border-radius:99px;background:#25d366;font:800 12px/22px Cairo,sans-serif}#kcbtn b:empty{display:none}
#kchat{position:fixed;inset:0;z-index:4500;display:grid;place-items:center;padding:calc(env(safe-area-inset-top,0px) + 14px) 10px calc(env(safe-area-inset-bottom,0px) + 14px);background:rgba(8,20,30,.55);color:#111b21;font:15px Cairo,sans-serif;direction:rtl;text-align:right}
body.kbon #kchat{bottom:var(--kbh);padding:6px}#kchat[hidden],#kcbtn[hidden],#kchat [hidden]{display:none!important}
.kcwin{position:relative;display:flex;width:min(920px,100%);height:min(680px,100%);overflow:hidden;border-radius:20px;background:#fff;box-shadow:0 24px 60px rgba(0,0,0,.35)}
.kcside,.kcmain{display:flex;flex-direction:column;min-width:0;min-height:0}.kcside{flex:0 0 320px;border-left:1px solid #e3e8ea}.kcmain{flex:1;background:#edf3f2}
#kchat header{display:flex;gap:6px;align-items:center;padding:10px;background:#0f766e;color:#fff}.kctt{flex:1;min-width:0}.kctt b,#kcst{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kctt b{font-size:17px}#kcst{font-size:12px;opacity:.85}
#kchat header button{flex:none;display:grid;place-items:center;width:38px;height:38px;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.14);color:#fff;font-size:20px}
.kcs{flex:none;margin:8px 10px;height:40px;padding:0 16px;border:1px solid #cbd8d6;border-radius:99px;background:#fff;color:#111b21;font:inherit}
#kclist,#kcmsgs{flex:1;overflow-y:auto}#kcmsgs{display:flex;flex-direction:column;gap:4px;padding:10px 12px}.kcnone{margin:auto;padding:20px;color:#667781;text-align:center}
.kcp{display:flex;gap:12px;align-items:center;width:100%;padding:10px 12px;border:0;border-bottom:1px solid #f0f2f5;background:#fff;color:#111b21;font:inherit;text-align:right}.kcp.sel{background:#e3f4f1}
.kcmid{flex:1;min-width:0}.kcmid b,.kcmid span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kcmid span{color:#667781;font-size:13px}.kcend{display:flex;flex-direction:column;align-items:flex-end;gap:4px;color:#667781;font-size:11px}.kcend i{min-width:20px;border-radius:99px;background:#25d366;color:#fff;font:800 11px/20px Cairo,sans-serif;text-align:center}
.kav{position:relative;flex:none;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:#d9f2ee;color:#0f766e;font-weight:800;font-size:19px}.kav.g{background:#fdecc8;color:#8a5200}.kav u{position:absolute;bottom:1px;left:1px;width:11px;height:11px;border-radius:50%;border:2px solid #fff;background:#9ca3af}.kav u.on{background:#25d366}
.kcd{align-self:center;margin:8px 0;padding:2px 12px;border-radius:8px;background:#fff;color:#54656f;font-size:12px}
.kcm{max-width:80%;align-self:flex-start;padding:6px 11px 3px;border-radius:14px 4px 14px 14px;background:#d9fdd3;box-shadow:0 1px 1px rgba(0,0,0,.12);white-space:pre-wrap;overflow-wrap:anywhere}.kcm:not(.me){align-self:flex-end;background:#fff;border-radius:4px 14px 14px 14px}.kcm em{display:block;font-style:normal;font-weight:800;font-size:12px;color:#0f766e}.kcm small{display:block;text-align:left;color:#667781;font-size:10px}
.kcimg{display:block;width:220px;max-width:100%;min-height:80px;border-radius:8px}.kcfile{display:block;margin:4px 0;padding:7px 10px;border:0;border-radius:8px;background:rgba(15,118,110,.1);color:#0f766e;font:700 13px Cairo,sans-serif;white-space:normal;overflow-wrap:anywhere}
#kcbar{display:flex;gap:8px;align-items:center;padding:8px}#kcin{flex:1;min-width:0;height:46px;margin:0;border:0;border-radius:99px;padding:0 18px;background:#fff;color:#111b21;font:inherit}#kcadd,#kcsend{flex:none;display:grid;place-items:center;width:46px;height:46px;padding:0;border:0;border-radius:50%;background:#fff;font-size:20px;cursor:pointer}#kcsend{background:#0f766e;color:#fff}
#kcge{position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;gap:10px;padding:16px;background:#fff}#kcgm{flex:1;overflow-y:auto}#kcgm label{display:flex;gap:10px;align-items:center;padding:10px;border-bottom:1px solid #f0f2f5}#kcgm input{width:20px;height:20px;accent-color:#0f766e}
#kcge>button{height:44px;border:0;border-radius:12px;background:#0f766e;color:#fff;font:700 15px Cairo,sans-serif}#kcge>button.alt{background:#eef2f3;color:#111b21}#kcge>button#kcgdel{background:#fde8e8;color:#b91c1c}#kcge .kcs{margin:0}
@media (max-width:700px){.kcside{flex:1;border:0}.kcmain,.kcwin.on .kcside{display:none}.kcwin.on .kcmain{display:flex}}
#kchat .kcs{box-sizing:border-box;width:auto;flex:none;min-height:40px;font-size:15px;font-weight:400;text-align:right;border-radius:99px!important}
#kchat button{box-sizing:border-box;margin:0}#kchat .kcp{flex:none;border-radius:0}#kchat input{box-sizing:border-box;font-weight:400}#kcin{font-size:15px;text-align:right}
#kchat #kcgm input{-webkit-appearance:auto;appearance:auto;flex:none;width:22px;height:22px;min-height:0;padding:0}
@media (max-width:700px){#kchat,body.kbon #kchat{padding:env(safe-area-inset-top,0px) 0 0}.kcwin{width:100%;height:100%;border-radius:0}#kchat header{padding:8px 10px}.kcp{padding:8px 12px}#kchat .kcs{margin:6px 10px}}
#kchat header{flex:none;box-sizing:border-box;min-height:56px;margin:0;gap:8px;padding:8px 10px}
#kchat header button{width:36px;height:36px;line-height:1;background:transparent}#kchat header button:active{background:rgba(255,255,255,.2)}
#kchat .kctt{line-height:1.35}#kchat .kctt b{font-size:16px}#kchat #kcst{margin:0;font-size:11.5px;line-height:1.35}
#kcav{display:flex;flex:none}#kchat header .kav{width:38px;height:38px;font-size:16px}#kchat header .kav u{width:9px;height:9px}
#kchat,body.kbon #kchat{padding:calc(env(safe-area-inset-top,0px) + 24px) 12px calc(env(safe-area-inset-bottom,0px) + 24px)}body.kbon #kchat{padding-top:8px;padding-bottom:8px}
#kchat .kcwin{width:min(440px,100%);height:min(680px,100%);border-radius:18px;border:0;box-shadow:0 16px 44px rgba(15,23,42,.35)}
#kchat.max,body.kbon #kchat.max{padding:env(safe-area-inset-top,0px) 0 0}#kchat.max .kcwin{width:100%;height:100%;border:0;border-radius:0;translate:none!important}
#kchat header button{width:32px;height:32px;font-size:18px}
#kchat #kcge{padding:0;gap:0;background:#f4f7f7}.kcgb{flex:1;display:flex;flex-direction:column;gap:8px;min-height:0;padding:10px}#kchat #kcge .kcs{margin:0;border-radius:12px!important}
#kcgm{background:#fff;border:1px solid #e1e8e7;border-radius:12px;min-height:0}#kchat #kcgm label{gap:10px;padding:7px 12px;cursor:pointer}#kcgm label span:nth-child(2){flex:1}#kcgm label:has(:checked){background:#e9f6f3}#kcgm .kav{width:34px;height:34px;font-size:15px}#kcgm .kav u{display:none}
.kcgf{padding:10px;background:#fff;border-top:1px solid #e1e8e7}#kchat #kcgsave{width:100%;height:42px;border:0;border-radius:12px;background:#0f766e;color:#fff;font:700 15px Cairo,sans-serif}
.kcsheet{position:absolute;inset:0;z-index:3;display:flex;align-items:flex-end;background:rgba(8,20,30,.55)}.kcsheet>div{width:100%;padding:20px 16px 16px;border-radius:18px 18px 0 0;background:#0f766e;color:#fff;text-align:center}.kcsheet b{display:block;font-size:18px}.kcsheet span{display:block;font-size:13px;opacity:.85}.kcsheet p{display:flex;gap:10px;margin:16px 0 0}#kchat .kcsheet button{flex:1;height:44px;border:0;border-radius:12px;font:700 15px Cairo,sans-serif}#kchat #kcyes,#kchat #kcodel{background:#b91c1c;color:#fff}#kchat #kcage{width:100%;margin:12px 0 8px;height:44px;color:#111b21}#kcno,#kcox{background:rgba(255,255,255,.18);color:#fff}
.kcm em[role=button]{cursor:pointer;padding:2px 0}#kchat .kcpm{display:block;width:100%;min-width:130px;height:34px;margin:4px 0 6px;border:0;border-radius:10px;background:#0f766e;color:#fff;font:700 13px Cairo,sans-serif}
@media (min-width:701px){#kchat .kcwin{width:min(820px,100%);height:min(640px,100%)}#kchat.max .kcwin{width:100%;height:100%}#kcback{display:none!important}}`;
  document.head.appendChild(css);

  var LENS = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>';
  var btn = el("button"); btn.id = "kcbtn"; btn.type = "button"; btn.setAttribute("aria-label", "المحادثات");
  btn.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"/><path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1"/></svg>';
  var badge = btn.appendChild(el("b"));
  var box = el("div"); box.id = "kchat"; box.hidden = true;
  box.innerHTML = '<div class="kcwin" role="dialog" aria-label="المحادثات">' +
    '<div class="kcside"><header><span class="kctt"><b>المحادثات</b></span><button type="button" id="kcfind" aria-label="بحث في المحادثات">' + LENS + '</button><button type="button" id="kcclean" aria-label="مسح الملفات القديمة" title="مسح الملفات القديمة">🧹</button><button type="button" id="kcnew" aria-label="مجموعة جديدة" title="مجموعة جديدة">＋</button><button type="button" class="kcmax" aria-label="تكبير" title="تكبير">⛶</button><button type="button" id="kcx" aria-label="إغلاق">✕</button></header><input id="kcq" class="kcs" type="search" placeholder="ابحث عن اسم أو رسالة" hidden><div id="kclist"></div></div>' +
    '<div class="kcmain"><header id="kchd"><button type="button" id="kcback" aria-label="رجوع">→</button><span id="kcav"></span><span class="kctt"><b id="kct"></b><span id="kcst"></span></span><button type="button" id="kcfind2" aria-label="بحث في الرسائل">' + LENS + '</button><button type="button" id="kcedit" aria-label="تعديل المجموعة">⚙</button><button type="button" class="kcmax" aria-label="تكبير" title="تكبير">⛶</button><button type="button" id="kcx2" aria-label="إغلاق">✕</button></header><input id="kcq2" class="kcs" type="search" placeholder="ابحث في الرسائل" hidden><div id="kcmsgs"></div>' +
    '<div id="kcbar"><label id="kcadd" aria-label="إرفاق صورة أو ملف">📎<input id="kcf" type="file" hidden></label><input id="kcin" type="text" maxlength="500" placeholder="اكتب رسالة" autocomplete="off"><button type="button" id="kcsend" aria-label="إرسال">' + svg("M21 3L2 11l7 2.500L11.500 21z") + '</button></div></div>' +
    '<div id="kcge" hidden><header><button type="button" id="kcgx" aria-label="رجوع">→</button><span class="kctt"><b id="kcgt"></b><span id="kcgc"></span></span><button type="button" id="kcgdel" aria-label="حذف المجموعة" title="حذف المجموعة">🗑</button></header><div class="kcgb"><input id="kcgn" class="kcs" type="text" maxlength="40" placeholder="اسم المجموعة"><input id="kcgq" class="kcs" type="search" placeholder="ابحث عن شخص"><div id="kcgm"></div></div><div class="kcgf"><button type="button" id="kcgsave">حفظ المجموعة</button></div></div><div id="kcold" class="kcsheet" role="dialog" aria-label="مسح الملفات القديمة" hidden><div><b>مسح الملفات القديمة</b><span>الرسائل بتفضل، والصور والملفات بتتمسح نهائيًا</span><select id="kcage" aria-label="أقدم من"><option value="1">أقدم من شهر</option><option value="3" selected>أقدم من ٣ شهور</option><option value="6">أقدم من ٦ شهور</option><option value="12">أقدم من سنة</option><option value="0">كل الملفات</option></select><span id="kcoc" role="status"></span><p><button type="button" id="kcodel">مسح</button><button type="button" id="kcox">إغلاق</button></p></div></div><div id="kcask" class="kcsheet" role="alertdialog" aria-label="حذف المجموعة" hidden><div><b>تحذف المجموعة دي؟</b><span>هتختفي من عند كل الأعضاء</span><p><button type="button" id="kcyes">حذف المجموعة</button><button type="button" id="kcno">إلغاء</button></p></div></div></div>';
  document.body.appendChild(btn); document.body.appendChild(box);
  var $ = function (i) { return document.getElementById(i); };
  var open = null, who = "", shown = null, editing = null, pick = null;

  function refresh() {
    var u = me();
    if (u !== who) { who = u; reset(); box.hidden = true; beat(); }
    btn.hidden = !u || !box.hidden;
    if (!u) return;
    badge.textContent = chats().reduce(function (a, n) { return a + unread(n); }, 0) || "";
    if (!box.hidden) draw();
  }
  function reset() { open = shown = pick = null; $("kcge").hidden = true; $("kcask").hidden = true; $("kcold").hidden = true; ["kcq", "kcq2"].forEach(function (i) { $(i).value = ""; $(i).hidden = true; }); }
  function has(t, q) { return String(t).toLowerCase().indexOf(q) >= 0; }
  function text(m) { return m.f ? m.f.n : m.x; }
  function go(n) { pick = null; open = n; $("kcq2").value = ""; $("kcq2").hidden = true; draw(); }
  function drawList() {
    var list = $("kclist"), top = list.scrollTop, q = $("kcq").value.trim().toLowerCase();
    var last = function (n) { var a = msgs(n); return a[a.length - 1]; };
    var at = function (n) { return (last(n) || {}).t || (/^g:/.test(n) ? +n.slice(2) : 0); };
    list.textContent = "";
    chats().sort(function (a, b) { return a === "all" ? -1 : b === "all" ? 1 : at(b) - at(a); }).forEach(function (n) {
      var m = last(n), found = null;
      if (q && !has(name(n), q)) { found = msgs(n).filter(function (x) { return has(text(x), q); }).pop(); if (!found) return; }
      var b = list.appendChild(el("button", "kcp" + (n === open ? " sel" : ""))); b.type = "button";
      b.appendChild(avatar(n));
      var mid = b.appendChild(el("span", "kcmid")); mid.appendChild(el("b", "", name(n)));
      mid.appendChild(el("span", "", found ? "🔎 " + text(found) : m ? (m.u === who ? "أنت: " : "") + (m.f ? (m.f.img ? "📷 صورة" : "📎 " + m.f.n) : m.x) : status(n)));
      var end = b.appendChild(el("span", "kcend", m ? time(m.t) : "")), c = unread(n); if (c) end.appendChild(el("i", "", c));
      b.onclick = function () { go(n); if (found) { $("kcq2").hidden = false; $("kcq2").value = q; draw(); } };
    });
    if (!list.firstChild) list.appendChild(el("p", "kcnone", "مفيش نتائج، جرّب كلمة تانية"));
    list.scrollTop = top;
  }
  function draw() {
    if (open && chats().indexOf(open) < 0) open = null;
    var list = $("kcmsgs"), bottom = shown !== open || list.scrollHeight - list.scrollTop - list.clientHeight < 80, top = list.scrollTop;
    shown = open;
    box.firstChild.classList.toggle("on", !!open);
    $("kcnew").hidden = $("kcclean").hidden = who !== "admin";
    $("kchd").hidden = !open; $("kcbar").hidden = !open;
    $("kcedit").hidden = who !== "admin" || !/^g:/.test(open || "");
    drawList();
    list.textContent = "";
    if (!open) return void list.appendChild(el("p", "kcnone", "اختار محادثة علشان تبدأ"));
    $("kct").textContent = name(open); $("kcst").textContent = status(open);
    $("kcav").textContent = ""; $("kcav").appendChild(avatar(open));
    var a = msgs(open), prev = "", q = $("kcq2").value.trim().toLowerCase();
    a.filter(function (m) { return !q || has(text(m), q); }).forEach(function (m) {
      if (day(m.t) !== prev) list.appendChild(el("div", "kcd", prev = day(m.t)));
      var d = list.appendChild(el("div", "kcm" + (m.u === who ? " me" : "")));
      if (isG(open) && m.u !== who) {
        var em = d.appendChild(el("em", "", name(m.u)));
        if (people().indexOf(m.u) >= 0) {
          em.setAttribute("role", "button"); em.tabIndex = 0;
          em.onclick = function () { pick = pick === m.id ? null : m.id; draw(); };
          em.onkeydown = function (e) { if (e.key === "Enter") em.onclick(); };
          if (pick === m.id) { var pm = d.appendChild(el("button", "kcpm", "💬 محادثة")); pm.type = "button"; pm.onclick = function () { pick = null; go(m.u); }; }
        }
      }
      if (m.f) attach(d, m.f); else d.appendChild(document.createTextNode(m.x));
      d.appendChild(el("small", "", time(m.t)));
    });
    if (!list.firstChild) list.appendChild(el("p", "kcnone", q ? "مفيش رسائل مطابقة" : "لسه مفيش رسائل، ابعت أول واحدة"));
    list.scrollTop = bottom ? list.scrollHeight : top;
    if (unread(open)) { var r = get("kcr:" + who, {}); r[conv(open)] = a[a.length - 1].t; kvSet("kcr:" + who, JSON.stringify(r)); badge.textContent = ""; }
  }
  function edit(g) {
    if (who !== "admin") return;
    editing = g ? g.id : null;
    $("kcgt").textContent = g ? "تعديل المجموعة" : "مجموعة جديدة";
    $("kcgn").value = g ? g.n : ""; $("kcgdel").hidden = !g;
    $("kcgm").textContent = "";
    people().forEach(function (n) {
      var l = $("kcgm").appendChild(el("label")), c;
      l.appendChild(avatar(n)); l.appendChild(el("span", "", name(n)));
      c = l.appendChild(el("input")); c.type = "checkbox"; c.value = n; c.checked = !!g && g.m.indexOf(n) >= 0; c.onchange = count;
    });
    $("kcgq").value = ""; count();
    $("kcge").hidden = false;
  }
  function picked() { return [].map.call($("kcgm").querySelectorAll("input:checked"), function (c) { return c.value; }); }
  function count() { var n = picked().length; $("kcgc").textContent = "اخترت " + n.toLocaleString("ar-EG") + " من " + people().length.toLocaleString("ar-EG"); $("kcgsave").disabled = !n || !$("kcgn").value.trim(); }
  $("kcgn").oninput = count;
  $("kcgq").oninput = function () { var q = this.value.trim().toLowerCase(); [].forEach.call($("kcgm").children, function (l) { l.hidden = !has(l.children[1].textContent, q); }); };
  function saveGroups(a) { kvSet("kc:groups", JSON.stringify(a)); $("kcge").hidden = true; }
  $("kcgsave").onclick = function () {
    var n = $("kcgn").value.trim(), m = picked();
    if (!n || !m.length) return;
    var g = { id: editing || "g:" + Date.now(), n: n, m: [who].concat(m) }, a = get("kc:groups", []).filter(function (x) { return x.id !== g.id; });
    saveGroups(a.concat(g)); go(g.id);
  };
  $("kcgdel").onclick = function () {
    $("kcask").hidden = false;
  };
  $("kcno").onclick = function () { $("kcask").hidden = true; };
  $("kcyes").onclick = function () {
    $("kcask").hidden = true;
    saveGroups(get("kc:groups", []).filter(function (x) { return x.id !== editing; })); open = null; draw();
  };
  $("kcgx").onclick = function () { $("kcge").hidden = true; };
  $("kcnew").onclick = function () { edit(); };
  $("kcedit").onclick = function () { edit(group(open)); };
  [["kcfind", "kcq"], ["kcfind2", "kcq2"]].forEach(function (p) {
    var i = $(p[1]);
    $(p[0]).onclick = function () { i.hidden = !i.hidden; i.value = ""; draw(); if (!i.hidden) i.focus(); };
    i.oninput = draw;
  });
  // admin: delete old attachments (the id ends with the time it was sent)
  var old = [];
  function countOld() {
    var months = +$("kcage").value, cut = new Date(), ask = countOld.n = (countOld.n || 0) + 1;
    cut.setMonth(cut.getMonth() - months); old = []; $("kcodel").disabled = true; $("kcoc").textContent = "جاري الحساب…";
    kvFile.list().then(function (ids) {
      if (ask !== countOld.n) return;
      old = ids.filter(function (i) { return !months || +i.slice(i.lastIndexOf("-") + 1) < cut.getTime(); });
      $("kcoc").textContent = old.length ? "هيتمسح " + old.length.toLocaleString("ar-EG") + " من " + ids.length.toLocaleString("ar-EG") + " ملف" : "مفيش ملفات بالعمر ده";
      $("kcodel").disabled = !old.length;
    }).catch(function () { $("kcoc").textContent = "تعذر الاتصال، راجع النت"; });
  }
  function wipe(ids, done) {
    if (!ids.length) return Promise.resolve(done);
    var part = ids.slice(0, 50);
    return kvFile.del(part).then(function (n) { part.forEach(function (i) { delete cache[i]; }); return wipe(ids.slice(50), done + n); });
  }
  $("kcclean").onclick = function () { if (who !== "admin") return; $("kcold").hidden = false; countOld(); };
  $("kcage").onchange = countOld;
  $("kcox").onclick = function () { $("kcold").hidden = true; };
  $("kcodel").onclick = function () {
    if (who !== "admin" || !old.length) return;
    var b = $("kcodel");
    if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "اضغط تاني للتأكيد"; return void setTimeout(function () { delete b.dataset.sure; b.textContent = "مسح"; }, 4000); }
    delete b.dataset.sure; b.textContent = "مسح"; b.disabled = true; $("kcoc").textContent = "جاري المسح…";
    wipe(old, 0).then(function (n) { old = []; $("kcoc").textContent = "اتمسح " + n.toLocaleString("ar-EG") + " ملف"; shown = null; draw(); })
      .catch(function () { $("kcoc").textContent = "المسح ما كملش، جرّب تاني"; });
  };
  function send() {
    var x = $("kcin").value.trim();
    if (!x || !open || !me()) return;
    var a = get(conv(open), []);
    a.push({ id: who + "-" + Date.now(), u: who, t: Date.now(), x: x });
    kvSet(conv(open), JSON.stringify(a.slice(-200)));
    $("kcin").value = ""; $("kcq2").value = ""; shown = null; draw();
  }
  function beat() { if (who && !document.hidden) kvSet("kcp:" + who, String(Date.now())); }
  function close() { if (document.activeElement) document.activeElement.blur(); box.hidden = true; reset(); refresh(); }
  btn.onclick = function () { if (dragged) return void (dragged = false); box.hidden = false; refresh(); };
  $("kcx").onclick = $("kcx2").onclick = close;
  // popup window; the chat bubble can be dragged
  function drag(handle, target, moved) {
    var p = null, x = 0, y = 0;
    handle.style.touchAction = "none";
    handle.addEventListener("pointerdown", function (e) {
      if (box.classList.contains("max") && target !== btn) return;
      if (target !== btn && e.target.closest("button,input")) return;
      var r = target.getBoundingClientRect(); p = { x: e.clientX, y: e.clientY, l: r.left - x, t: r.top - y, w: r.width, h: r.height, ox: x, oy: y, far: false };
      handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener("pointermove", function (e) {
      if (!p) return;
      var dx = e.clientX - p.x, dy = e.clientY - p.y;
      if (!p.far && Math.abs(dx) + Math.abs(dy) < 8) return;
      p.far = true;
      x = Math.max(-p.l, Math.min(innerWidth - p.w - p.l, p.ox + dx)); y = Math.max(-p.t, Math.min(innerHeight - p.h - p.t, p.oy + dy));
      target.style.translate = x + "px " + y + "px";
    });
    handle.addEventListener("pointerup", function () { if (p && moved) moved(p.far); p = null; });
    handle.addEventListener("pointercancel", function () { p = null; });
  }
  var win = box.firstChild, dragged = false;
  box.onclick = function (e) { if (e.target === box) close(); };
  drag(btn, btn, function (far) { dragged = far; });
  [].forEach.call(win.querySelectorAll(".kcmax"), function (b) { b.onclick = function () { box.classList.toggle("max"); }; });
  addEventListener("keydown", function (e) { if (e.key === "Escape" && !box.hidden) close(); });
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
