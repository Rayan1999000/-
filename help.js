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
  css.textContent = "#help{position:fixed;inset:0;margin:auto!important;height:fit-content;border:0;padding:0;width:min(560px,100% - 20px);max-height:86dvh;border-radius:16px;direction:rtl;text-align:right;font-family:Cairo,sans-serif;background:#fff;color:#0f172a}#help::backdrop{background:rgba(15,23,42,.5)}#help .hh{position:sticky;top:0;background:inherit;display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-bottom:1px solid #8884}#help h2{margin:0;font-size:1.05rem}#help h3{margin:16px 14px 4px;font-size:.95rem}#help button{border:0;background:none;color:inherit;font-size:1.2rem;padding:6px 10px}#help details{margin:0 14px;border-bottom:1px solid #8883}#help summary{padding:11px 0;font-weight:700;font-size:.88rem;cursor:pointer}#help summary i{width:24px;color:var(--ac,#0d9488)}#help p{margin:0 0 12px;font-size:.84rem;line-height:1.9}";
  document.head.appendChild(css);
  function item(t, body, icon) {
    return "<details><summary>" + (icon ? '<i class="fas fa-' + icon + '"></i> ' : "") + t + "</summary><p>" + body + "</p></details>";
  }
  var d = document.createElement("dialog");
  d.id = "help";
  d.setAttribute("aria-label", "المساعدة");
  d.innerHTML = '<div class="hh"><h2>دليل الاستخدام</h2><button type="button" aria-label="إغلاق">✕</button></div><button type="button" id="tourgo" style="display:block;width:calc(100% - 28px);margin:12px 14px 0;border-radius:12px;background:#0f766e;color:#fff;font:700 .9rem Cairo,sans-serif;padding:12px">ابدأ الجولة التعريفية</button><h3>شرح الأقسام</h3>' +
    S.map(function (x) { return item(x[1], x[2], x[0]); }).join("") + "<h3>الأسئلة الشائعة</h3>" +
    Q.map(function (x) { return item(x[0], x[1]); }).join("");
  document.body.appendChild(d);
  d.querySelector("#tourgo").onclick = function () { d.close(); window.startTour(); };
  d.querySelector("button").onclick = function () { d.close(); };
  d.onclick = function (e) { if (e.target === d) d.close(); };
  document.getElementById("helpbtn").onclick = function () {
    d.showModal();
  };
})();
