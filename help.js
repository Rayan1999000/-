(function () {
  var S = [
    ["home","الرئيسية","كارت لكل ماكينة وتحته الويندرين وحالة كل واحد (شغال أو متوقف). من الكارت تختار أمر التشغيل أو تفتح الخامات، ودوسة على الويندر تفتح شاشة تشغيله."],
    ["industry","شاشة الماكينة","أدخل السرعة وطول الرول وعدد الرولات ووزن الرول. بعدها تتابع الوقت المتبقي ورقم الرول، وتزود أو تنقص السليم والاسكراب بزرار + و −.<br>«قص رول» لرول أقصر من المطلوب، «إيقاف» للتوقف، «تعديل البيانات» لتغيير القيم، «نسخ التقرير» لملخص الوردية، «وردية جديدة» للبدء من الأول."],
    ["boxes","الخامات","تبويب الإكسترودر لخامة كل إكسترودر، والسايلوهات لمحتوى كل سايلو، والاختيار لتحديد عدد السايلوهات. «إعادة ضبط» بيرجّع الاختيار."],
    ["clipboard-list","أمر التشغيل","اختار الماكينة واكتب اسم الأمر والوزن المطلوب بالكيلو ودوس «إضافة أمر»، وتابع المنجز منه."],
    ["history","سجل الإنتاج","الأوامر تحت التشغيل والمكتملة والمحذوفة. فلتر بالتاريخ (النهارده، آخر 7 أيام، من - إلى) ورتب بالأحدث أو الأقدم أو الماكينة."],
    ["recycle","الاسكراب","سجل رول اسكراب أو اسكراب هالك بالسبب والمتر والكيلو. التقرير بيتفرز بالتاريخ والنوع والماكينة."],
    ["bell","الإشعارات","تنبيهات التشغيل زي «جهز الكور»، والرولات والاسكراب والأوامر. فلتر بالفترة والقسم."],
    ["calculator","الحاسبة","أدخل وزن الرول وعدد الرولات ووزن المتر، تطلع لك مجموع الطول وإجمالي الوزن."],
    ["stopwatch","حاسبة استنتاج الإنتاج","اختار الماكينة وويندر واحد أو الاتنين، وأدخل السرعة وطول الرول والوقت."],
    ["hourglass-half","التوقفات","من «القائمة»: سجل توقفات الماكينات، لليوم أو الكل."],
    ["chart-bar","التقارير","من «القائمة»: تقرير يومي أو أسبوعي أو شهري للإنتاج والهالك والتوقفات، مع تنزيل Excel وطباعة PDF."],
    ["cog","لوحة التحكم","بتفتحها من زر الحساب في الأعلى.<br>عام: اسم التطبيق وأيقونته وحجم الخط والإنذار والإشعارات ولوحات المفاتيح.<br>الماكينات: الأسماء والإكسترودرات والخراطيم.<br>البيانات: نسخة احتياطية واسترجاع ومسح السجلات."],
    ["user","الحساب","من زر الحساب في الأعلى: المستخدمين وصلاحيات كل واحد وكلمة المرور ونشاطه."],
    ["search","البحث","زر العدسة في الأعلى للبحث داخل التطبيق."]
  ];
  var Q = [
    ["أبدأ تشغيل ماكينة إزاي؟","اختار أمر التشغيل من كارت الماكينة، وافتح الويندر، وأدخل البيانات وابدأ."],
    ["الرول طلع أقصر من المطلوب؟","من شاشة الماكينة دوس «قص رول» وأدخل الطول الفعلي."],
    ["سجلت اسكراب بالغلط؟","استخدم زر − في خانة الاسكراب بشاشة الماكينة."],
    ["ليه مش شايف زر أو قسم؟","حسابك ملوش صلاحية، أو داخل كزائر. كلم مدير النظام."],
    ["التطبيق بيشتغل من غير نت؟","لأ، محتاج نت علشان يحفظ. لو ظهر «الحفظ فشل» ما تقفلش التطبيق."],
    ["التعديل مش ظاهر على جهاز تاني؟","اتأكد إن الجهازين على النت، وحدّث الصفحة."],
    ["أحفظ نسخة احتياطية إزاي؟","لوحة التحكم ← البيانات ← حفظ نسخة احتياطية."],
    ["مسحت بيانات بالغلط؟","استرجع آخر نسخة احتياطية من نفس المكان."],
    ["أعيد الجولة التعريفية إزاي؟","من الدليل ده دوس «ابدأ الجولة التعريفية»."]
  ];
  var css = document.createElement("style");
  var H = "html body #help";
  css.textContent = H + "{position:fixed;inset:0;margin:auto!important;width:min(520px,calc(100vw - 24px));max-width:none;height:min(680px,calc(100dvh - 48px));max-height:none;padding:0;border:0;border-radius:22px;overflow:hidden;direction:rtl;text-align:right;background:#f4f7fa;color:#0f172a;font-family:Cairo,sans-serif;box-shadow:0 24px 60px rgba(15,23,42,.35)}" +
    H + "[open]{display:flex;flex-direction:column}#help::backdrop{background:rgba(15,23,42,.55)}" +
    H + " .hh{padding:14px;background:linear-gradient(135deg,#0f766e,#14b8a6);color:#fff}" + H + " .ht{display:flex;justify-content:space-between;align-items:center}" + H + " h2{margin:0;font-size:1.1rem;color:#fff}" +
    H + " .x{width:34px;height:34px;border:0;border-radius:50%;background:rgba(255,255,255,.2);color:#fff}" +
    H + " input{box-sizing:border-box;width:100%;height:40px;margin:10px 0 0;padding:0 14px;border:0;border-radius:12px;background:#fff;color:#0f172a;font:600 .85rem Cairo,sans-serif}" +
    H + " .tabs{display:flex;gap:8px;padding:10px 12px 0}" + H + " .tabs button{flex:1;padding:8px;border:1px solid #dbe5ee;border-radius:12px;background:#fff;color:#475569;font:700 .85rem Cairo,sans-serif}" + H + " .tabs button.on{background:#0f766e;border-color:#0f766e;color:#fff}" +
    H + " .body{flex:1;overflow-y:auto;padding:10px 12px}" + H + " details{margin:0 0 8px;background:#fff;border:1px solid #e2e8f0;border-radius:14px}" + H + " details[hidden]{display:none}" +
    H + " summary{display:flex;align-items:center;gap:10px;padding:10px 12px;font-weight:700;font-size:.87rem;cursor:pointer;list-style:none}" + H + " summary::after{content:'+';margin-inline-start:auto;color:#0f766e;font-size:1.2rem}" + H + " details[open] summary::after{content:'−'}" +
    H + " summary i{display:grid;place-items:center;flex:none;width:34px;height:34px;border-radius:10px;background:#e6f4f2;color:#0f766e}" + H + " p{margin:0;padding:0 14px 12px;font-size:.83rem;line-height:1.9;color:#334155}" +
    H + " #tourgo{margin:0 12px 12px;padding:12px;border:0;border-radius:12px;background:#0f766e;color:#fff;font:700 .9rem Cairo,sans-serif}";
  document.head.appendChild(css);
  function item(tab, t, body, icon) {
    return '<details data-tab="' + tab + '"><summary><i class="fas fa-' + icon + '"></i><span>' + t + "</span></summary><p>" + body + "</p></details>";
  }
  var d = document.createElement("dialog");
  d.id = "help";
  d.setAttribute("aria-label", "دليل الاستخدام");
  d.innerHTML = '<div class="hh"><div class="ht"><h2>دليل الاستخدام</h2><button type="button" class="x" aria-label="إغلاق">✕</button></div><input type="search" placeholder="ابحث في الدليل"></div>' +
    '<div class="tabs"><button type="button" data-t="s">الأقسام</button><button type="button" data-t="q">الأسئلة الشائعة</button></div><div class="body">' +
    S.map(function (x) { return item("s", x[1], x[2], x[0]); }).join("") + Q.map(function (x) { return item("q", x[0], x[1], "question"); }).join("") +
    '<p class="none" hidden>مفيش نتيجة</p></div><button type="button" id="tourgo">ابدأ جولة في التطبيق</button>';
  document.body.appendChild(d);
  var tab = "s", find = d.querySelector("input");
  function filter() {
    var q = find.value.trim(), n = 0;
    d.querySelectorAll("details").forEach(function (e) {
      var ok = q ? e.textContent.indexOf(q) >= 0 : e.dataset.tab === tab;
      e.hidden = !ok; if (ok) n++;
    });
    d.querySelector(".none").hidden = !!n;
    d.querySelectorAll(".tabs button").forEach(function (b) { b.classList.toggle("on", !q && b.dataset.t === tab); });
  }
  find.oninput = filter;
  d.querySelectorAll(".tabs button").forEach(function (b) { b.onclick = function () { tab = b.dataset.t; find.value = ""; filter(); }; });
  d.querySelector("#tourgo").onclick = function () { d.close(); window.startTour(); };
  d.querySelector(".x").onclick = function () { d.close(); };
  d.onclick = function (e) { if (e.target === d) d.close(); };
  document.getElementById("helpbtn").onclick = function () { find.value = ""; filter(); d.showModal(); };
})();
