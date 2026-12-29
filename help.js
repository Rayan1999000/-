(function () {
  var S = [
    ["home","الرئيسية","كروت الماكينات. دوس على الماكينة علشان تفتح شاشة تشغيلها. زر البيت في الهيدر بيرجعك هنا."],
    ["industry","شاشة الماكينة","بيانات التشغيل: السرعة وطول الرول وعدد الرولات ووزنه. بتتابع الوقت المتبقي ورقم الرول، وتسجل السليم والاسكراب، وتقدر تقص رول أو توقف أو تعدل البيانات. «نسخ التقرير» بينسخ ملخص الوردية، و«وردية جديدة» بتبدأ من الأول."],
    ["boxes","الخامات","الإكسترودر: الخامات على كل إكسترودر. السايلوهات: محتوى كل سايلو. الاختيار: تحديد عدد السايلوهات ومحتواها."],
    ["clipboard-list","أمر التشغيل","إضافة أمر باسم الماكينة واسم الأمر والوزن المطلوب بالكيلو، ومتابعته."],
    ["history","سجل الإنتاج","الأوامر تحت التشغيل والمكتملة والمحذوفة، مع فلترة بالتاريخ وترتيب بالأحدث أو الأقدم أو الماكينة."],
    ["recycle","الاسكراب","تسجيل رول اسكراب أو اسكراب هالك بالسبب والمتر والكيلو، وتقرير تقدر تفرزه بالنوع والماكينة."],
    ["bell","الإشعارات","تنبيهات التشغيل زي «جهز الكور»، وتسجيل الرولات والاسكراب وأوامر التشغيل."],
    ["calculator","الحاسبة","من وزن الرول وعدد الرولات ووزن المتر بتحسب مجموع الطول وإجمالي الوزن."],
    ["stopwatch","حاسبة استنتاج الإنتاج","اختار الماكينة والويندر، ودخّل السرعة وطول الرول والوقت علشان تقدّر الإنتاج."],
    ["cog","لوحة التحكم","اسم التطبيق وأيقونته وحجم الخط، الصوت والاهتزاز، الماكينات والإكسترودرات، والنسخ الاحتياطي ومسح البيانات."],
    ["user","الحساب والبحث","زر الحساب في الهيدر للحسابات والصلاحيات وكلمة المرور، وزر العدسة للبحث."]
  ];
  var Q = [
    ["أبدأ تشغيل ماكينة إزاي؟","من الرئيسية افتح الماكينة، دخّل بيانات التشغيلة، وابدأ."],
    ["الرول طلع أقصر من المطلوب، أعمل إيه؟","من شاشة الماكينة دوس «قص رول» ودخّل الطول الفعلي."],
    ["سجلت اسكراب بالغلط؟","في شاشة الماكينة استخدم زر − في خانة الاسكراب."],
    ["التطبيق بيشتغل من غير نت؟","لأ، التطبيق محتاج نت علشان يحفظ البيانات. لو ظهر «الحفظ فشل» ما تقفلش التطبيق، وهو هيحاول تاني."],
    ["ليه مش شايف زر أو قسم؟","غالباً حسابك ملوش صلاحية، أو داخل كزائر (مشاهدة فقط). كلم مدير النظام."],
    ["التعديل مش ظاهر على الجهاز التاني؟","اتأكد إن الجهازين على النت وبعدين حدّث الصفحة."],
    ["أحفظ نسخة احتياطية إزاي؟","لوحة التحكم ← البيانات ← حفظ نسخة احتياطية. للرجوع ليها اختار «استرجاع نسخة»."],
    ["مسحت بيانات بالغلط؟","استرجع آخر نسخة احتياطية. من غير نسخة التطبيق مفيهوش طريقة يرجعها."]
  ];
  var css = document.createElement("style");
  css.textContent = "#help{border:0;padding:0;width:min(560px,100% - 20px);max-height:86dvh;border-radius:16px;direction:rtl;text-align:right;font-family:Cairo,sans-serif;background:#fff;color:#0f172a}#help::backdrop{background:rgba(15,23,42,.5)}#help .hh{position:sticky;top:0;background:inherit;display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-bottom:1px solid #8884}#help h2{margin:0;font-size:1.05rem}#help h3{margin:16px 14px 4px;font-size:.95rem}#help button{border:0;background:none;color:inherit;font-size:1.2rem;padding:6px 10px}#help details{margin:0 14px;border-bottom:1px solid #8883}#help summary{padding:11px 0;font-weight:700;font-size:.88rem;cursor:pointer}#help summary i{width:24px;color:var(--ac,#0d9488)}#help p{margin:0 0 12px;font-size:.84rem;line-height:1.9}";
  document.head.appendChild(css);
  function item(t, body, icon) {
    return "<details><summary>" + (icon ? '<i class="fas fa-' + icon + '"></i> ' : "") + t + "</summary><p>" + body + "</p></details>";
  }
  var d = document.createElement("dialog");
  d.id = "help";
  d.setAttribute("aria-label", "المساعدة");
  d.innerHTML = '<div class="hh"><h2>دليل الاستخدام</h2><button type="button" aria-label="إغلاق">✕</button></div><h3>شرح الأقسام</h3>' +
    S.map(function (x) { return item(x[1], x[2], x[0]); }).join("") + "<h3>الأسئلة الشائعة</h3>" +
    Q.map(function (x) { return item(x[0], x[1]); }).join("");
  document.body.appendChild(d);
  d.querySelector("button").onclick = function () { d.close(); };
  d.onclick = function (e) { if (e.target === d) d.close(); };
  document.getElementById("helpbtn").onclick = function () {
    d.showModal();
  };
})();
