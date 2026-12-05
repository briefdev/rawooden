/* ===== اللغة: العربية (الافتراضية) والإنجليزية =====
   التبديل من زر EN في الهيدر (أو ?lang=en في الرابط)، ويُحفظ للصفحات التالية.
   في سلة: النصوص من ملفات الترجمة في الثيم (locales/ar.json و en.json)، وأسماء المنتجات والأقسام من المتجر نفسه.
   هذا الملف يُحمَّل في <head> حتى ينقلب الاتجاه قبل رسم الصفحة. */
const LANG=(()=>{let q=null;try{q=new URLSearchParams(location.search).get("lang")}catch(e){}
  if(q==="en"||q==="ar"){try{localStorage.setItem("rw_lang",q)}catch(e){}return q}
  try{return localStorage.getItem("rw_lang")==="en"?"en":"ar"}catch(e){return "ar"}})();
const EN=LANG==="en";
if(EN){document.documentElement.lang="en";document.documentElement.dir="ltr"}
const isRTL=()=>document.documentElement.dir!=="ltr";
function langURL(l){const u=new URL(location.href);u.searchParams.set("lang",l);return u.pathname.split("/").pop()+u.search+u.hash}

/* ===== أسماء المنتجات بالإنجليزية (في سلة: من بيانات المتجر بالإنجليزية) ===== */
const EN_NAMES={xAwqWQY:"“2030” Twisted Incense Burner",wWrEXjg:"“Whisper of Joy” Wave Sculpture",DGeNYmY:"“Dancing Flame” Sculpture",vAmgjzp:"Modern Latte Art Wall Panel",Zqbnerp:"Luxury Coffee Corner Wall Panel",RvrdPxP:"Classic Coffee Corner Wall Panel",pAmdZxE:"Cappuccino & Grinder Wall Panel",
xvblPvY:"Deep Hand-carved Solid Trunk Serving Bowl",xvblRBK:"Oval Wooden Serving Plate with Natural Curves",lvXljnr:"Free-form Carved Tree Trunk Serving Plate",azOllVR:"“Arched Heritage Door” Natural Wood Carving",rRylled:"“Diamond Heritage Door” Natural Wood Carving",NARZZDy:"“Branching Heritage Door” Natural Wood Carving",ngjppQz:"“Heritage Door” Natural Wood Carving",
EXwRVnv:"“Mountain Peaks” Heritage Incense Burner",vAamWQP:"“Shahada” Heritage Incense Burner",oZBoKbp:"Heritage Fort Incense Burner",WzqKKOA:"Artistic Wooden Incense Burner with Metal Tray",pArmXbB:"Hand-carved “Masha’Allah” Calligraphy Incense Burner",
EXoeoBB:"Sparkling Amethyst Crystals, Horizontal Piece",yKqxqnR:"Purple Amethyst on Wooden Base",NAPWPqY:"“Royal Horizon” Amethyst Geode",azVAVVb:"“Violet Jewel” Amethyst Cluster",KRomovq:"“Violet Pyramid” Amethyst Cluster",yKqxqeO:"“Purple Touch” Amethyst Cluster",
rRXNypR:"“Guest’s Welcome” Dallah Wall Carving",rRXNyDZ:"“Espresso Corner” Wall Carving",pAdKGWq:"“Fortress” Castle Relief in Aged Wood",azdAGlg:"“Roots Vase” Organic Carved Vase",ABwZpYO:"Carved Tree Trunk Wooden Vase",ABpVZDB:"“Heritage Cave” Solid Wood Incense Burner",PDxpvPg:"“Old Village” Relief on Root Wood Burner",QzxpKVv:"“Royal Obelisk” Engraved Incense Burner",
GqAwNOa:"Najdi Heritage Gift",NAQbNnY:"Najdi Heritage Gift",VDRQlGe:"Najdi Heritage Gift",wAyGmZe:"Najdi Wood Carving",zoDbmyE:"Najdi Wooden Incense Burner",GqzeWKn:"Najdi Wooden Incense Burner",qGeBmWD:"Najdi Wooden Incense Burner",QzbYBlW:"Najdi Wood Carving",
bwXrdpN:"Natural Wood Sculpture",vAyjRla:"Natural Wood Sculpture",PDrvZjz:"Natural Wood Sculpture",YgqrEyQ:"“Calligraphy Treasures” Vase",QdnXOWw:"“Crown of Letters” Vase",dPwgxBe:"Natural Wood Table",ydmVPZa:"Low Wooden Floor Table",xARRWrQ:"Coffee Tree",NKGGDNg:"Coffee Tree",
BrdmzZq:"Round Wooden Mirror",KjWrlZd:"Tall Wooden Mirror",BrdmKaD:"Tall Wooden Mirror",gZxnDBZ:"Round Natural Wood Table, Single or Set",NKEWRwa:"Round Natural Wood Floor Table",nEvADoE:"Natural Wood Floor Table",QdpYKjW:"Natural Wood Table",
xAxxOvj:"“Nature’s Pride” Wood Piece",DGllVEw:"“Resilient Trees” Wood Piece",aepppDQ:"“Night Whisper” Wood Piece",aevgeOW:"Decorative Agate Candle Holder",mQjKQbK:"Round Agate Candle Holder",xAgyGAG:"Square Agate Candle Holder",zvGaePr:"Medium Crystal Stone Décor",gZlrzPp:"Square Natural Wood Table",
dPDBZgX:"“Pine Breeze” Sculpture",onXQEyp:"“Starfish” Sculpture",lGzbOmD:"“Ocean Melody” Sculpture",ZYdRGNy:"“Dream Swirl” Sculpture",RAnDlXX:"“Roots Symphony” Sculpture",lGzbOwa:"“Dream Fish” Sculpture",dPDBZvA:"“Forest Tear” Sculpture",
wAdBZVB:"Najdi Wood Carving by Artist Basma Al-Muqbil",bwXAbQz:"Najdi Piece by Artist Basma Al-Muqbil",AzEXQnn:"“Saudi Arabia” Twisted Incense Burner"};
const EN_CAT={"المباخر":"Incense Burners","الفن والمنحوتات":"Art & Sculptures","الديكور والإكسسوارات":"Décor & Accessories","الأثاث":"Furniture","الهدايا":"Gifts",
  "كل المباخر":"All Incense Burners","المنحوتات":"Sculptures","الحجريات":"Stones & Crystals","الأبواب النجدية":"Najdi Doors","المنحوتات الطبيعية":"Natural Sculptures","تراثنا":"Our Heritage",
  "جداريات":"Wall Art","فازات":"Vases","صحون":"Plates","تحف":"Curios","طاولات":"Tables","مرايا":"Mirrors",
  "مباخر":"Incense Burners","منحوتات خشبية":"Wood Sculptures","الأشجار":"Trees","المداخل":"Entryways","صحون خشبية":"Wooden Plates","تحف متنوعة":"Assorted Curios"};
