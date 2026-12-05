/* ===== المشترك بين كل الصفحات: الهيدر، البطاقة، الطلب السريع، السلة، القائمة، البحث، النوافذ، الشرائط ===== */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const m=n=>n.toLocaleString("en-US");
const HIDE="this.style.visibility='hidden'";
const ICON_HEART='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>';
const WA_NUM="966555131045";
const FREE_SHIP=500; /* حد الشحن المجاني (في سلة من لوحة التاجر): ضعه 0 لإخفاء الشريط */

/* ===== روابط الصفحات (في سلة: روابط المتجر الفعلية) ===== */
const URLS={
  home:()=>"index.html",
  cat:(k,sub)=>"category.html?c="+encodeURIComponent(k)+(sub?"&sub="+encodeURIComponent(sub):""),
  prod:u=>"product.html?id="+encodeURIComponent(u)
};
function go(v){if(v!=="home")return;if($("#v-home")){closeAll();scrollTo({top:0,behavior:"smooth"})}else location.href=URLS.home()}
function openCat(k,sub){location.href=URLS.cat(k,sub)}
function openProduct(u){location.href=URLS.prod(u)}

/* ===== بطاقة المنتج ===== */
function pcard(p){
  if(p.out)return `<article class="pc is-out" data-r>
    <button class="ph amb press" onclick="openQV(${p.i})" aria-label="${p.n}"><img loading="lazy" src="${p.img}" alt="${p.n}" onerror="${HIDE}"><span class="tag">نفدت الكمية</span></button>
    <button class="wish" aria-label="أضف للمفضلة" onclick="this.classList.toggle('on')">${ICON_HEART}</button>
    <div class="info"><span class="cat">${SUBNAME[p.c]}</span><h3>${p.n}</h3><div class="prow"><span class="price">${m(p.p)}<small>ر.س</small></span></div>
    <button class="pc__btn alt" onclick="notifyMe(${p.i})">أعلمني عند التوفر</button></div></article>`;
  const tag=p.was?`<span class="tag sale">خصم ${Math.round((1-p.p/p.was)*100)}%</span>`:p.one?`<span class="tag one">قطعة فريدة</span>`:p.sizes?`<span class="tag">${sizeCount(p.sizes.length)}</span>`:"";
  const mp=minP(p), var_=p.sizes&&new Set(p.sizes.map(s=>s.p)).size>1;
  return `<article class="pc" data-r>
    <button class="ph amb press" onclick="openQV(${p.i})" aria-label="طلب سريع: ${p.n}"><img loading="lazy" src="${p.img}" alt="${p.n}" onerror="${HIDE}">${tag}</button>
    <button class="wish" aria-label="أضف للمفضلة" onclick="this.classList.toggle('on')">${ICON_HEART}</button>
    <div class="info"><span class="cat">${SUBNAME[p.c]}</span><h3>${p.n}</h3>
      <div class="prow"><span class="price">${var_?'<small style="margin-inline-end:4px">من</small>':''}${m(mp)}<small>ر.س</small>${p.was?`<del>${m(p.was)}</del>`:""}</span></div>
      <button class="pc__btn${p.sizes?' alt':''}" onclick="quickAdd(${p.i},this)">${p.sizes?'اختر المقاس':'أضف للسلة'}</button>
    </div></article>`;
}
/* الصورة كاملة على خلفية بيضاء */
const amb=(src,cls="",extra="")=>`<span class="amb ${cls}" style="${extra.replace(/^;/,"")}"><img src="${src}" alt="" loading="lazy" onerror="${HIDE}"></span>`;
/* بطاقة "عرض الكل" في آخر كل شريط منتجات */
const moreCard=(fn,label="عرض الكل")=>`<button class="more-card press" onclick="${fn}"><span class="more-card__ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg></span><b>${label}</b></button>`;
function bump(el){el.classList.remove("bump");void el.offsetWidth;el.classList.add("bump")}

