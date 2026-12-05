/* ===== صفحة السلة (في سلة: pages/cart من الثيم، والبيانات من salla.cart) ===== */
function renderCartPage(){
  const cnt=cartCount(),tot=cartTotal(),has=cnt>0;
  $("#cpFull").classList.toggle("hidden",!has);$("#cpEmpty").classList.toggle("hidden",has);
  $("#cpBar").classList.toggle("hidden",!has);document.body.classList.toggle("has-bar-m",has);syncBarWa();
  $("#cpCount").textContent=has?`(${cnt} ${cnt===1?"قطعة":cnt===2?"قطعتان":cnt<=10?"قطع":"قطعة"})`:"";
  $("#cpItems").innerHTML=cart.map(c=>`<article class="cl">
    <a class="ph amb" href="${URLS.prod(c.p.u)}" aria-label="${c.p.n}"><img src="${c.img}" alt="" loading="lazy" onerror="${HIDE}"></a>
    <div class="cl__info"><span class="cat">${SUBNAME[c.p.c]}</span><h3><a href="${URLS.prod(c.p.u)}">${c.p.n}</a></h3>
      <span class="cl__meta">${c.s?c.s.l+" · ":""}${m(c.price)} ر.س للقطعة</span>
      <div class="cl__row">
        <div class="qty"><button aria-label="زيادة" onclick="setCartQty('${c.key}',${c.n+1})">+</button><output>${c.n}</output><button aria-label="إنقاص" onclick="setCartQty('${c.key}',${c.n-1})">−</button></div>
        <div class="cl__end"><button class="rm" onclick="rmCart('${c.key}')">إزالة</button><span class="price">${m(c.price*c.n)}<small>ر.س</small></span></div>
      </div></div></article>`).join("");
  const left=FREE_SHIP-tot;$("#cpShip").classList.toggle("hidden",!FREE_SHIP);
  if(FREE_SHIP){$("#cpShipTxt").innerHTML=left>0?`باقي <b>${m(left)} ر.س</b> وتحصل على شحن مجاني`:"<b>مبروك!</b> طلبك يشمل الشحن المجاني";$("#cpShipBar").style.width=Math.min(100,tot/FREE_SHIP*100)+"%"}
  $("#cpShipCost").textContent=FREE_SHIP&&left<=0?"مجاني":"يُحسب في الخطوة التالية";
  $("#cpSub").textContent=`${m(tot)} ر.س`;$("#cpTot").textContent=`${m(tot)} ر.س`;$("#cpBarTot").innerHTML=`${m(tot)}<small>ر.س</small>`;
  $("#cpTabby").textContent=`${m(Math.ceil(tot/4))} ر.س`;
}
/* قد يعجبك أيضًا: من أقسام القطع التي في السلة، وإلا الأكثر طلبًا */
function renderSuggest(){const tops=new Set(cart.map(c=>c.p.top)),inCart=new Set(cart.map(c=>c.p.u));
  let L=P.filter(p=>!inCart.has(p.u)&&!p.out&&(!tops.size||tops.has(p.top)));if(L.length<4)L=P.filter(p=>!inCart.has(p.u)&&!p.out);
  $("#cpRail").innerHTML=L.slice(0,10).map(pcard).join("");}
/* شريط الإجمالي الثابت في الجوال يرفع زر واتساب فوقه */
function syncBarWa(){document.body.classList.toggle("has-buybar",innerWidth<1080&&document.body.classList.contains("has-bar-m"))}
addEventListener("resize",syncBarWa);
function onCartChange(){renderCartPage()}
/* في صفحة السلة نفسها: أيقونة السلة ترجعك لأعلى الصفحة بدل فتح القائمة الجانبية */
openCart=function(){closeAll();scrollTo({top:0,behavior:"smooth"})};

boot(()=>{renderCartPage();renderSuggest()});