const EN_SIZE={"الأصغر":"Smaller","الصغير":"Small","الوسط":"Medium","الكبير":"Large","الأكبر":"Larger","طقم طاولات":"Table set","المجموعة الكاملة":"Full set"};
const EN_TIER={daily:["Everyday","Small burners, plates and desk pieces","Under 150 SAR"],gift:["A Gift to Treasure","Pieces gifted on occasions that last","150 to 400 SAR"],majlis:["A Majlis Piece","Sculptures and Najdi doors that lead the room","400 to 800 SAR"],rare:["Rare Collectibles","Large pieces and fine stones, one of a kind","Over 800 SAR"]};
/* تُستدعى من data.js بعد بناء البيانات (بعد ترتيب المقاسات، لأن الترتيب يعتمد على أسمائها العربية) */
function i18nData(){
  P.forEach(p=>p.sizes&&p.sizes.forEach(z=>{z.k=z.short}));   /* مفتاح ثابت للمقاس في السلة، مستقل عن اللغة */
  if(!EN)return;
  P.forEach(p=>{if(EN_NAMES[p.u])p.n=EN_NAMES[p.u];if(p.sizes)p.sizes.forEach(z=>{const s=EN_SIZE[z.short]||z.short;z.short=s;z.l=z.set?s:s+" size"})});
  K.about="Hand-carved from fine teak in an hourglass form, with floral and geometric motifs from Saudi heritage and a gold bowl for burning incense.";
  TREE.forEach(t=>{t.n=EN_CAT[t.n]||t.n;t.subs.forEach(s=>s[1]=EN_CAT[s[1]]||s[1])});
  Object.keys(SUBNAME).forEach(k=>SUBNAME[k]=EN_CAT[SUBNAME[k]]||SUBNAME[k]);
  CATS.forEach(c=>c.n=EN_CAT[c.n]||c.n);
  TIERS.forEach(t=>{const e=EN_TIER[t.k];if(e){t.n=e[0];t.d=e[1];t.label=e[2]}});
  PRICES.length=0;PRICES.push(["all","All prices"],...TIERS.map(t=>[t.k,t.label]));
}