/* ===== منتقي المقاس المرئي (كل مقاس بطاقة: صورة القطعة بحجمها النسبي، الاسم، السعر) ===== */
function sizer(p,sel,uid){
  return `<fieldset class="sizer" id="sz-${uid}">
    <legend><span>اختر المقاس</span><span class="sizer__diff">${sizeCount(p.sizes.length)}</span></legend>
    <div class="sizer__opts">${p.sizes.map((z,j)=>{const src=p.img;return `
      <label class="sz"><input type="radio" name="szr-${uid}" value="${j}" ${z.out?"disabled":""} ${j===sel?"checked":""}>
        <span class="sz__card">
          <span class="sz__fig">${z.set?`<span class="sz__set">${[.42,.56,.7].map(k=>amb(src,"sz__ph",`;--k:${k}`)).join("")}</span><span class="set">طقم</span>`:amb(src,"sz__ph",`;--k:${z.sc}`)}</span>
          <span class="sz__name">${z.short}</span>${z.h?`<span class="sz__dim">${z.h} سم</span>`:""}
          <span class="sz__price">${z.out?"نفد":m(z.p)+" ر.س"}</span>
        </span></label>`}).join("")}</div>
    <div class="sizer__sum"><span>سعر المقاس المختار</span><b data-sz-price></b><span class="sizer__diff" data-sz-diff></span></div>
    ${p.demo?'<p class="sizer__note">أسعار المقاسات توضيحية في هذا النموذج، وتُربط بأسعار المتجر الفعلية لاحقًا.</p>':''}
  </fieldset>`;
}
function bindSizer(uid,p,onPick){const box=$("#sz-"+uid);if(!box)return;box.querySelectorAll("input").forEach(x=>x.onchange=()=>onPick(+x.value))}
function sizerSum(uid,p,j){
  const box=$("#sz-"+uid);if(!box)return;const z=p.sizes[j],d=z.p-minP(p);
  box.querySelector("[data-sz-price]").textContent=`${m(z.p)} ر.س`;
  box.querySelector("[data-sz-diff]").textContent=new Set(p.sizes.map(x=>x.p)).size===1?"السعر نفسه لكل المقاسات":d>0?`+${m(d)} ر.س عن أصغر مقاس`:"أوفر مقاس";
}

/* ===== الطلب السريع ===== */
let qvP=null,qvQn=1,qvS=0;
function openQV(i){
  closeAll();
  qvP=P[i];qvQn=1;qvS=P[i].sizes?firstIn(P[i]):0;$("#qvQ").textContent=1;const p=qvP,s=p.sizes?p.sizes[qvS]:null,src0=p.img;
  $("#qv").innerHTML=`<div class="qv-top"><div class="ph amb" id="qvPh"><img id="qvImg" src="${src0}" alt="" onerror="${HIDE}"></div><div><span style="font-size:12px;color:var(--muted)">${SUBNAME[p.c]}</span><h3>${p.n}</h3><span class="price" id="qvPrice">${m(s?s.p:p.p)}<small>ر.س</small>${p.was?`<del>${m(p.was)}</del>`:""}</span></div></div>
    ${p.sizes?sizer(p,qvS,"qv"):""}
    ${p.one?`<div style="background:var(--cream);border-radius:12px;padding:10px 12px;font-size:13px"><b>قطعة فريدة.</b> الصورة هي القطعة نفسها التي تصلك.</div>`:""}
    <div style="font-size:12.5px;color:var(--muted)" id="qvInst"></div>
    <a class="btn line block press" href="${URLS.prod(p.u)}">التفاصيل الكاملة والصور</a>`;
  show("#qvSheet");if(p.sizes)bindSizer("qv",p,qvPick);qvInfo();$("#qvSheet .sh-b").scrollTop=0;
}
function qvInfo(){const p=qvP,s=p.sizes?p.sizes[qvS]:null,price=s?s.p:p.p;
  const ab=$("#qvAddBtn");ab.onclick=p.out?()=>notifyMe(p.i):()=>qvAdd(ab);$("#qvInst").textContent=`أو ${m(Math.ceil(price/4))} ر.س × 4 دفعات مع تابي وتمارا`;
  ab.textContent=p.out?"أعلمني عند التوفر":`أضف للسلة · ${m(price)} ر.س`;if(s)sizerSum("qv",p,qvS)}
function qvPick(j){qvS=j;const p=qvP,s=p.sizes[j];const pr=$("#qvPrice");pr.innerHTML=`${m(s.p)}<small>ر.س</small>${p.was?`<del>${m(p.was)}</del>`:""}`;bump(pr);qvInfo()}
function qvQty(d){qvQn=Math.max(1,qvQn+d);$("#qvQ").textContent=qvQn}
function qvAdd(btn){const p=qvP,s=p.sizes?p.sizes[qvS]:null;fly($("#qvImg"),p.img);addCart(p,qvQn,s);setTimeout(closeAll,250)}
function quickAdd(i,b){const p=P[i];if(p.sizes){openQV(i);return}const img=b.closest(".pc").querySelector(".ph img");fly(img,p.img);addCart(p,1,null);b.classList.add("done");b.textContent="✓ أُضيفت للسلة";setTimeout(()=>{b.classList.remove("done");b.textContent="أضف للسلة"},1400)}

