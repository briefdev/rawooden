/* ===== صفحة إتمام الطلب (نموذج عرض) =====
   في سلة: صفحة الدفع (العنوان، الشحن، الدفع) يستضيفها نظام سلة ولا تُبنى في الثيم.
   هنا توضّح التجربة بهوية المتجر، ولا يُرسل أي طلب أو بيانات. */
const CITIES=["الرياض","جدة","مكة المكرمة","المدينة المنورة","الدمام","الخبر","الظهران","الأحساء","القطيف","الجبيل","الطائف","تبوك","بريدة","عنيزة","حائل","أبها","خميس مشيط","جازان","نجران","ينبع","الباحة","سكاكا","عرعر","مدينة أخرى"];
/* أسعار الشحن توضيحية: في سلة تأتي من شركات الشحن المفعّلة */
const SHIPS=[{k:"std",n:"شحن عادي",d:"من 3 إلى 7 أيام عمل",p:35,free:true},{k:"exp",n:"شحن سريع",d:"من 1 إلى 3 أيام عمل",p:60}];
const PI="https://cdn.salla.network/images/payment/",PI2="https://cdn.assets.salla.network/static/images/payment/";
const PAYS=[{k:"mada",n:"مدى",img:PI+"mada_mini.png"},{k:"card",n:"بطاقة ائتمانية",d:"فيزا، ماستركارد",img:PI+"credit_card_mini.png"},{k:"apple",n:"Apple Pay",img:PI+"apple_pay_mini.png"},{k:"stc",n:"STC Pay",img:PI+"stc_pay_mini.png"},
  {k:"tabby",n:"تابي",inst:1,img:PI2+"tabby_installment_mini.png"},{k:"tamara",n:"تمارا",inst:1,img:PI2+"tamara_installment_mini.png"},{k:"bank",n:"تحويل بنكي",d:"تصلك بيانات الحساب بعد الطلب",img:PI+"bank_mini.png"}];
let shipK="std",payK="mada",placed=false;