/* ===== نصوص الواجهة ===== */
const T_EN={
"روائع النحت":"Rawooden","روائع النحت | معرض القطع المنحوتة يدويًا":"Rawooden | Hand-carved Gallery","| روائع النحت":"| Rawooden",
"اشترِ الآن وقسّط على":"Buy now and split into","4 دفعات بدون فوائد":"4 interest-free payments","مع تابي وتمارا":"with Tabby and Tamara",
"القائمة":"Menu","البحث":"Search","الأقسام":"Categories","حسابي":"My account","المفضلة":"Wishlist","السلة":"Cart","إغلاق":"Close","التنقل":"Navigation","الرئيسية":"Home",
"عروض سناب":"Snap Deals","طلبات الجملة":"Wholesale","طلبات الجملة والطلبات الخاصة":"Wholesale & Custom Orders",
/* الرئيسية */
"معرض روائع النحت":"The Rawooden Gallery","قطع تُنحت مرة واحدة،":"Pieces carved once,","لبيت يشبهك":"for a home like yours",
"من مصنعنا إلى بيتك: مباخر ومنحوتات وأبواب نجدية، كلها بنحت يدوي.":"From our workshop to your home: incense burners, sculptures and Najdi doors, all carved by hand.",
"تسوّق حسب القسم":"Shop by Category","كل أقسام المعرض في مكان واحد.":"Every gallery category in one place.","كل الأقسام":"All categories","السابق":"Previous","التالي":"Next",
"اختيار عملائنا":"Our customers’ pick","الأكثر طلبًا":"Most Wanted","القطع اللي يرجع لها عملاؤنا ويوصون فيها.":"The pieces our customers come back to and recommend.","تقييم المتجر":"store rating",
"«شيء فوق الخيال، حبيتها مرة. أحلى متجر.»":"“Beyond imagination, I loved it. The best store.”","«تجربة رائعة وبكررها، وصلتني الطاولة بتفاصيل جميلة.»":"“A great experience I’ll repeat. The table arrived with beautiful detail.”","«لقيت المتجر بالصدفة، رائع وعجبتني المنتجات.»":"“Found the store by chance. Wonderful, and I loved the products.”",
"شيء فوق الخيال، حبيتها مرة. أحلى متجر.":"Beyond imagination, I loved it. The best store.","تجربة رائعة وبكررها، وصلتني الطاولة بتفاصيل جميلة.":"A great experience I’ll repeat. The table arrived with beautiful detail.","لقيت المتجر بالصدفة، رائع وعجبتني المنتجات.":"Found the store by chance. Wonderful, and I loved the products.",
"فاطمه المالكي":"Fatimah Al-Malki","عائشه":"Aisha","عمر عبدالعزيز":"Omar Abdulaziz","فاطمه المالكي، أضم":"Fatimah Al-Malki, Adham","عائشه، الدمام":"Aisha, Dammam","عمر عبدالعزيز، جدة":"Omar Abdulaziz, Jeddah",
"فاطمه المالكي · عميلة موثّقة":"Fatimah Al-Malki · Verified buyer","عائشه · عميلة موثّقة":"Aisha · Verified buyer",
"لفترة محدودة · خصومات حصرية":"Limited time · Exclusive discounts","كل عروض سناب":"All Snap Deals","خصم يصل إلى":"off, up to",
"جدار المنحوتات الطبيعية":"The Natural Sculpture Wall","قطعة واحدة من كل شكل. ما تراه هو ما يصلك.":"One piece of each shape. What you see is what you get.","عرض الكل":"View all",
"بتوقيع فنانة":"Signed by the artist","أعمال الفنانة بسمة المقبل":"Works by Artist Basma Al-Muqbil","قطع نجدية منحوتة يدويًا، تحمل توقيع الفنانة. كل قطعة نسخة واحدة.":"Hand-carved Najdi pieces bearing the artist’s signature. Each one is unique.",
"مختارات المعرض":"Gallery picks","مختارات على قدّ ميزانيتك":"Picks for Your Budget","اختر ميزانيتك ونرشّح لك أجمل القطع فيها، من أقل من 150 ر.س إلى المقتنيات النادرة.":"Choose your budget and we’ll suggest the finest pieces in it, from under 150 SAR to rare collectibles.","اختر ميزانيتك":"Choose your budget",
"الأبواب النجدية والتراث":"Najdi Doors & Heritage","نقوش من ذاكرة المكان.":"Carvings from the memory of the place.","الحجريات والكريستال":"Stones & Crystals","جمشت وعقيق على قواعد خشبية.":"Amethyst and agate on wooden bases.",
"كيف تُصنع القطعة":"How a piece is made","من الجذع إلى التحفة":"From Trunk to Treasure","الجذع":"The Trunk","الإزميل":"The Chisel","الصقل":"The Polish","بيتك":"Your Home",
"نختار جذوعًا وجذورًا من الخشب الطبيعي، ونترك شكلها الأصلي يقرر شكل القطعة.":"We choose natural wood trunks and roots, and let their original form decide the shape of the piece.",
"تُنحت كل قطعة يدويًا في مصنعنا في إندونيسيا: الأبواب، والنقوش، والخط العربي، تفصيلًا بعد تفصيل.":"Every piece is hand-carved in our workshop in Indonesia: the doors, the patterns, the Arabic calligraphy, detail by detail.",
"نصقل الخشب حتى تظهر عروقه وحلقاته، فتبقى كل قطعة شاهدة على عمر الشجرة التي جاءت منها.":"We polish the wood until its grain and rings show, so each piece bears witness to the age of its tree.",
"تصلك القطعة في السعودية جاهزة تأخذ مكانها: في المجلس، أو المدخل، أو على مكتبك.":"Your piece arrives in Saudi Arabia ready to take its place: in the majlis, the entryway or on your desk.",
"للشركات والمناسبات والمشاريع":"For companies, occasions and projects","كمية هدايا لشركتك، مقاس خاص لمجلسك، أو قطعة تُنحت لمشروعك. اكتب طلبك ونرد عليك بعرض سعر.":"Gifts in quantity for your company, a custom size for your majlis, or a piece carved for your project. Tell us what you need and we’ll reply with a quote.","اطلب عرض سعر":"Request a quote",
"من بيوت عملائنا":"From Our Customers’ Homes",
/* الميزات والفوتر */
"من مصنعنا مباشرة":"Straight from our workshop","نحت يدوي في إندونيسيا":"Hand-carved in Indonesia","ادفع براحتك":"Pay your way","مدى وApple Pay وتابي وتمارا":"mada, Apple Pay, Tabby and Tamara","شحن لكل المملكة":"Shipping across the Kingdom","تغليف يحمي القطعة":"Protective packaging","اسألنا قبل الطلب":"Ask us before you order","واتساب 0555131045":"WhatsApp 0555131045",
"قطع خشبية وحجرية طبيعية منحوتة يدويًا، تُصنع في مصنعنا في إندونيسيا.":"Natural wood and stone pieces, hand-carved in our workshop in Indonesia.","المتجر":"Store","تعرّف علينا":"About us","المدونة":"Blog","الاستبدال والاسترجاع":"Exchanges & Returns","الخصوصية":"Privacy","تابعنا":"Follow us","إنستقرام":"Instagram","تيك توك":"TikTok","سناب شات":"Snapchat","واتساب":"WhatsApp",
"السجل التجاري:":"CR No.:","موثّق في منصة الأعمال":"Verified on the Saudi Business Center","جميع الحقوق محفوظة لروائع النحت 2026.":"© 2026 Rawooden. All rights reserved.","طرق الدفع":"Payment methods","مدى":"mada","بطاقة ائتمانية":"Credit card","تابي":"Tabby","تمارا":"Tamara",
"تواصل معنا":"Chat with us","تواصل معنا عبر واتساب":"Chat with us on WhatsApp",
/* البطاقة والطلب السريع */
"أضف للسلة":"Add to cart","اختر المقاس":"Choose size","أضف للمفضلة":"Add to wishlist","نفدت الكمية":"Sold out","أعلمني عند التوفر":"Notify me when available","قطعة فريدة":"One of a kind","من":"From","ر.س":"SAR","مقاسان":"2 sizes","مقاسات":"sizes",
"طلب سريع":"Quick order","طلب سريع:":"Quick order:","التفاصيل الكاملة والصور":"Full details & photos","زيادة":"Increase","إنقاص":"Decrease","✓ أُضيفت للسلة":"✓ Added to cart",
"قطعة فريدة.":"One of a kind.","الصورة هي القطعة نفسها التي تصلك.":"The photo is the exact piece you’ll receive.","قطعة واحدة متوفرة. الصورة هي القطعة نفسها التي تصلك.":"One piece available. The photo is the exact piece you’ll receive.",
"سعر المقاس المختار":"Selected size price","السعر نفسه لكل المقاسات":"Same price for all sizes","أوفر مقاس":"Best value","نفد":"Sold out","طقم":"Set",
"أسعار المقاسات توضيحية في هذا النموذج، وتُربط بأسعار المتجر الفعلية لاحقًا.":"Size prices are illustrative in this prototype and will be linked to the store’s actual prices.",
/* الطلبات الخاصة، الدخول، أعلمني */
"اكتب طلبك ونرد عليك بعرض سعر خلال يوم عمل.":"Tell us what you need and we’ll send a quote within one business day.","نوع الطلب":"Request type","جملة":"Wholesale","طلب خاص":"Custom order","هدايا شركات":"Corporate gifts","الاسم":"Name","رقم الجوال":"Mobile number","تفاصيل الطلب":"Request details",
"مثلًا: 30 مبخرة هدايا لمناسبة الشركة، أو باب نجدي بمقاس 120×220 سم":"e.g. 30 incense burners as company gifts, or a Najdi door at 120×220 cm","إرسال الطلب":"Send request","أرسل لنا عبر واتساب":"Send via WhatsApp","وصلنا طلبك":"Request received","بنتواصل معك على رقمك خلال يوم عمل بعرض السعر.":"We’ll contact you within one business day with a quote.","تمام":"Done",
"اكتب اسمك.":"Enter your name.","اكتب رقم جوال صحيح، مثل 0551234567.":"Enter a valid mobile number, e.g. 0551234567.","رقم الجوال غير صحيح، صحّحه أو اتركه فارغًا.":"The mobile number is invalid. Fix it or leave it empty.","اكتب تفاصيل طلبك.":"Enter your request details.",
"نرسل لك رسالة أول ما تتوفر:":"We’ll message you as soon as it’s back:","أعلمني":"Notify me","بنرسل لك أول ما تتوفر القطعة":"We’ll let you know when it’s back",
"تسجيل الدخول":"Sign in","ادخل برقم جوالك، ويصلك رمز تحقق. تتابع طلباتك ومفضلتك من حسابك.":"Sign in with your mobile number and get a verification code. Track your orders and wishlist from your account.","أرسل رمز التحقق":"Send verification code","في سلة: يصلك رمز تحقق على جوالك":"In Salla: a code is sent to your mobile",
/* القائمة والبحث والسلة */
"كل":"All","ابحث عن مبخرة، باب نجدي، جمشت":"Search incense burners, Najdi doors, amethyst","إلغاء":"Cancel","الأكثر بحثًا":"Popular searches","مبخرة":"incense","باب نجدي":"Najdi door","جمشت":"amethyst","طاولة":"table","مرايا":"mirror","فازة":"vase","هدية":"gift","جرّب: مبخرة، باب، جمشت.":"Try: incense, door, amethyst.",
"سلتك":"Your cart","كود الخصم":"Discount code","تطبيق":"Apply","المجموع":"Total","الأسعار شاملة الضريبة، والشحن يُحسب عند إتمام الطلب.":"Prices include VAT. Shipping is calculated at checkout.","إتمام الطلب":"Checkout","عرض السلة كاملة":"View full cart","إزالة":"Remove","عرض السلة":"View cart",
"سلتك فارغة":"Your cart is empty","ابدأ من المباخر، فهي الأكثر طلبًا.":"Start with incense burners, our most wanted.","تسوّق المباخر":"Shop incense burners","يُطبَّق كود الخصم عند إتمام الطلب":"The discount code is applied at checkout","مبروك!":"Congrats!","طلبك يشمل الشحن المجاني":"your order ships free",
"باقي":"Add","وتحصل على شحن مجاني":"more for free shipping","تم نسخ رابط القطعة":"Link copied","تعذّر النسخ، انسخ الرابط من شريط العنوان":"Couldn’t copy. Copy the link from the address bar.","أُضيفت للمفضلة":"Added to wishlist",
/* القسم */
"تصفية وترتيب":"Filter & sort","مسح الكل":"Clear all","شبكة":"Grid","قائمة":"List","الكل":"All","الترتيب":"Sort","المقترح":"Recommended","السعر: الأقل أولًا":"Price: low to high","السعر: الأعلى أولًا":"Price: high to low","المادة":"Material","خشب":"Wood","حجر وكريستال":"Stone & crystal","السعر (ر.س)":"Price (SAR)",
"الأقل سعرًا":"Lowest price","الأعلى سعرًا":"Highest price","لا توجد قطع بهذه التصفية":"No pieces match these filters","جرّب سعرًا أو مادة أخرى.":"Try another price or material.",
/* المنتج */
"مشاركة":"Share","تقييم المتجر 5.0":"Store rating 5.0","قسّطها":"Split it","على 4 دفعات":"into 4 payments","4 دفعات":"4 payments","شامل الضريبة":"VAT included","أضف إلى السلة":"Add to cart","اشترِ الآن":"Buy now",
"شحن لكل مدن المملكة، بتغليف يحمي القطعة":"Shipping to every city in the Kingdom, with protective packaging","محتار في المقاس؟ اسألنا عبر واتساب":"Not sure about the size? Ask us on WhatsApp","تحتاج كمية أو مقاسًا خاصًا؟ اطلب عرض سعر":"Need a quantity or custom size? Request a quote",
"عن القطعة":"About the piece","المواصفات":"Specifications","العناية بالقطعة":"Care","التقييمات":"Reviews","امسحها بقطعة قماش جافة، وأبعدها عن الماء والشمس المباشرة لفترات طويلة. يُدهن الخشب بزيت مخصص كل بضعة أشهر ليحافظ على لونه.":"Wipe with a dry cloth and keep away from water and long periods of direct sun. Treat the wood with a suitable oil every few months to keep its color.",
"تقييمات المتجر. في سلة تظهر هنا تقييمات القطعة نفسها (":"Store reviews. In Salla, this shows the piece’s own reviews (","حسب":"Per the","سياسة الاستبدال والاسترجاع":"exchange & return policy","في المتجر.":"of the store.","قد يعجبك أيضًا":"You May Also Like","تقييمات العملاء":"Customer Reviews",
"المقاسات المتوفرة":"Available sizes","الصنع":"Made","نحت يدوي في مصنعنا":"Hand-carved in our workshop","خشب التيك الطبيعي":"Natural teak wood","حجر طبيعي":"Natural stone","خشب طبيعي":"Natural wood","صورة":"Photo",
/* السلة والدفع */
"سلة المشتريات":"Shopping cart","ملخص الطلب":"Order summary","المجموع الفرعي":"Subtotal","الشحن":"Shipping","يُحسب في الخطوة التالية":"Calculated at the next step","الإجمالي":"Total","الأسعار شاملة الضريبة.":"Prices include VAT.","مجاني":"Free",
"دفع آمن عبر سلة":"Secure payment via Salla","عندك سؤال قبل الطلب؟ كلمنا واتساب":"A question before you order? WhatsApp us","متابعة التسوق":"Continue shopping","قطع يكمّل بعضها بعض.":"Pieces that complete each other.","الإجمالي شامل الضريبة":"Total incl. VAT","الإجمالي شامل الضريبة والشحن":"Total incl. VAT & shipping",
"البيانات والعنوان":"Details & address","الدفع":"Payment","مراحل الطلب":"Order steps","بياناتك":"Your details","لديك حساب؟":"Have an account?","سجّل الدخول برقم جوالك":"Sign in with your mobile","الاسم الكامل":"Full name","البريد الإلكتروني":"Email","(اختياري)":"(optional)",
"عنوان التوصيل":"Delivery address","نوصل لكل مدن المملكة.":"We deliver to every city in the Kingdom.","المدينة":"City","اختر المدينة":"Choose a city","الحي":"District","الشارع ووصف العنوان":"Street & address details","مثلًا: شارع الأمير سلطان، بجانب مسجد...":"e.g. Prince Sultan St, next to the mosque...","العنوان الوطني المختصر":"Short national address",
"طريقة الشحن":"Shipping method","كل القطع تُغلّف بحماية خاصة للخشب والحجر.":"Every piece is packed with special protection for wood and stone.","شحن عادي":"Standard shipping","شحن سريع":"Express shipping","من 3 إلى 7 أيام عمل":"3 to 7 business days","من 1 إلى 3 أيام عمل":"1 to 3 business days",
"شركات الشحن وأسعارها توضيحية في هذا النموذج، وتأتي من إعدادات الشحن في سلة.":"Carriers and rates are illustrative in this prototype; they come from the shipping settings in Salla.",
"طريقة الدفع":"Payment method","تدخل بيانات البطاقة في صفحة الدفع الآمنة، ولا نحتفظ بها.":"Card details are entered on the secure payment page; we never store them.","فيزا، ماستركارد":"Visa, Mastercard","تحويل بنكي":"Bank transfer","تصلك بيانات الحساب بعد الطلب":"Account details are sent after you order",
"ملاحظة على الطلب":"Order note","مثلًا: القطعة هدية، لا تضعوا الفاتورة داخل الصندوق":"e.g. It’s a gift, please don’t put the invoice in the box","طلبك":"Your order","تأكيد الطلب":"Place order","دفع آمن ومشفّر عبر سلة":"Secure, encrypted payment via Salla","يُتحقق من كود الخصم في صفحة الدفع":"The discount code is checked on the payment page",
"أضف قطعة أولًا، ثم أكمل طلبك من هنا.":"Add a piece first, then complete your order here.","تصفّح المعرض":"Browse the gallery","تم استلام طلبك":"Order received","رقم الطلب":"Order number","بنرسل لك تفاصيل الطلب والشحن على جوالك.":"We’ll send the order and shipping details to your mobile.",
"في هذا النموذج لا يُرسل أي طلب. في سلة ينتقل العميل لصفحة الدفع الآمنة ثم صفحة تأكيد الطلب.":"No order is sent in this prototype. In Salla, the customer moves to the secure payment page, then the order confirmation page.","العودة للمعرض":"Back to the gallery",". بنرسل لك تفاصيل الطلب والشحن على جوالك.":". We’ll send the order and shipping details to your mobile.","عرض كل القطع":"View all pieces",
"اكتب اسمك الكامل.":"Enter your full name.","البريد الإلكتروني غير صحيح، صحّحه أو اتركه فارغًا.":"The email is invalid. Fix it or leave it empty.","اكتب اسم الحي.":"Enter your district.","اكتب الشارع ووصف العنوان.":"Enter the street and address details.","بدون فوائد":"interest-free","مدينة أخرى":"Other city",
"الرياض":"Riyadh","جدة":"Jeddah","مكة المكرمة":"Makkah","المدينة المنورة":"Madinah","الدمام":"Dammam","الخبر":"Khobar","الظهران":"Dhahran","الأحساء":"Al-Ahsa","القطيف":"Qatif","الجبيل":"Jubail","الطائف":"Taif","تبوك":"Tabuk","بريدة":"Buraidah","عنيزة":"Unaizah","حائل":"Hail","أبها":"Abha","خميس مشيط":"Khamis Mushait","جازان":"Jazan","نجران":"Najran","ينبع":"Yanbu","الباحة":"Al-Baha","سكاكا":"Sakaka","عرعر":"Arar",
"القطعة":"Piece","الأقسام | روائع النحت":"Categories | Rawooden","القطعة | روائع النحت":"Piece | Rawooden","سلة المشتريات | روائع النحت":"Shopping cart | Rawooden","إتمام الطلب | روائع النحت":"Checkout | Rawooden"
};
/* نصوص فيها أرقام أو أسماء متغيّرة */
const T_RE=[
[/^(\d[\d,]*) قطعة$/,"$1 pieces"],[/^(\d[\d,]*) قطعة في المتجر، يُعرض منها (\d[\d,]*)$/,"$1 pieces in store, showing $2"],[/^اعرض (\d[\d,]*) قطعة$/,"Show $1 pieces"],[/^عرض كل القطع \((\d[\d,]*)\)$/,"View all pieces ($1)"],
[/^(\d+) مقاسات$/,"$1 sizes"],[/^خصم (\d+)%$/,"$1% off"],[/^(\d[\d,]*) ر\.س$/,"$1 SAR"],[/^\+(\d[\d,]*) ر\.س عن أصغر مقاس$/,"+$1 SAR over the smallest"],
[/^أضف للسلة · (\d[\d,]*) ر\.س$/,"Add to cart · $1 SAR"],[/^أضف إلى السلة · (\d[\d,]*) ر\.س$/,"Add to cart · $1 SAR"],[/^تأكيد الطلب · (\d[\d,]*) ر\.س$/,"Place order · $1 SAR"],
[/^أو (\d[\d,]*) ر\.س × 4 دفعات مع تابي وتمارا$/,"or 4 × $1 SAR with Tabby and Tamara"],[/^4 دفعات × (\d[\d,]*) ر\.س بدون فوائد$/,"4 × $1 SAR, interest-free"],[/^ · مجاني للطلبات فوق (\d[\d,]*) ر\.س$/," · free over $1 SAR"],
[/^(.+)، شامل الضريبة$/,"$1, VAT included"],[/^(.+)، ارتفاع (\d+) سم$/,"$1, height $2 cm"],[/^ارتفاع (\d+) سم، عرض (\d+) سم$/,"Height $1 cm, width $2 cm"],[/^(\d+) سم$/,"$1 cm"],
[/^(.+) · (\d[\d,]*) ر\.س للقطعة$/,"$1 · $2 SAR each"],[/^(\d[\d,]*) ر\.س للقطعة$/,"$1 SAR each"],[/^(.+)، الكمية (\d+)$/,"$1, qty $2"],[/^الكمية (\d+)$/,"Qty $1"],
[/^\((\d+) (قطعة|قطعتان|قطع)\)$/,(m,n)=>`(${n} ${n==="1"?"item":"items"})`],[/^كل (.+)$/,"All $1"],[/^لا نتائج لـ «(.+)»$/,"No results for “$1”"],[/^أُضيفت \((.+)\) إلى السلة$/,"Added ($1) to cart"],[/^أُضيفت إلى السلة$/,"Added to cart"],
[/^، (\d+) مقاسات$/,", $1 sizes"],[/^، مقاسان$/,", 2 sizes"],[/^(.+)، $/,"$1, "],[/^صورة (\d+)$/,"Photo $1"],[/^طلب سريع: (.+)$/,"Quick order: $1"],[/^(.+) \| روائع النحت$/,(m,a)=>tr(a)+" | Rawooden"],[/^(.+) ✕$/,(m,a)=>tr(a)+" ✕"],
[/^(.+)\. منحوتة يدويًا في مصنعنا من (الحجر|الخشب) الطبيعي\.$/,(m,a,b)=>`${a}. Hand-carved in our workshop from natural ${b==="الحجر"?"stone":"wood"}.`],
[/^[^،]+(، [^،]+)+$/,m=>m.split("، ").map(x=>tr(x)).join(", ")]
];
function tr(s){if(!EN||!s||!/[؀-ۿ]/.test(s))return s;const lead=s.match(/^\s*/)[0],trail=s.match(/\s*$/)[0],k=s.trim();
  let v=T_EN[k];if(v===undefined)for(const [re,rep] of T_RE){if(re.test(k)){v=k.replace(re,rep);break}}
  return v===undefined?s:lead+v+trail}
const TR_ATTRS=["placeholder","aria-label","alt","title"];
function trNode(root){
  if(root.nodeType===3){const v=tr(root.data);if(v!==root.data)root.data=v;return}
  if(root.nodeType!==1)return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let n=root;
  do{if(n.nodeType===3){if(n.parentNode&&/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName))continue;const v=tr(n.data);if(v!==n.data)n.data=v}
    else TR_ATTRS.forEach(a=>{const x=n.getAttribute&&n.getAttribute(a);if(x){const v=tr(x);if(v!==x)n.setAttribute(a,v)}})}while(n=w.nextNode());
}
/* يترجم الصفحة الثابتة ثم كل ما يُضاف أو يتغيّر بعدها (البطاقات، النوافذ، الرسائل) */
function i18nStart(){if(!EN)return;trNode(document.documentElement);document.title=tr(document.title);
  new MutationObserver(ms=>ms.forEach(m=>{if(m.type==="characterData")trNode(m.target);else if(m.type==="attributes")trNode(m.target);else m.addedNodes.forEach(trNode)}))
    .observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:TR_ATTRS});}