/* ===== طلبات الجملة والطلبات الخاصة ===== */
function openBulk(item){closeAll();$("#bulkForm").classList.remove("hidden");$("#bulkDone").classList.add("hidden");$("#bErr").textContent="";
  if(item&&!$("#bMsg").value)$("#bMsg").value=`${EN?"Regarding":"بخصوص"}: ${item}\n`;show("#bulkSheet");setTimeout(()=>$("#bName").focus({preventScroll:true}),250)}
function bulkData(needPhone){const name=$("#bName").value.trim(),phone=$("#bPhone").value.replace(/\s|-/g,""),msg=$("#bMsg").value.trim(),type=(document.querySelector('input[name="btype"]:checked')||{}).value;
  const err=!name?"اكتب اسمك.":needPhone&&!/^(05\d{8}|\+?9665\d{8})$/.test(phone)?"اكتب رقم جوال صحيح، مثل 0551234567.":!needPhone&&phone&&!/^(05\d{8}|\+?9665\d{8})$/.test(phone)?"رقم الجوال غير صحيح، صحّحه أو اتركه فارغًا.":!msg?"اكتب تفاصيل طلبك.":"";
  $("#bErr").textContent=err;return err?null:{name,phone,msg,type}}
function sendBulk(e){e.preventDefault();const d=bulkData(true);if(!d)return;
  /* في سلة: يُرسل إلى نموذج تواصل المتجر أو Webhook لبريد المتجر */
  $("#bulkForm").classList.add("hidden");$("#bulkDone").classList.remove("hidden");$("#bulkForm").reset()}
function bulkWA(){const d=bulkData(false);if(!d)return;
  const text=EN?`Hello, I have a ${tr(d.type).toLowerCase()} request\nName: ${d.name}${d.phone?`\nMobile: ${d.phone}`:""}\nDetails: ${d.msg}`:`السلام عليكم، عندي ${d.type}\nالاسم: ${d.name}${d.phone?`\nالجوال: ${d.phone}`:""}\nالتفاصيل: ${d.msg}`;
  window.open(`https://wa.me/${WA_NUM}?text=${encodeURIComponent(text)}`,"_blank","noopener")}

/* ===== أعلمني عند التوفر + تسجيل الدخول ===== */
function notifyMe(i){closeAll();const p=P[i];$("#nfName").textContent=p.n;show("#nfSheet")}
function openLogin(){closeAll();show("#loginSheet");setTimeout(()=>$("#lgPhone").focus({preventScroll:true}),250)}

/* ===== السلة: محفوظة بين الصفحات (في سلة: salla.cart) ===== */
let cart=[];
const CART_KEY="rw_cart";
function saveCart(){try{localStorage.setItem(CART_KEY,JSON.stringify(cart.map(c=>({u:c.p.u,s:c.s?c.s.k:null,n:c.n}))))}catch(e){}}
function loadCart(){let raw=[];try{raw=JSON.parse(localStorage.getItem(CART_KEY)||"[]")}catch(e){}
  cart=[];(Array.isArray(raw)?raw:[]).forEach(r=>{const p=P.find(x=>x.u===r.u);if(!p)return;const s=r.s&&p.sizes?p.sizes.find(z=>z.k===r.s):null;if(r.s&&!s)return;
    cart.push({key:p.u+"|"+(s?s.k:""),p,n:Math.max(1,+r.n||1),s,price:s?s.p:p.p,img:p.img})})}
function addCart(p,n,s,now){const key=p.u+"|"+(s?s.k:"");const price=s?s.p:p.p;const ex=cart.find(c=>c.key===key);ex?ex.n+=n:cart.push({key,p,n,s,price,img:p.img});saveCart();
  if(now)renderCart();else setTimeout(renderCart,600);toastAct(`أُضيفت${s?" ("+s.short+")":""} إلى السلة`,"عرض السلة",openCart)}