const shipCost=()=>{const s=SHIPS.find(x=>x.k===shipK);return s.free&&FREE_SHIP&&cartTotal()>=FREE_SHIP?0:s.p};
function renderOpts(){
  const tot=cartTotal(),freeOk=FREE_SHIP&&tot>=FREE_SHIP;
  $("#ckShipOpts").innerHTML=SHIPS.map(s=>`<label class="opt"><input type="radio" name="ship" value="${s.k}" ${s.k===shipK?"checked":""}><span class="opt__card"><span class="opt__dot"></span><span class="opt__txt"><b>${s.n}</b><small>${s.d}${s.free&&FREE_SHIP&&!freeOk?` · مجاني للطلبات فوق ${m(FREE_SHIP)} ر.س`:""}</small></span><span class="opt__end">${s.free&&freeOk?'<span class="free">مجاني</span>':`${m(s.p)} ر.س`}</span></span></label>`).join("");
  $("#ckPayOpts").innerHTML=PAYS.map(p=>`<label class="opt"><input type="radio" name="pay" value="${p.k}" ${p.k===payK?"checked":""}><span class="opt__card"><span class="opt__dot"></span><span class="opt__txt"><b>${p.n}</b>${p.inst?`<small>4 دفعات × ${m(Math.ceil((tot+shipCost())/4))} ر.س بدون فوائد</small>`:p.d?`<small>${p.d}</small>`:""}</span><span class="opt__end"><img src="${p.img}" alt="" onerror="this.remove()"></span></span></label>`).join("");
  $$('#ckShipOpts input').forEach(x=>x.onchange=()=>{shipK=x.value;renderSummary();renderOpts()});
  $$('#ckPayOpts input').forEach(x=>x.onchange=()=>{payK=x.value});
}
function renderSummary(){
  const cnt=cartCount(),sub=cartTotal(),sh=shipCost(),tot=sub+sh;
  $("#ckCount").textContent=`(${cnt})`;
  $("#ckItems").innerHTML=cart.map(c=>`<div class="ck-it"><span class="ph">${amb(c.img)}<i>${c.n}</i></span><div><h4>${c.p.n}</h4><small>${c.s?c.s.l:SUBNAME[c.p.c]}</small></div><span class="price">${m(c.price*c.n)}<small>ر.س</small></span></div>`).join("");
  $("#ckSub").textContent=`${m(sub)} ر.س`;$("#ckShip").textContent=sh?`${m(sh)} ر.س`:"مجاني";$("#ckTot").textContent=`${m(tot)} ر.س`;
  $("#ckBtn").textContent=`تأكيد الطلب · ${m(tot)} ر.س`;$("#ckBarTot").innerHTML=`${m(tot)}<small>ر.س</small>`;
}
function renderCheckout(){
  if(placed)return;const has=cartCount()>0;
  $("#ckFull").classList.toggle("hidden",!has);$("#ckEmpty").classList.toggle("hidden",has);$("#ckBar").classList.toggle("hidden",!has);
  document.body.classList.toggle("has-bar-m",has);syncBarWa();
  if(has){renderSummary();renderOpts()}
}
function placeOrder(e){e.preventDefault();
  const v=id=>$(id).value.trim(),phone=v("#ckPhone").replace(/\s|-/g,""),mail=v("#ckMail");
  const checks=[["#ckName",!v("#ckName"),"اكتب اسمك الكامل."],["#ckPhone",!/^(05\d{8}|\+?9665\d{8})$/.test(phone),"اكتب رقم جوال صحيح، مثل 0551234567."],["#ckMail",mail&&!/^\S+@\S+\.\S+$/.test(mail),"البريد الإلكتروني غير صحيح، صحّحه أو اتركه فارغًا."],
    ["#ckCity",!v("#ckCity"),"اختر المدينة."],["#ckDist",!v("#ckDist"),"اكتب اسم الحي."],["#ckAddr",!v("#ckAddr"),"اكتب الشارع ووصف العنوان."]];
  $$(".ck-form .fld").forEach(f=>f.classList.remove("bad"));
  const bad=checks.find(c=>c[1]);
  if(bad){const f=$(bad[0]);f.closest(".fld").classList.add("bad");$("#ckErr").textContent=bad[2];f.focus({preventScroll:true});f.scrollIntoView({behavior:"smooth",block:"center"});return}
  $("#ckErr").textContent="";
  /* في سلة: هنا ينتقل العميل لصفحة الدفع الآمنة، ثم صفحة تأكيد الطلب */
  placed=true;$("#ckNo").textContent="RW-"+String(Date.now()).slice(-6);
  cart=[];saveCart();renderCart();
  $("#ckFull").classList.add("hidden");$("#ckBar").classList.add("hidden");document.body.classList.remove("has-bar-m");syncBarWa();
  $(".ck-steps").innerHTML='<li class="done"><i>✓</i>السلة</li><li class="done"><i>✓</i>البيانات والعنوان</li><li class="done"><i>✓</i>الشحن</li><li class="done"><i>✓</i>الدفع</li>';
  $("#ckDone").classList.remove("hidden");scrollTo({top:0,behavior:"smooth"});
}
function syncBarWa(){document.body.classList.toggle("has-buybar",innerWidth<1080&&document.body.classList.contains("has-bar-m"))}
addEventListener("resize",syncBarWa);
function onCartChange(){renderCheckout()}
/* إزالة علامة الخطأ أول ما يبدأ العميل بالتصحيح */
document.addEventListener("input",e=>{const f=e.target.closest&&e.target.closest(".fld.bad");if(f){f.classList.remove("bad");$("#ckErr").textContent=""}});

boot(()=>{$("#ckCity").insertAdjacentHTML("beforeend",CITIES.map(c=>`<option>${c}</option>`).join(""));renderCheckout()});
