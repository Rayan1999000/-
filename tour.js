(function () {
  function settings() {
    $("kpacc").click();
    var b = [].filter.call(document.querySelectorAll("#kpmenu button"), function (x) { return x.textContent.indexOf("الإعدادات") >= 0; })[0];
    if (b) b.click();
  }
  // [button that opens the page, element to highlight, title, text]
  var STEPS = [
    [null, ".main-header", "أهلاً بك", "دي جولة سريعة على التطبيق. دوس «التالي» أو «تخطي»."],
    [null, "#cards > *", "الماكينات", "كل كارت ماكينة فيه الويندرين وحالتهم. دوسة على الويندر تفتح شاشة التشغيل."],
    [null, "#cards .ochip", "أمر التشغيل للماكينة", "من هنا تختار أمر التشغيل للماكينة قبل ما تبدأ."],
    [null, "#cards .xchip", "الخامات", "خامة كل إكسترودر، ومحتوى السايلوهات واختيار عددها."],
    [null, "#cards > * > *:nth-child(2) > *", "الوايندر وشاشة التشغيل", "بعد ما تبدأ، شاشة التشغيل فيها الوقت المتبقي ورقم الرول، وتسجيل السليم والاسكراب، وقص رول وإيقاف وتعديل البيانات ونسخ التقرير."],
    [null, "#kpsearch", "البحث", "من هنا تدور على أي حاجة في التطبيق."],
    [null, "#kpacc", "الحساب", "بيانات حسابك، والمستخدمين وصلاحياتهم، ولوحة التحكم."],
    ["ntbtn", "#nt .mdc", "الإشعارات", "تنبيهات التشغيل، وفوقها فلتر الفترة والقسم."],
    ["ordbtn", "#om .osheet", "أمر التشغيل", "إضافة أمر بالوزن المطلوب ومتابعته."],
    ["plbtn", "#pl .mdc", "سجل الإنتاج", "الأوامر تحت التشغيل والمكتملة، مع الفلاتر."],
    ["scbtn", "#sc .mdc", "الاسكراب", "تسجيل الاسكراب وتقريره."],
    ["lsbtn", "#lsm", "القائمة", "الحاسبات والتوقفات والتقارير."],
    ["calcbtn", "#cm .csheet", "الحاسبة", "مجموع الطول وإجمالي الوزن."],
    ["dtopen", "#dt .mdc", "التوقفات", "سجل توقفات الماكينات."],
    ["rpopen", "#rp .rpc", "التقارير", "يومي وأسبوعي وشهري، وتنزيل Excel وPDF."],
    ["kpacc", "#kpmenu", "قائمة الحساب", "الإعدادات وتغيير كلمة المرور وتسجيل الخروج."],
    [settings, "#pg_set", "لوحة التحكم", "عام للشكل والتنبيهات، الماكينات للأسماء والإكسترودرات، والبيانات للنسخ الاحتياطي."],
    [null, "#netst", "حالة الاتصال", "أخضر يعني متصل، وأحمر يعني مفيش اتصال."],
    [null, "#helpbtn", "المساعدة", "من هنا تفتح الدليل أو تعيد الجولة في أي وقت."]
  ];
  var i = 0, box, ring, card, busy = false;
  function $(id) { return document.getElementById(id); }
  function reset() {
    ["nt", "om", "pl", "sc", "lsm", "cm", "pm", "dt", "rp", "kpmenu"].forEach(function (id) { if ($(id)) $(id).classList.add("hide"); });
    var set = $("pg_set"), home = $("homebtn");
    if (set && !set.classList.contains("hide") && home) home.click();
    window.scrollTo(0, 0);
  }
  function end() {
    reset(); box.remove(); box = null;
    document.cookie = "kp_tour=1;max-age=31536000;path=/;SameSite=Lax";
  }
  function show(dir) {
    if (i < 0) { i = 0; dir = 1; }
    if (i >= STEPS.length) return end();
    var s = STEPS[i];
    reset();
    var b = typeof s[0] === "string" && $(s[0]);
    if (typeof s[0] === "function") s[0]();
    else if (s[0]) {
      if (!b || getComputedStyle(b).display === "none") { i += dir; return show(dir); }
      b.click();
    }
    var mine = i;
    busy = true;
    setTimeout(function () {
      if (!box || mine !== i) return;
      busy = false;
      var t = document.querySelector(s[1]), r = t && t.getBoundingClientRect();
      if (!r || !r.width || !r.height) { i += dir; return show(dir); }
      var top = Math.max(r.top, 4), h = Math.min(r.bottom, innerHeight - 4) - top;
      ring.style.cssText = "position:fixed;border:3px solid #fbbf24;border-radius:14px;box-shadow:0 0 0 200vmax rgba(15,23,42,.6);pointer-events:none;top:" + top + "px;left:" + r.left + "px;width:" + r.width + "px;height:" + h + "px";
      card.querySelector("b").textContent = s[2];
      card.querySelector("p").textContent = s[3];
      card.querySelector("small").textContent = (i + 1) + " / " + STEPS.length;
      card.querySelector("[data-a=next]").textContent = i === STEPS.length - 1 ? "إنهاء" : "التالي";
      card.style.top = card.style.bottom = "";
      card.style[top + h / 2 > innerHeight / 2 ? "top" : "bottom"] = "16px";
    }, 350);
  }
  window.startTour = function () {
    if (box) return;
    box = document.createElement("div");
    box.id = "tour";
    box.dir = "rtl";
    box.style.cssText = "position:fixed;inset:0;z-index:2147483000;font-family:Cairo,sans-serif";
    var btn = "border:0;border-radius:10px;padding:9px 16px;margin:0;font:700 14px Cairo,sans-serif;";
    box.innerHTML = '<div></div><div style="position:fixed;left:12px;right:12px;max-width:440px;margin:auto;padding:14px;border-radius:16px;background:#fff;color:#0f172a;box-shadow:0 12px 40px rgba(0,0,0,.35)">' +
      '<b style="font-size:16px"></b><p style="margin:6px 0 12px;font-size:14px;line-height:1.8"></p><div style="display:flex;gap:8px;align-items:center">' +
      '<button type="button" data-a="next" style="' + btn + 'background:#0f766e;color:#fff">التالي</button><button type="button" data-a="prev" style="' + btn + 'background:#f1f5f9;color:#334155">السابق</button>' +
      '<small style="margin-inline:auto;color:#64748b"></small><button type="button" data-a="skip" style="' + btn + 'background:none;color:#64748b">تخطي</button></div></div>';
    document.body.appendChild(box);
    ring = box.firstChild; card = box.lastChild;
    box.onclick = function (e) {
      e.stopPropagation();
      var a = e.target.dataset.a;
      if (a === "skip") return end();
      if (busy) return;
      if (a === "next") { i++; show(1); }
      if (a === "prev") { i--; show(-1); }
    };
    i = 0; show(1);
  };
  // first visit on this device: start after the app login is done
  if (!/kp_tour=1/.test(document.cookie)) {
    var wait = setInterval(function () {
      if (($("auth") && $("auth").getClientRects().length) || $("kcloud") || !document.querySelector("#cards > *")) return;
      clearInterval(wait);
      window.startTour();
    }, 1500);
  }
})();