function rmCart(k){cart=cart.filter(c=>c.key!==k);saveCart();renderCart()}
function setCartQty(k,n){const c=cart.find(x=>x.key===k);if(!c)return;if(n<1){rmCart(k);return}c.n=Math.min(99,n);saveCart();renderCart()}
const cartTotal=()=>cart.reduce((a,c)=>a+c.price*c.n,0),cartCount=()=>cart.reduce((a,c)=>a+c.n,0);
function renderCart(){const cnt=cart.reduce((a,c)=>a+c.n,0),tot=cart.reduce((a,c)=>a+c.price*c.n,0);
  $$(".cartn").forEach(b=>{b.hidden=!cnt;b.textContent=cnt});$("#cartTot").textContent=`${m(tot)} ر.س`;
  const left=FREE_SHIP-tot;$("#fship").classList.toggle("hidden",!FREE_SHIP);if(FREE_SHIP){$("#fshipTxt").innerHTML=left>0?`باقي <b>${m(left)} ر.س</b> وتحصل على شحن مجاني`:"<b>مبروك!</b> طلبك يشمل الشحن المجاني";$("#fshipBar").style.width=Math.min(100,tot/FREE_SHIP*100)+"%"}$("#cartFoot").classList.toggle("hidden",!cnt);
  $("#cartBody").innerHTML=cnt?cart.map(c=>`<div class="ln">${amb(c.img,"ph")}<div><h4>${c.p.n}</h4><small>${c.s?c.s.l+"، ":""}الكمية ${c.n}</small><br><button class="rm" onclick="rmCart('${c.key}')">إزالة</button></div><span class="price" style="font-size:14.5px">${m(c.price*c.n)}</span></div>`).join(""):`<div class="empty"><b>سلتك فارغة</b>ابدأ من المباخر، فهي الأكثر طلبًا.<br><br><button class="btn dark" onclick="openCat('mabakhir')">تسوّق المباخر</button></div>`;
  if(typeof onCartChange==="function")onCartChange()}
function openCart(){closeAll();show("#cart")}
/* صورة المنتج تطير إلى أيقونة السلة */
function fly(fromEl,src){
  const tgt=[...document.querySelectorAll(".cart-target,.cart-target-m")].find(e=>e.offsetParent!==null);if(!fromEl||!tgt||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  const a=fromEl.getBoundingClientRect(),b=tgt.getBoundingClientRect(),sz=Math.min(a.width,110);
  const f=document.createElement("img");f.src=src;f.className="flyer";Object.assign(f.style,{width:sz+"px",height:sz+"px",left:(a.left+a.width/2-sz/2)+"px",top:(a.top+a.height/2-sz/2)+"px"});document.body.appendChild(f);
  const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2);
  f.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform:`translate(${dx*.5}px,${dy*.5-60}px) scale(.6)`,opacity:1,offset:.55},{transform:`translate(${dx}px,${dy}px) scale(.12)`,opacity:.3}],{duration:700,easing:"cubic-bezier(.5,0,.3,1)"}).onfinish=()=>{f.remove();$$(".cartn").forEach(x=>{x.classList.remove("pop");void x.offsetWidth;x.classList.add("pop")})};
}

/* ===== القائمة والبحث ===== */
function openMenu(){
  closeAll();
  $("#menuBody").innerHTML=TREE.map(t=>`<button class="mi" onclick="${t.subs.length>1?`this.classList.toggle('open');this.nextElementSibling.classList.toggle('open')`:`openCat('${t.k}')`}">${amb(CAT_IMG[t.k],"r mi__ph")}${t.n}<span class="arr">${t.subs.length>1?(isRTL()?"‹":"›"):""}</span></button>${t.subs.length>1?`<div class="msub">${t.subs.map(s=>`<button onclick="openCat('${t.k}','${s[0]}')">${s[1]} <small style="color:#b0a497">${s[2]}</small></button>`).join("")}<button onclick="openCat('${t.k}')" style="color:var(--brand);font-weight:600">كل ${t.n}</button></div>`:""}`).join("");
  show("#menu");
}
function openSearch(){closeAll();show("#searchOv",true);doSearch($("#sInput").value);setTimeout(()=>$("#sInput").focus({preventScroll:true}),60)}
const esc=s=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function doSearch(v){v=v.trim();
  if(!v){$("#sRes").innerHTML=`<div style="font-size:13px;font-weight:600;margin-bottom:10px">الأكثر بحثًا</div><div class="chipset">${(EN?["Incense","Najdi","Amethyst","Table","Mirror","Vase","Gift"]:["مبخرة","باب نجدي","جمشت","طاولة","مرايا","فازة","هدية"]).map(w=>`<button class="chip" onclick="$('#sInput').value='${w}';doSearch('${w}')">${w}</button>`).join("")}</div>`;return}
  const q=v.toLowerCase(),L=P.filter(p=>p.n.toLowerCase().includes(q)||SUBNAME[p.c].toLowerCase().includes(q)).slice(0,20);
  $("#sRes").innerHTML=L.length?L.map(p=>`<button class="ln" style="width:100%;text-align:right" onclick="openQV(${p.i})">${amb(p.img,"ph")}<div><h4>${p.n}</h4><small>${SUBNAME[p.c]}${p.sizes?"، "+sizeCount(p.sizes.length):""}</small></div><span class="price" style="font-size:14px">${p.sizes&&new Set(p.sizes.map(z=>z.p)).size>1?'<small style="margin-inline-end:4px">من</small>':''}${m(minP(p))}</span></button>`).join(""):`<div class="empty"><b>لا نتائج لـ «${esc(v)}»</b>جرّب: مبخرة، باب، جمشت.</div>`}

