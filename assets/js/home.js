/* ===== الرئيسية (في سلة: pages/index + Home Components) ===== */
function renderHome(){
  $("#ctls").innerHTML=CATS.map(c=>`<button class="ctl" data-r onclick="openCat('${c.k}'${c.sub?`,'${c.sub}'`:""})"><span class="ctl__stage">${ROSETTE}<img class="${c.fromProduct?"mx":""}" src="${c.img}" alt="${c.n}" loading="lazy" onerror="${HIDE}"></span><b>${c.n}</b><small>${c.c} قطعة</small></button>`).join("");
  const pick=us=>us.map(u=>P.find(p=>p.u===u)).filter(Boolean).map(pcard).join("");
  $("#railBest").innerHTML=pick(["AzEXQnn","YgqrEyQ","QdpYKjW","ABpVZDB","RAnDlXX","xAxxOvj","PDxpvPg","rRXNypR"])+moreCard("openCat('mabakhir')");
  const off=P.filter(p=>p.was).sort((a,b)=>(b.was-b.p)/b.was-(a.was-a.p)/a.was);
  $("#railOffers").innerHTML=off.map(pcard).join("")+moreCard("openCat('sale')","كل عروض سناب");
  if(off.length)$("#maxOff").innerHTML=`<span dir="ltr">${Math.round((1-off[0].p/off[0].was)*100)}%</span><small>خصم يصل إلى</small>`;
  buildRings($("#rings"));
  $("#budgetPics").innerHTML=["YgqrEyQ","AzEXQnn","QdpYKjW"].map(u=>P.find(p=>p.u===u)).filter(Boolean).map((p,i)=>amb(p.img,"budget__ph",`;--n:${i}`)).join("");
  $("#artistWorks").innerHTML=P.filter(p=>p.artist).map(pcard).join("");
  $("#railNajdi").innerHTML=P.filter(p=>p.c==="D"||p.c==="L"||p.c==="M").slice(0,10).map(pcard).join("")+moreCard("openCat('art','D')");
  $("#railStone").innerHTML=P.filter(p=>p.stone).slice(0,10).map(pcard).join("")+moreCard("openCat('art','C')");
  $("#frames").innerHTML=P.filter(p=>p.c==="E").map(pcard).join("")+moreCard("openCat('art','E')");
  /* الهيرو: النقشة خلف القطعة */
  const r=$("#stageRos");if(r&&!r.innerHTML)r.innerHTML=ROSETTE;
}

/* ===== مختارات على قدّ ميزانيتك: نافذة اختيارات بدون مغادرة الرئيسية ===== */
let tierK="gift";
function tierPicks(k){const L=P.filter(p=>inTier(p,k)&&!p.out),by={};L.forEach(p=>(by[p.top]=by[p.top]||[]).push(p));
  const g=Object.values(by),out=[];for(let i=0;out.length<8&&g.some(x=>x[i]);i++)g.forEach(x=>{if(x[i]&&out.length<8)out.push(x[i])});return{list:out,total:L.length}}
function openTier(k){tierK=k;closeAll();renderTier();show("#tierSheet");$("#tierSheet .sh-b").scrollTop=0}
function renderTier(){const t=TIERS.find(x=>x.k===tierK),r=tierPicks(tierK);
  $("#tierTabs").innerHTML=TIERS.map(x=>`<button role="tab" aria-selected="${x.k===tierK}" class="${x.k===tierK?"on":""}" onclick="tierK='${x.k}';renderTier()">${x.label}</button>`).join("");
  $("#tierHead").innerHTML=`<b>${t.n}</b><small>${t.d}</small>`;
  $("#tierGrid").innerHTML=r.list.map(pcard).join("");$$("#tierGrid [data-r]").forEach(e=>e.classList.add("in"));$("#tierSheet .sh-b").scrollTop=0;
  $("#tierAll").textContent=`عرض كل القطع (${r.total})`;$("#tierAll").onclick=()=>openCat("tier:"+tierK)}

/* ===== من الجذع إلى التحفة: حلقات الشجرة + تقدّم الخطوات ===== */
function buildRings(el){if(!el)return;let seed=11;const rnd=()=>{seed|=0;seed=(seed+0x6d2b79f5)|0;let t=Math.imul(seed^(seed>>>15),1|seed);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
  const N=14,cx=196,cy=196;let out="";
  for(let i=1;i<=N;i++){const base=8+i*12.6,a1=rnd()*6.28,a2=rnd()*6.28,ox=i*.9,oy=i*.45;let d="";
    for(let k=0;k<=96;k++){const a=k/96*Math.PI*2,r=base*(1+.045*Math.sin(3*a+a1)+.03*Math.sin(5*a+a2)+.015*Math.sin(11*a+i));d+=`${k?"L":"M"}${(cx+ox+r*Math.cos(a)).toFixed(1)} ${(cy+oy+r*Math.sin(a)*.94).toFixed(1)}`}
    out+=`<path class="ring${i%5===0?" gold":""}" pathLength="1" style="--i:${i}" d="${d}Z"/>`}
  out+='<path class="crack" d="M214 190L246 180L281 176L318 160L352 152L398 136"/><path class="crack" d="M190 214L176 248L170 286L152 330"/>';
  out+=`<circle class="pith" cx="${cx}" cy="${cy}" r="3.5"/>`;
  el.innerHTML=`<svg viewBox="-12 -12 436 424" role="presentation">${out}</svg>`;
  new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){el.classList.add("in");o.disconnect()}}),{threshold:.25}).observe(el);
}
let storyTick=false;
function syncStory(){storyTick=false;const box=$("#storySteps");if(!box)return;
  const r=box.getBoundingClientRect(),vh=innerHeight,p=Math.min(1,Math.max(0,(vh*.75-r.top)/(r.height)));
  $("#storyFill").style.transform=`scaleY(${p})`;
  box.querySelectorAll(".sstep").forEach((st,k,all)=>st.classList.toggle("on",p>=k/all.length-.02));}
addEventListener("scroll",()=>{if(!storyTick){storyTick=true;requestAnimationFrame(syncStory)}},{passive:true});

/* ===== تبديل آراء العملاء في مقدمة "الأكثر طلبًا" ===== */
setInterval(()=>{if(document.hidden)return;const q=$$("#bestQuotes figure");if(!q.length||matchMedia("(prefers-reduced-motion:reduce)").matches)return;const i=q.findIndex(f=>f.classList.contains("on"));q[i].classList.remove("on");q[(i+1)%q.length].classList.add("on")},4500);

boot(()=>{renderHome();syncStory()});
