/* ===== صفحة القسم (في سلة: pages/product/index + salla-products-list + salla-filters) =====
   الرابط: category.html?c=mabakhir  |  ?c=art&sub=D  |  ?c=sale (عروض سناب)  |  ?c=tier:gift (فئة سعرية) */
const qs=new URLSearchParams(location.search);
const validCat=k=>k==="sale"||(k&&k.startsWith("tier:")&&TIERS.some(t=>t.k===k.slice(5)))||TREE.some(t=>t.k===k);
let catK=validCat(qs.get("c"))?qs.get("c"):"mabakhir";
let F={sub:null,mat:"all",price:"all",sort:"def"},view=2;
{const t=TREE.find(x=>x.k===catK),s=qs.get("sub");if(t&&s&&t.subs.some(x=>x[0]===s))F.sub=s}

function catInfo(){
  const tr=catK.startsWith("tier:")&&TIERS.find(x=>x.k===catK.slice(5));
  return catK==="sale"?{k:"sale",n:"عروض سناب",c:P.filter(p=>p.was).length,subs:[]}:tr?{k:catK,n:`${tr.n}: ${tr.label}`,c:P.filter(p=>inTier(p,tr.k)).length,subs:[]}:TREE.find(x=>x.k===catK);
}
function catList(){let L=P.filter(p=>(catK==="sale"?p.was:catK.startsWith("tier:")?inTier(p,catK.slice(5)):p.top===catK)&&(!F.sub||p.c===F.sub)&&(F.mat==="all"||(F.mat==="stone")===p.stone));
  if(F.price!=="all")L=L.filter(p=>inTier(p,F.price));
  if(F.sort==="asc")L=[...L].sort((a,b)=>minP(a)-minP(b));if(F.sort==="desc")L=[...L].sort((a,b)=>minP(b)-minP(a));return L}
function renderCat(){
  const t=catInfo(),title=F.sub&&t.subs.length>1?SUBNAME[F.sub]:t.n;
  $("#catCrumb").textContent=t.n;$("#catTitle").textContent=title;document.title=`${title} | روائع النحت`;
  /* الرابط يتبع القسم الفرعي المختار، فيمكن مشاركته أو الرجوع له */
  history.replaceState(null,"",URLS.cat(catK,F.sub));
  $("#subcats").innerHTML=t.subs.length>1?[`<button class="subc ${!F.sub?"on":""}" onclick="F.sub=null;renderCat()"><span class="r" style="font-weight:600;font-size:12px">الكل</span>الكل</button>`].concat(t.subs.map(s=>{const p=P.find(x=>x.c===s[0]);return `<button class="subc ${F.sub===s[0]?"on":""}" onclick="F.sub='${s[0]}';renderCat()"><span class="r">${p?`<img src="${p.img}" alt="" onerror="${HIDE}">`:""}</span>${s[1]}</button>`})).join(""):"";
  $("#subcats").classList.toggle("hidden",t.subs.length<2);
  const L=catList(),sub=F.sub&&t.subs.find(s=>s[0]===F.sub),total=sub?sub[2]:t.c;
  $("#catCount").textContent=(catK==="sale"||catK.startsWith("tier:"))?`${L.length} قطعة`:`${total} قطعة في المتجر، يُعرض منها ${L.length}`;
  $("#catGrid").className="grid"+(view===1?" one":"");
  $("#catGrid").innerHTML=L.length?L.map(pcard).join(""):`<div class="empty"><b>لا توجد قطع بهذه التصفية</b>جرّب سعرًا أو مادة أخرى.</div>`;
  const act=[];if(F.mat!=="all")act.push(["mat",F.mat==="stone"?"حجر وكريستال":"خشب"]);if(F.price!=="all")act.push(["price",PRICES.find(x=>x[0]===F.price)[1]]);if(F.sort!=="def")act.push(["sort",F.sort==="asc"?"الأقل سعرًا":"الأعلى سعرًا"]);
  $("#activeF").innerHTML=act.map(a=>`<button class="af" onclick="F.${a[0]}='${a[0]==="sort"?"def":"all"}';renderCat()">${a[1]} ✕</button>`).join("");
  $("#fN").textContent=act.length;$("#fN").classList.toggle("hidden",!act.length);renderFilterBody();observe();
  const sc=$("#subcats");if(sc.dataset.rail)railSync(sc);
}
function setView(v,b){view=v;$$(".viewtog button").forEach(x=>x.classList.toggle("on",x===b));renderCat()}
function renderFilterBody(){const chips=(key,opts)=>`<div class="chipset">${opts.map(o=>`<button class="chip ${F[key]===o[0]?"on":""}" onclick="F.${key}='${o[0]}';renderCat()">${o[1]}</button>`).join("")}</div>`;
  $("#fBody").innerHTML=`<div class="fgroup"><div class="lbl">الترتيب</div>${chips("sort",[["def","المقترح"],["asc","السعر: الأقل أولًا"],["desc","السعر: الأعلى أولًا"]])}</div><div class="fgroup"><div class="lbl">المادة</div>${chips("mat",[["all","الكل"],["wood","خشب"],["stone","حجر وكريستال"]])}</div><div class="fgroup"><div class="lbl">السعر (ر.س)</div>${chips("price",PRICES)}</div>`;
  $("#fApply").textContent=`اعرض ${catList().length} قطعة`}
function openFilter(){closeAll();renderFilterBody();show("#fSheet")}
function resetF(){F={sub:F.sub,mat:"all",price:"all",sort:"def"};renderCat()}

boot(renderCat);
