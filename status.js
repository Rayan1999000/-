(function () {
  var b = document.createElement("button");
  b.type = "button";
  b.id = "netst";
  b.style.cssText = "position:fixed;right:8px;bottom:78px;z-index:50;display:flex;direction:rtl;align-items:center;gap:5px;margin:0;padding:3px 9px;min-height:0;border:1px solid #dbe5ee;border-radius:99px;background:#fff;color:#334155;font:700 10px Cairo,sans-serif;box-shadow:0 3px 10px rgba(15,23,42,.18)";
  b.innerHTML = '<i style="width:7px;height:7px;border-radius:50%"></i><span></span>';
  document.body.appendChild(b);
  function set(color, text) {
    b.firstChild.style.background = color;
    b.lastChild.textContent = text;
    b.setAttribute("aria-label", "حالة الاتصال: " + text);
  }
  function place() {
    var bar = document.querySelector(".bbar");
    if (bar && bar.offsetHeight) b.style.bottom = (innerHeight - bar.getBoundingClientRect().top + 8) + "px";
  }
  function check() {
    place();
    if (!navigator.onLine) return set("#dc2626", "غير متصل");
    fetch(window.SB_URL + "/auth/v1/health", { headers: { apikey: window.SB_KEY }, cache: "no-store" })
      .then(function (r) { if (!r.ok) throw 0; set("#16a34a", "متصل"); })
      .catch(function () { set("#dc2626", "غير متصل"); });
  }
  b.onclick = function () { set("#f59e0b", "جاري الفحص"); check(); };
  addEventListener("online", check);
  addEventListener("offline", check);
  addEventListener("resize", place);
  setInterval(check, 30000);
  set("#f59e0b", "جاري الفحص");
  setTimeout(check, 500);
})();
