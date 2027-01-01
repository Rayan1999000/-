(function(){
var $=function(s){return document.querySelector(s)},ar=function(n){return '<i class="fas fa-'+n+'" aria-hidden="true"></i>'};
function go(id){var b=document.getElementById(id);if(b)b.click()}
function el(tag,id,html){var e=document.createElement(tag);if(id)e.id=id;if(tag==="button")e.type="button";e.innerHTML=html||"";return e}
var head=$(".main-header"),side=$("#sb"),home=$("#pg_home");if(!head||!side||!home)return;

var title=$("#titleText"),wrap=el("span"),sub=el("small","thsub");
title.parentNode.insertBefore(wrap,title);wrap.appendChild(title);wrap.appendChild(sub);
var clock=el("span","thclock"),bell=el("button","thbell",ar("bell")+"<em></em>");
bell.className="header-btn";bell.setAttribute("aria-label","الإشعارات");bell.onclick=function(){go("ntbtn")};
head.insertBefore(clock,$("#kpsearch"));head.appendChild(bell);if($("#homebtn"))head.appendChild($("#homebtn"));

var h3=side.querySelector(".sidebar-header h3");
h3.innerHTML='<i class="fas fa-industry"></i><span class="thname">كراوية باك<small>نظام إدارة المصنع</small></span>';
var colors={kpacc:["#f1f5f9","#475569"],ntbtn:["#ede9fe","#7c3aed"],ordbtn:["#dbeafe","#2563eb"],plbtn:["#cffafe","#0e7490"],scbtn:["#fee2e2","#e11d48"],calcbtn:["#fef3c7","#b45309"],pmbtn:["#dcfce7","#15803d"]};
var groups={home:"عام",ordbtn:"الإنتاج",calcbtn:"الأدوات",kpacc:"الحساب"};
var links=side.querySelector(".sidebar-links"),q=function(k){return links.querySelector('[data-go="'+k+'"],[data-pg="'+k+'"]')};
["home","ntbtn","ordbtn","plbtn","scbtn","calcbtn","pmbtn","kpacc"].forEach(function(k){
  var b=q(k);if(!b)return;
  if(groups[k]){var g=el("div",null,groups[k]);g.className="thgroup";links.appendChild(g)}
  if(colors[k]){b.style.setProperty("--cb",colors[k][0]);b.style.setProperty("--cf",colors[k][1])}
  links.appendChild(b);
});
var user=el("button","thuser");user.onclick=function(){if(side.classList.contains("active"))go("sbx");setTimeout(function(){go("kpacc")},0)};side.appendChild(user);

var dash=el("div","thdash",'<div class="acts"><button class="p" data-b="ordbtn">'+ar("plus")+' أمر التشغيل</button><button data-b="plbtn">'+ar("history")+' سجل الإنتاج</button></div><h2>الآن</h2><div class="stats">'+
 [["on","play","شغّالة","#f0fdf4","#dcfce7","#15803d"],["warn","bell","تنبيه","#fffbeb","#fef3c7","#b45309"],["off","pause","متوقفة","#fef2f2","#fee2e2","#dc2626"],["done","check","انتهت","#eff6ff","#dbeafe","#2563eb"]].map(function(t){return '<div class="st" style="--s:'+t[3]+';--b:'+t[4]+';--f:'+t[5]+'">'+ar(t[1])+'<b data-n="'+t[0]+'">0</b><span>'+t[2]+'</span></div>'}).join("")+'</div>');
dash.onclick=function(e){var b=e.target.closest("[data-b]");if(b)go(b.getAttribute("data-b"))};
home.insertBefore(dash,home.firstChild);

function set(e,v){if(e&&e.textContent!==v)e.textContent=v}
function tick(){
  var d=new Date(),p=function(n){return(n<10?"0":"")+n};
  set(clock,p(d.getHours())+":"+p(d.getMinutes()));
  set(sub,p(d.getDate())+"-"+p(d.getMonth()+1)+"-"+d.getFullYear());
  var all=document.querySelectorAll("#cards .card"),n={on:0,warn:0,off:0,done:0};
  all.forEach(function(c){var l=c.classList;n[l.contains("st-done")?"done":l.contains("st-warn")?"warn":l.contains("st-on")?"on":"off"]++});
  for(var k in n)set(dash.querySelector('[data-n="'+k+'"]'),String(n[k]));
  // إخفاء الأزرار اللي مش متاحة لصلاحية المستخدم
  dash.querySelectorAll("[data-b]").forEach(function(b){var s=document.getElementById(b.getAttribute("data-b")),h=!s||s.classList.contains("hide")||s.style.display==="none";b.hidden=h});
  var acc=$("#kpacc"),name=(acc&&acc.title)||"حسابي";
  if(user.dataset.n!==name){user.dataset.n=name;user.innerHTML="<i></i><span><b></b><small>الحساب وتسجيل الخروج</small></span>"+ar("sign-out-alt");user.querySelector("i").textContent=name.charAt(0);user.querySelector("b").textContent=name}
  var c=$("#ntc");set(bell.querySelector("em"),c&&!c.classList.contains("hide")?c.textContent:"");
}
tick();setInterval(tick,1000);
})();