/* ===== الطبقات: فتح وإغلاق، قفل تمرير الصفحة، السحب للإغلاق ===== */
const LAYERS=".scrim,.sheet,.drawer,.searchov";
function syncLock(){document.documentElement.classList.toggle("lock",$$(".sheet.show,.drawer.show,.searchov.show").length>0)}
function show(sel,noScrim){$(sel).classList.add("show");if(!noScrim)$("#scrim").classList.add("show");syncLock()}
function closeAll(){$$(LAYERS).forEach(e=>{e.classList.remove("show");e.style.transform=""});syncLock()}
function initSheets(){
  $$(".sheet").forEach(sh=>{const g=sh.querySelector(".grab");if(!g)return;let y0=null,dy=0;
    g.addEventListener("touchstart",e=>{y0=e.touches[0].clientY;sh.style.transition="none"},{passive:true});
    g.addEventListener("touchmove",e=>{if(y0===null)return;dy=Math.max(0,e.touches[0].clientY-y0);sh.style.transform=`translateY(${dy}px)`},{passive:true});
    g.addEventListener("touchend",()=>{sh.style.transition="";if(dy>90)closeAll();else sh.style.transform="";y0=null;dy=0})});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")closeAll()});
}
let tt;function toast(msg){const t=$("#toast");t.innerHTML=msg;t.classList.add("show");clearTimeout(tt);tt=setTimeout(()=>t.classList.remove("show"),2000)}
function toastAct(msg,act,fn){toast(`${msg}<button id="tAct">${act}</button>`);$("#tAct").onclick=()=>{$("#toast").classList.remove("show");fn()}}

/* ===== الشرائط الأفقية: أسهم + شريط تقدّم + سحب بالماوس ===== */
function railOf(btn){const sec=btn.closest("section");return sec&&sec.querySelector(".hscroll")}
function railGap(el){return parseFloat(getComputedStyle(el).columnGap)||12}
function railStep(el,dir){const c=el.firstElementChild;const w=c?c.getBoundingClientRect().width+railGap(el):240;el.scrollBy({left:(isRTL()?-1:1)*dir*w*(innerWidth>760?2:1),behavior:"smooth"})}
function railSync(el){const max=el.scrollWidth-el.clientWidth,x=Math.abs(el.scrollLeft),sec=el.closest("section");
  const bar=el.nextElementSibling&&el.nextElementSibling.classList.contains("rprog")?el.nextElementSibling.firstElementChild:null;
  if(bar){const vis=el.clientWidth/el.scrollWidth;bar.style.width=Math.max(12,vis*100)+"%";bar.style.transform=`translateX(${(isRTL()?-1:1)*(max>0?x/max:0)*(100/Math.max(vis,.12)-100)}%)`}
  if(sec)sec.querySelectorAll("[data-dir]").forEach(b=>{const d=+b.dataset.dir;b.disabled=max<=2||(d<0?x<=2:x>=max-2)});
  if(sec)sec.classList.toggle("rail-none",max<=2);
  el.classList.toggle("fade-end",max>2&&x<max-2)}
