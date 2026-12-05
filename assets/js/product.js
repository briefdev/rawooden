/* ===== صفحة المنتج (في سلة: pages/product/single + salla-product-options + salla-add-product-button)
   الرابط: product.html?id=AzEXQnn */
let ppP=null,ppS=0,ppQn=1,galN=1;
function renderProduct(u){
  const p=P.find(x=>x.u===u)||P.find(x=>x.u==="AzEXQnn");ppP=p;ppS=0;ppQn=1;$("#ppQ").textContent=1;
  document.title=`${p.n} | روائع النحت`;
  const imgs=[...new Set([p.img,...(p.imgs||[]),...(p.sizes||[]).map(z=>z.img).filter(Boolean)])];galN=imgs.length;
  $("#galMain").innerHTML=imgs.map((s,j)=>`<div class="g amb"><img src="${s}" alt="${p.n}" ${j?'loading="lazy"':'id="galFirst"'} onerror="${HIDE}"></div>`).join("");
  $("#thumbs").innerHTML=imgs.length>1?imgs.map((s,j)=>`<button class="${j?"":"on"}" onclick="galTo(${j})" aria-label="صورة ${j+1}"><img src="${s}" alt="" onerror="${HIDE}"></button>`).join(""):"";
  $("#galCount").textContent=`1 / ${imgs.length}`;$("#galCount").classList.toggle("hidden",imgs.length<2);
  const top=TREE.find(t=>t.k===p.top);
  $("#ppCat").textContent=SUBNAME[p.c];$("#ppCatLink").textContent=top.n;$("#ppCatLink").href=URLS.cat(p.top);
  $("#ppName").textContent=p.n;
  $("#ppSizeBlock").classList.toggle("hidden",!p.sizes);$("#ppOneBlock").classList.toggle("hidden",!p.one);
  $("#ppAbout").textContent=p.about||`${p.n}. منحوتة يدويًا في مصنعنا من ${p.stone?"الحجر الطبيعي":"الخشب الطبيعي"}.`;
  ppS=p.sizes?firstIn(p):0;$("#ppSizeBlock").innerHTML=p.sizes?sizer(p,ppS,"pp"):"";
  $("#railSim").innerHTML=P.filter(x=>x.top===p.top&&x.u!==p.u).slice(0,10).map(pcard).join("");
  if(p.sizes)bindSizer("pp",p,ppPick);ppRender();
  const gm=$("#galMain");gm.onscroll=()=>{const i=Math.round(Math.abs(gm.scrollLeft)/gm.clientWidth);$("#galCount").textContent=`${i+1} / ${galN}`;$$("#thumbs button").forEach((b,j)=>b.classList.toggle("on",i===j))};
}
function galTo(j){const gm=$("#galMain");gm.scrollTo({left:(isRTL()?-1:1)*j*gm.clientWidth,behavior:"smooth"})}
function ppRender(doBump){
  const p=ppP,s=p.sizes?p.sizes[ppS]:null,price=s?s.p:p.p,pe=$("#ppPrice");
  pe.innerHTML=`${m(price)}<small>ر.س</small>${p.was?`<del>${m(p.was)}</del>`:""}`;if(doBump)bump(pe);
  $("#ppFor").textContent=s?`${s.l}، شامل الضريبة`:"شامل الضريبة";$("#ppTabby").textContent=`${m(Math.ceil(price/4))} ر.س`;
  $("#sbPrice").innerHTML=`${m(price)}<small>ر.س</small>`;$("#sbSize").textContent=s?`${s.l}${s.h?`، ارتفاع ${s.h} سم`:""}`:SUBNAME[p.c];
  const addFn=p.out?()=>notifyMe(p.i):function(){ppAdd(this)};
  $("#ppAddBtn").textContent=p.out?"أعلمني عند التوفر":`أضف إلى السلة · ${m(price)} ر.س`;$("#ppAddBtn").onclick=addFn;
  $("#sbBtn").textContent=p.out?"أعلمني عند التوفر":"أضف إلى السلة";$("#sbBtn").onclick=addFn;
  $("#ppBuyNow").classList.toggle("hidden",!!p.out);
  if(s)sizerSum("pp",p,ppS);
  const specs=[["المادة",p.u==="AzEXQnn"?"خشب التيك الطبيعي":(p.stone?"حجر طبيعي":"خشب طبيعي")],["الصنع","نحت يدوي في مصنعنا"]].concat(p.sizes?[["المقاسات المتوفرة",p.sizes.map(z=>z.short).join("، ")]]:[]).concat(p.sizes&&p.sizes[0].h?p.sizes.map(z=>[z.l,`ارتفاع ${z.h} سم، عرض ${z.w} سم`]):[]);
  $("#ppSpecs").innerHTML=specs.map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join("");
}
function ppPick(j){ppS=j;ppRender(true)}
function ppQty(d){ppQn=Math.max(1,ppQn+d);$("#ppQ").textContent=ppQn}
function ppAdd(btn){const p=ppP,s=p.sizes?p.sizes[ppS]:null;fly($("#galMain img")||btn,p.img);addCart(p,ppQn,s)}
/* اشترِ الآن: يضيف القطعة ويفتح السلة وهي محدّثة (في سلة: الشراء المباشر في <salla-add-product-button>) */
function ppBuyNow(){const p=ppP,s=p.sizes?p.sizes[ppS]:null;addCart(p,ppQn,s,true);openCart()}
/* مشاركة: قائمة المشاركة في الجوال، ونسخ الرابط في الكمبيوتر */
async function shareProduct(){const url=location.href;
  try{if(navigator.share){await navigator.share({title:ppP.n,url});return}await navigator.clipboard.writeText(url);toast("تم نسخ رابط القطعة")}catch(e){if(e&&e.name!=="AbortError")toast("تعذّر النسخ، انسخ الرابط من شريط العنوان")}}
/* شريط الشراء الثابت: يظهر بعد تجاوز زر الإضافة للأسفل */
function syncBuybar(){const on=$("#buyRow").getBoundingClientRect().bottom<0;$("#stickyBuy").classList.toggle("show",on);document.body.classList.toggle("has-buybar",on)}
addEventListener("scroll",syncBuybar,{passive:true});

boot(()=>renderProduct(new URLSearchParams(location.search).get("id")));
