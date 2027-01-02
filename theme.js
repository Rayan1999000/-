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
h3.innerHTML='<img id="thlogo" src="icon-r-192.png" alt=""><span class="thname">كراوية باك<small>نظام إدارة المصنع</small></span>';
var colors={kpacc:["#f1f5f9","#475569"],ntbtn:["#ede9fe","#7c3aed"],ordbtn:["#dbeafe","#2563eb"],plbtn:["#cffafe","#0e7490"],scbtn:["#fee2e2","#e11d48"],calcbtn:["#fef3c7","#b45309"],pmbtn:["#dcfce7","#15803d"]};
var groups={home:"عام",ordbtn:"الإنتاج",calcbtn:"الأدوات",kpacc:"الحساب"};
var links=side.querySelector(".sidebar-links"),q=function(k){return links.querySelector('[data-go="'+k+'"],[data-pg="'+k+'"]')};
["home","ntbtn","ordbtn","plbtn","scbtn","calcbtn","pmbtn","kpacc"].forEach(function(k){
  var b=q(k);if(!b)return;
  if(groups[k]){var g=el("div",null,groups[k]);g.className="thgroup";links.appendChild(g)}
  if(colors[k]){b.style.setProperty("--cb",colors[k][0]);b.style.setProperty("--cf",colors[k][1])}
  links.appendChild(b);
});
var user=el("div","thuser",'<i></i><button type="button" class="who"><b></b><small></small></button><button type="button" class="out" aria-label="تسجيل الخروج" title="تسجيل الخروج"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg></button>');side.appendChild(user);
function closeSide(){if(side.classList.contains("active"))go("sbx")}
// قائمة الحساب الأصلية: منها نوع الحساب وتسجيل الخروج
function menu(){var a=$("#kpacc"),m=$("#kpmenu");if(!a||!a.onclick||!m)return null;if(m.classList.contains("hide"))a.onclick();return m}
user.querySelector(".who").onclick=function(){closeSide();setTimeout(function(){go("kpacc")},0)};
user.querySelector(".out").onclick=function(){closeSide();var m=menu();if(!m)return;var b=m.querySelector('[data-m="out"],[data-m="in"]');if(b)b.click()};

var btn=function(k,ic,t){return '<button type="button" data-b="'+k+'">'+ar(ic)+' '+t+'</button>'};
var dash=el("div","thdash",'<div class="thhero"><div><h2></h2><p></p><div class="acts">'+btn("ordbtn","plus","أمر التشغيل")+btn("plbtn","history","سجل الإنتاج")+'</div></div><div class="clk"><b></b><small></small></div></div>');
dash.onclick=function(e){var b=e.target.closest("[data-b]");if(b)go(b.getAttribute("data-b"))};
home.insertBefore(dash,home.firstChild);
function q1(s){return dash.querySelector(s)}
function stats(){
  var all=home.querySelectorAll("#cards .card").length,idle=home.querySelectorAll("#cards .card.st-idle").length,done=home.querySelectorAll("#cards .card.st-done").length;
  var v={all:all,idle:idle,done:done,run:all-idle-done};
  var d=new Date(),acc=$("#kpacc"),n=(acc&&acc.title)||"";
  set(q1(".thhero h2"),(d.getHours()<12?"صباح الخير":"مساء الخير")+(n?"، "+n:""));
  set(q1(".thhero p"),v.run?"عدد الوايندرات الشغالة دلوقتي: "+v.run+" من "+all:"مفيش وايندر شغال دلوقتي");
  set(q1(".clk b"),clock.textContent);
  set(q1(".clk small"),d.toLocaleDateString("ar-EG",{weekday:"long",day:"numeric",month:"long",year:"numeric"}));
}

function set(e,v){if(e&&e.textContent!==v)e.textContent=v}
function tick(){
  var d=new Date(),p=function(n){return(n<10?"0":"")+n};
  set(clock,p(d.getHours())+":"+p(d.getMinutes()));
  set(sub,p(d.getDate())+"-"+p(d.getMonth()+1)+"-"+d.getFullYear());
  // إخفاء الأزرار اللي مش متاحة لصلاحية المستخدم
  dash.querySelectorAll("[data-b]").forEach(function(b){var s=document.getElementById(b.getAttribute("data-b")),h=!s||s.classList.contains("hide")||s.style.display==="none";b.hidden=h});
  var acc=$("#kpacc"),name=(acc&&acc.title)||"حسابي",pop=$("#kpmenu");
  if(user.dataset.n!==name&&pop&&pop.classList.contains("hide")){
    var tag=menu().querySelector(".tag"),type=tag?tag.textContent:"";acc.onclick();
    user.dataset.n=name;user.querySelector("i").textContent=name.charAt(0);user.querySelector("b").textContent=name;user.querySelector("small").textContent=type;
  }
  stats();
  var c=$("#ntc");set(bell.querySelector("em"),c&&!c.classList.contains("hide")?c.textContent:"");
}
tick();setInterval(tick,1000);
})();

/* سطح المكتب: سحب النوافذ من العنوان */
(function(){
var wide=matchMedia("(min-width:1024px)"),moved=[];
document.addEventListener("pointerdown",function(e){
  if(!wide.matches||e.button||e.target.closest("button,input,select,a,label"))return;
  var h=e.target.closest(".mdh,.ohead,.chead,.sheet>.top,.mathead");if(!h)return;
  var box=h.closest(".mdc,.osheet,.csheet,.onbox,.sheet,.matbox");if(!box)return;
  var p=(box.style.translate||"0px 0px").split(" "),ox=parseFloat(p[0])||0,oy=parseFloat(p[1])||0,r=h.getBoundingClientRect(),sx=e.clientX,sy=e.clientY;
  function mv(v){
    var dx=Math.max(80-r.right,Math.min(innerWidth-80-r.left,v.clientX-sx)),dy=Math.max(-r.top,Math.min(innerHeight-r.bottom,v.clientY-sy));
    box.style.translate=(ox+dx)+"px "+(oy+dy)+"px";
  }
  function up(){removeEventListener("pointermove",mv);removeEventListener("pointerup",up);removeEventListener("pointercancel",up)}
  addEventListener("pointermove",mv);addEventListener("pointerup",up);addEventListener("pointercancel",up);
  if(moved.indexOf(box)<0)moved.push(box);
});
// النافذة ترجع للنص بعد ما تتقفل
setInterval(function(){moved.forEach(function(b){if(!b.getClientRects().length)b.style.translate=""})},500);
})();