function syncRails(){$$(".hscroll[data-rail]").forEach(railSync)}
/* السحب بالماوس (الكمبيوتر): يبدأ بعد 6 بكسل، ويستقر على أقرب بطاقة */
function dragRail(el){let down=0,sx=0,sl0=0,moved=0,st;
  el.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse"||e.button!==0)return;down=1;moved=0;sx=e.clientX;sl0=el.scrollLeft});
  addEventListener("pointermove",e=>{if(!down)return;const dx=e.clientX-sx;if(!moved&&Math.abs(dx)>6){moved=1;el.classList.add("dragging","settling")}if(moved){el.scrollLeft=sl0-dx;e.preventDefault()}});
  addEventListener("pointerup",()=>{if(!down)return;down=0;el.classList.remove("dragging");
    if(moved){const r=el.getBoundingClientRect(),pad=parseFloat(getComputedStyle(el).scrollPaddingInlineStart)||0,rtl=isRTL(),edge=rtl?r.right-pad:r.left+pad;
      let best=null;[...el.children].forEach(c=>{const cr=c.getBoundingClientRect(),d=(rtl?cr.right:cr.left)-edge;if(best===null||Math.abs(d)<Math.abs(best))best=d});
      if(best)el.scrollBy({left:best,behavior:"smooth"});clearTimeout(st);st=setTimeout(()=>el.classList.remove("settling"),450);
      /* إذا انتهى السحب خارج الشريط لا يصل "click"، فنصفّر الحالة حتى لا تُبتلع الضغطة التالية */
      setTimeout(()=>{moved=0},0)}else el.classList.remove("settling")});
  el.addEventListener("click",e=>{if(moved){e.preventDefault();e.stopPropagation();moved=0}},true);
  el.addEventListener("dragstart",e=>e.preventDefault())}
function initRails(){$$(".hscroll").forEach(el=>{if(el.dataset.rail)return;el.dataset.rail=1;
  if(!el.closest(".sheet,#v-prod")){const p=document.createElement("div");p.className="rprog";p.innerHTML="<i></i>";el.after(p)}
  dragRail(el);let raf;el.addEventListener("scroll",()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>railSync(el))},{passive:true});railSync(el)})}
document.addEventListener("click",e=>{const b=e.target.closest("[data-dir]");if(!b)return;const el=railOf(b);if(el)railStep(el,+b.dataset.dir)});
addEventListener("resize",syncRails);

/* ===== الظهور عند التمرير ===== */
const ioR=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");ioR.unobserve(e.target)}}),{rootMargin:"0px 0px -8% 0px"});
function observe(){$$("[data-r]:not(.in),.r-orn:not(.in)").forEach(el=>ioR.observe(el))}

/* ===== الهيدر والفوتر (مشتركة) ===== */
function renderChrome(){
  const other=EN?"ar":"en",lb=$("#langBtn");if(lb){lb.href=langURL(other);lb.textContent=EN?"ع":"EN";lb.lang=other;lb.setAttribute("aria-label",EN?"العربية":"English")}
  const mf=$("#menu .menu-foot");if(mf&&!$("#langM"))mf.insertAdjacentHTML("beforeend",`<a id="langM" href="${langURL(other)}" lang="${other}" style="font-weight:600">${EN?"العربية":"English"}</a>`);
  $("#footCats").innerHTML=TREE.map(t=>`<li><a href="${URLS.cat(t.k)}">${t.n}</a></li>`).join("");
  $("#dnav").innerHTML=TREE.map(t=>`<button onclick="openCat('${t.k}')">${t.n}</button>`).join("")+`<button onclick="openCat('sale')">عروض سناب</button><button class="dnav__bulk" onclick="openBulk()">طلبات الجملة</button>`;
}
addEventListener("scroll",()=>$("#hdr").classList.toggle("scrolled",scrollY>4),{passive:true});
/* واتساب العائم يختفي أثناء التمرير ويرجع عند التوقف (الجوال) */
let waT;addEventListener("scroll",()=>{if(innerWidth>=1080)return;const w=$(".wa-float");if(!w)return;w.classList.add("hide");clearTimeout(waT);waT=setTimeout(()=>w.classList.remove("hide"),650)},{passive:true});
/* رجوع المتصفح من صفحة أخرى: السلة قد تغيّرت هناك */
addEventListener("pageshow",e=>{if(e.persisted){loadCart();renderCart();closeAll()}});
addEventListener("storage",e=>{if(e.key===CART_KEY){loadCart();renderCart()}});

/* ===== التشغيل: كل صفحة تمرّر دالة بنائها ===== */
function boot(pageInit){
  i18nStart();renderChrome();loadCart();initSheets();
  pageInit&&pageInit();
  initRails();renderCart();observe();
  const pre=$("#pre");if(pre&&!pre.classList.contains("done")){addEventListener("load",()=>setTimeout(()=>pre.classList.add("done"),900));setTimeout(()=>pre.classList.add("done"),2600)}
}
