// محادثات: عام + خاص. يترسم بس وهو مفتوح
(function () {
  if (!window.kvSet) return;
  function get(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function me() { try { var r = sessionStorage.getItem("kprole"); return r && r !== "guest" ? r : ""; } catch (e) { return ""; } }
  function users() { return get("kpusers", {}); }
  function name(n) { var u = users()[n]; return (u && u.name) || (n === "admin" ? "مدير النظام" : n); }
  function conv(n) { return n === "all" ? "kc:all" : "kc:" + [me(), n].sort().join("~~"); }
  function unread(n) {
    var seen = get("kcr:" + me(), {})[conv(n)] || 0;
    return get(conv(n), []).filter(function (m) { return m.u !== me() && m.t > seen; }).length;
  }
  function people() { var u = users(); return ["all"].concat(Object.keys(u).filter(function (n) { return n !== me() && !u[n].off; })); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

  var css = el("style");
  css.textContent = "#kcbtn{position:fixed;left:10px;bottom:90px;z-index:4000;width:52px;height:52px;border:0;border-radius:50%;background:#0f766e;color:#fff;font-size:24px;box-shadow:0 6px 16px rgba(15,23,42,.3)}" +
    "#kcbtn b{position:absolute;top:-3px;right:-3px;min-width:20px;border-radius:99px;background:#dc2626;font:700 12px/20px Cairo,sans-serif}#kcbtn b:empty{display:none}" +
    "#kchat{position:fixed;inset:0;z-index:4500;display:flex;flex-direction:column;background:#f3f6fb;color:#0f172a;font:15px Cairo,sans-serif;direction:rtl}body.kbon #kchat{bottom:var(--kbh)}#kchat[hidden],#kcbtn[hidden]{display:none}" +
    "#kchat header{display:flex;gap:8px;align-items:center;padding:calc(env(safe-area-inset-top,0px) + 10px) 12px 10px;background:#0f766e;color:#fff}#kchat header b{flex:1}#kchat button{font:inherit;cursor:pointer}#kchat header button{border:0;background:none;color:#fff;font-size:20px}" +
    "#kclist{flex:1;overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:6px}.kcp{display:flex;justify-content:space-between;padding:14px;border:1px solid #e2e8f0;border-radius:14px;background:#fff;color:#0f172a}.kcp i{font-style:normal;color:#dc2626;font-weight:800}" +
    ".kcm{max-width:80%;align-self:flex-end;padding:7px 12px;border-radius:16px;background:#fff;white-space:pre-wrap;overflow-wrap:anywhere}.kcm.me{align-self:flex-start;background:#ccfbf1}.kcm small{display:block;color:#64748b;font-size:11px}" +
    "#kcbar{display:flex;gap:8px;padding:8px 8px calc(env(safe-area-inset-bottom,0px) + 8px);background:#fff}#kcbar input{flex:1;min-width:0;height:44px;border:1px solid #cbd5e1;border-radius:99px;padding:0 14px;font:inherit}#kcbar button{border:0;border-radius:99px;padding:0 18px;background:#0f766e;color:#fff}";
  document.head.appendChild(css);

  var btn = el("button", "", "💬"); btn.id = "kcbtn"; btn.type = "button"; btn.setAttribute("aria-label", "المحادثات");
  var badge = btn.appendChild(el("b"));
  var box = el("div"); box.id = "kchat"; box.hidden = true;
  box.innerHTML = '<header><button type="button" id="kcback" aria-label="رجوع">→</button><b id="kct"></b><button type="button" id="kcx" aria-label="إغلاق">✕</button></header><div id="kclist"></div><div id="kcbar"><input id="kcin" type="text" maxlength="500" placeholder="اكتب رسالة" autocomplete="off"><button type="button" id="kcsend">إرسال</button></div>';
  document.body.appendChild(btn); document.body.appendChild(box);
  var $ = function (i) { return document.getElementById(i); };
  var open = null, who = "";

  function refresh() {
    var u = me();
    if (u !== who) { who = u; open = null; box.hidden = true; }
    btn.hidden = !u || !box.hidden;
    if (!u) return;
    var total = people().reduce(function (a, n) { return a + unread(n); }, 0);
    badge.textContent = total || "";
    if (!box.hidden) draw();
  }
  function draw() {
    var list = $("kclist");
    $("kcback").hidden = !open; $("kcbar").style.display = open ? "" : "none";
    $("kct").textContent = !open ? "المحادثات" : open === "all" ? "العام" : name(open);
    list.textContent = "";
    if (!open) {
      people().forEach(function (n) {
        var b = list.appendChild(el("button", "kcp")); b.type = "button";
        b.appendChild(el("span", "", n === "all" ? "👥 العام" : name(n)));
        b.appendChild(el("i", "", unread(n) || ""));
        b.onclick = function () { open = n; draw(); };
      });
      return;
    }
    var msgs = get(conv(open), []).sort(function (a, b) { return a.t - b.t; });
    msgs.forEach(function (m) {
      var d = list.appendChild(el("div", "kcm" + (m.u === who ? " me" : "")));
      d.appendChild(el("small", "", (m.u === who ? "" : name(m.u) + " · ") + new Date(m.t).toLocaleString("ar-EG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })));
      d.appendChild(document.createTextNode(m.x));
    });
    list.scrollTop = list.scrollHeight;
    if (unread(open)) { var r = get("kcr:" + who, {}); r[conv(open)] = msgs[msgs.length - 1].t; kvSet("kcr:" + who, JSON.stringify(r)); }
  }
  function send() {
    var x = $("kcin").value.trim();
    if (!x || !open || !me()) return;
    var a = get(conv(open), []);
    a.push({ id: who + "-" + Date.now(), u: who, t: Date.now(), x: x });
    kvSet(conv(open), JSON.stringify(a.slice(-200)));
    $("kcin").value = ""; draw();
  }
  btn.onclick = function () { box.hidden = false; refresh(); };
  $("kcx").onclick = function () { $("kcin").blur(); box.hidden = true; open = null; refresh(); };
  $("kcback").onclick = function () { open = null; draw(); };
  $("kcsend").onclick = send;
  $("kcin").onkeydown = function (e) { if (e.key === "Enter") send(); };
  window.kcRefresh = refresh;
  setInterval(function () { if (me() !== who) refresh(); }, 1000);
  refresh();
})();
