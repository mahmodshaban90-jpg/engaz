/* تميمة إنجاز: أول ما الزائر يدوس عليها بتفتح مكالمة صوت مباشرة (assets/live.js).
   لو المكالمة مش متاحة، بترجع للردود الجاهزة اللي هنا. لو اتغيّر نص رد، الصوت بتاعه في assets/voice لازم يتسجّل من جديد. */
(() => {
  const $ = s => document.querySelector(s);
  const VOICE = window.ENGAZ_VOICE || {};
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* go: القسم، f: فلتر المعرض، ask: موضوع رسالة واتساب، w: كلمات البحث، pose: وقفة التميمة */
  const A = {
    hello:    {pose: 3, chips: ["who", "work", "defense", "services", "contact"], say: "أهلاً بيك في إنجاز! أنا تميمة إنجاز. قول لي عايز إيه، وأنا أوديك عليه على طول.",
               w: "السلام عليكم|سلام|اهلا|هاي|هلا|مرحبا|صباح|مساء|ازيك|ازيكم|عامل ايه|hello|hi"},
    who:      {pose: 2, go: "designer", chips: ["work", "services", "contact"], say: "إحنا إنجاز للدعاية والإعلان في سوهاج، بنصمم ونطبع شغل المناقشات والبطولات والفعاليات. وده محمود شعبان، المصمم اللي ورا الشغل.",
               w: "انت مين|انتم مين|انتو مين|مين انت|مين انتو|مين انتم|انجاز مين|يعني ايه انجاز|عنكم|عن انجاز|تعرفني|اعرفكم|المصمم|محمود|صاحب"},
    work:     {pose: 2, go: "work", f: "all", chips: ["real", "shields", "banners", "certs", "logos", "videos"], say: "ده شغلنا، صور حقيقية وتصميمات. اختار النوع من فوق، ودوس على أي صورة تكبر.",
               w: "شغلكم|شغلك|شغلكو|اشوف شغل|اشوف الشغل|شغل قديم|شغل سابق|اعمال|اعمالكم|سابقه|قبل كده|نماذج|نموذج|معرض|بورتفوليو|تصميمات|تصاميم|تصميماتكم|صور"},
    real:     {pose: 2, go: "work", f: "r", chips: ["shields", "banners", "contact"], say: "دي صور حقيقية لشغل اتطبع واتسلّم.",
               w: "صور حقيقيه|حقيقي|حقيقيه|علي الطبيعه|علي الحقيقه|في الواقع"},
    shields:  {pose: 2, go: "work", f: "p", ask: "دروع أو ميداليات", chips: ["certs", "price"], say: "دي الدروع والميداليات. لو عجبك شكل منهم، ابعته لنا على واتساب ونعمل واحد باسم اللي هتكرّمه.",
               w: "درع|دروع|ميداليه|ميداليات|مداليه|مداليات|كاس|كاسات|كوس|جايزه|جوايز|جائزه|جوائز|اوسكار|تكريم|برواز|براويز"},
    certs:    {pose: 2, go: "work", f: "c", ask: "شهادات تقدير", chips: ["shields", "price"], say: "دي شهادات التقدير. كل مناسبة وليها شكل، والأسماء بتتكتب بعد ما تراجعها.",
               w: "شهاده|شهادات|تقدير|شكر وتقدير"},
    logos:    {pose: 2, go: "work", f: "l", ask: "تصميم لوجو", chips: ["services", "price"], say: "دي لوجوهات وشعارات عملناها لكليات ومؤتمرات ومهرجانات.",
               w: "لوجو|لوجوهات|لوغو|شعار|شعارات|هويه|براند|logo"},
    banners:  {pose: 2, go: "work", f: "b", ask: "بنر", chips: ["defense", "stands", "price"], say: "دي البنرات. ولو البنر لمناقشة رسالة، دوس على زرار بنر مناقشة وأوديك تكتب بياناته.",
               w: "بنر|بنرات|بانر|بانرات|بوستر|بوسترات|لافته|لافتات|banner"},
    invites:  {pose: 2, go: "work", f: "i", ask: "دعوات أو أغلفة", chips: ["books", "price"], say: "دي الدعوات والأغلفة والكتيبات.",
               w: "دعوه|دعوات|غلاف|اغلفه|كتيب|كتيبات|بروشور|فولدر|بنفلت|كروت|كارت دعوه"},
    stands:   {pose: 2, go: "work", f: "s", ask: "ستاند أو بوابة", chips: ["banners", "events", "price"], say: "دي البوابات والستاندات والرول أب، للمداخل والاستقبال.",
               w: "ستاند|ستاندات|استاند|رول اب|رولاب|بوابه|بوابات|عمود|اعمده|مدخل"},
    signs:    {pose: 2, go: "work", f: "y", ask: "لوحات أو فينيل", chips: ["services", "price"], say: "دي اللوحات الإرشادية واليفط وفينيل الحوائط.",
               w: "لوحه|لوحات|ارشاديه|ارشادات|يافطه|يفط|يفطه|فينيل|استيكر|استيكرات|ستيكر|شباك|شبابيك|زجاج|حيطه|حوائط|طوارئ"},
    videos:   {pose: 2, go: "videos", ask: "فيديو", chips: ["work", "contact"], say: "دي فيديوهات قصيرة، كل واحد عن نوع شغل. دوس على اللي يعجبك.",
               w: "فيديو|فيديوهات|موشن|ريل|ريلز"},
    defense:  {pose: 1, go: "order", chips: ["packages", "ppt", "price"], say: "ألف مبروك مقدماً! اكتب بيانات المناقشة هنا، وهتشوف البنر قدامك وانت بتكتب. وبعدها ابعتها على واتساب.",
               w: "مناقشه|مناقشتي|مناقشات|ماجستير|دكتوراه|دكتوراة|رساله|رسالتي|باحث|باحثه|تاهيلي|لجنه|بنر مناقشه|يفط مناقشه|يفط لجنه"},
    promo:    {pose: 1, go: "packages", ask: "أغلفة ملف ترقية", chips: ["defense", "price"], say: "عندنا باقة للتأهيلي والترقية: أغلفة الملف، والآيديهات، والبنر. تلاقيها تحت باقات المناقشة.",
               w: "ترقيه|ترقيتي|ترقيات|استاذ مساعد|ملف الترقيه"},
    ppt:      {pose: 1, go: "services", ask: "عرض باور بوينت", chips: ["defense", "videos", "price"], say: "أيوه، بنصمم عروض باور بوينت للمناقشات والمحاضرات. ابعت لنا المحتوى على واتساب.",
               w: "باور|باوربوينت|بوربوينت|بوينت|برزنتيشن|عرض تقديمي|سمينار|سلايد|سلايدات|powerpoint|ppt"},
    books:    {pose: 1, go: "services", ask: "كتاب أو مذكرة", chips: ["invites", "videos", "price"], say: "لو عندك مذكرة بخط الإيد، بنكتبها وننسقها ونصمم غلافها. صوّر لنا صفحة منها على واتساب.",
               w: "مذكره|مذكرات|كتاب|كتب|كتابي|طباعه كتب|تجليد|ملزمه|ملازم|كشكول"},
    sports:   {pose: 1, go: "lines", ask: "شغل أكاديمية أو فريق", chips: ["cards", "shields", "videos", "price"], say: "للأكاديميات والفرق بنعمل التيشرتات والكرنيهات والميداليات وبنرات البطولات.",
               w: "اكاديميه|اكاديميات|نادي|نوادي|فريق|فرق|تيشرت|تيشرتات|تي شيرت|تيشيرت|قميص|لبس|بطوله|بطولات|دوره رمضانيه|رمضانيه|كوره|كره|لاعيبه|لاعبين|رياضي|رياضه"},
    cards:    {pose: 1, go: "lines", ask: "كرنيهات أو آيديهات", chips: ["sports", "videos", "price"], say: "بنصمم ونطبع الكرنيهات والآيديهات، كل واحد باسمه وصورته. ابعت لنا العدد والبيانات على واتساب.",
               w: "كارنيه|كارنيهات|كرنيه|كرنيهات|ايدي|ايديهات|اي دي|بطاقه|بطاقات|عضويه|id"},
    events:   {pose: 1, go: "packages", ask: "تجهيز فعالية", chips: ["stands", "certs", "logos", "price"], say: "عندنا باقة للفعالية: رول أب، وبنر، ودعوات، وشهادات، ودروع، كلهم بشكل واحد.",
               w: "فعاليه|فعاليات|مؤتمر|موتمر|مؤتمرات|ندوه|ندوات|حفله|حفل|مهرجان|احتفال|يوم علمي|معرض علمي|مؤسسه|موسسه|كليه|مدرسه|شركه|جهه"},
    services: {pose: 2, go: "services", chips: ["defense", "sports", "events", "price"], say: "دي الخدمات اللي بتكمّل مناسبتك، من اللوجو لحد البوابة.",
               w: "خدمه|خدمات|خدماتكم|بتعملوا ايه|بتعمل ايه|بتقدموا|بتقدم ايه|تعملوا ايه|تقدر تعمل ايه"},
    packages: {pose: 1, go: "packages", chips: ["defense", "sports", "events", "price"], say: "دي الباقات. المناقشة ليها تلات باقات، وتحتها باقات الأكاديميات والفعاليات.",
               w: "باقه|باقات|باكدج|عرض|عروض"},
    price:    {pose: 3, ask: "السعر", chips: ["packages", "contact"], say: "السعر بيتحدد حسب المقاس والعدد والخامة. ابعت التفاصيل لمحمود على واتساب، ويرد عليك بالسعر.",
               w: "سعر|اسعار|اسعاركم|السعر|بكام|تكلفه|تكلف|فلوس|غالي|رخيص|خصم|كام جنيه|هدفع|الدفع"},
    how:      {pose: 1, go: "how", chips: ["defense", "price", "contact"], say: "بتبعت الطلب، ونبعت لك بروفة تراجعها، وليك تعديلين. ومفيش حاجة بتتطبع غير بعد موافقتك.",
               w: "ازاي اطلب|اطلب ازاي|طريقه|خطوات|تعديل|تعديلات|بروفه|غلط|بتشتغلوا ازاي|نظام"},
    time:     {pose: 3, ask: "ميعاد التسليم", chips: ["how", "contact"], say: "الميعاد بيختلف حسب الشغل. ابعت لنا تاريخ مناسبتك على واتساب، ونقول لك نلحقها ولا لأ.",
               w: "امتي|كام يوم|مستعجل|مستعجله|بسرعه|مده|وقت|ميعاد|تسليم|استلم|بكره|يخلص|تخلص"},
    contact:  {pose: 1, go: "contact", ask: "طلب جديد", chips: ["work", "how"], say: "إحنا في سوهاج، وبنخدم المنشأة وجرجا وطهطا وطما وأخميم. وأسرع طريقة تكلمنا بيها واتساب.",
               w: "فين|عنوان|مكان|مكانكم|واتساب|واتس|رقم|تليفون|موبايل|اكلمكم|اتصل|تواصل|اتواصل|فيسبوك|سوهاج|جرجا|طهطا|طما|اخميم|المنشاه|توصيل|محل"},
    catalog:  {pose: 1, go: "work", link: ["downloads/engaz-catalog-2026.pdf", "افتح الكتالوج"], chips: ["shields", "price"], say: "الكتالوج فيه الدروع والجوايز والبراويز والبنرات بالصور. افتحه من الزرار ده.",
               w: "كتالوج|كاتالوج|بي دي اف|pdf"},
    thanks:   {pose: 3, chips: ["work", "contact"], say: "العفو! لو احتجت أي حاجة تانية، أنا هنا.",
               w: "شكرا|متشكر|تسلم|ميرسي|تمام|حلو|جميل|باي|مع السلامه|thanks"},
    unknown:  {pose: 3, chips: ["work", "services", "defense", "price"], say: "السؤال ده محمود أحسن مني فيه. دوس على زرار واتساب، وسؤالك هيتبعت له زي ما كتبته."}
  };
  const LABEL = {who: "إنتوا مين؟", work: "عايز أشوف شغلكم", real: "صور حقيقية", shields: "دروع وميداليات", certs: "شهادات", logos: "لوجوهات", banners: "بنرات", invites: "دعوات وأغلفة", stands: "ستاندات وبوابات", videos: "فيديوهات", defense: "بنر مناقشة", ppt: "باور بوينت", books: "مذكرات وكتب", sports: "أكاديمية أو فريق", cards: "كرنيهات", events: "عندي فعالية", services: "بتعملوا إيه؟", packages: "الباقات", price: "بكام؟", how: "أطلب إزاي؟", contact: "أكلمكم إزاي؟"};

  /* ---------- فهم الكلام ---------- */
  const norm = s => " " + s.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/[^\u0621-\u064Aa-z0-9 ]/g, " ").replace(/\s+/g, " ").trim() + " ";
  const bare = w => w.length > 4 ? w.replace(/^(وال|بال|فال|كال|لل|ال|ول|وب)/, "").replace(/(..)كم$/, "$1") : w;
  const RULES = Object.entries(A).filter(([, a]) => a.w).map(([id, a]) => [id, a.w.split("|").map(k => norm(k).trim())]);
  /* الموضوع المحدد أهم من السؤال العام: «بكام الدرع» سعر، و«عايز أشوف الدروع» دروع */
  const WEIGHT = {price: 6, time: 5, defense: 4, real: 4, cards: 4, ppt: 5, catalog: 5, who: 3, how: 3, work: 1, hello: .5, thanks: .5, contact: 1.5, services: 1.5, packages: 2, events: 2};
  const understand = text => {
    const t = norm(text), words = t.trim().split(" "), stems = words.map(bare);
    let best = "unknown", top = 0;
    for (const [id, keys] of RULES) {
      let hits = 0;
      for (const k of keys) {
        if (k.includes(" ")) { if (t.includes(" " + k + " ")) hits += 1.6; }
        else if (words.includes(k) || stems.includes(bare(k))) hits += 1;
      }
      const score = hits ? (WEIGHT[id] || 3) + hits : 0;
      if (score > top) { top = score; best = id; }
    }
    return best;
  };

  /* ---------- الشكل والكلام ---------- */
  const root = $("#guide"), panel = $("#gPanel"), fig = $("#gFig"), mini = $("#gMini"), say = $("#gSay"), you = $("#gYou"), chips = $("#gChips"), mic = $("#gMic"), input = $("#gIn"), mute = $("#gMute");
  const sheet = p => `url("assets/mascot/p${p}.webp")`;
  const frame = (el, i) => { el.style.backgroundPosition = `${i * 100 / 3}% 0`; };
  mini.style.backgroundImage = sheet(3);
  let quiet = false; try { quiet = localStorage.engazQuiet === "1"; } catch (e) {}
  const audio = new Audio(); audio.preload = "none";
  let timer = 0, talking = false;

  const blink = () => { const el = root.classList.contains("open") ? fig : mini; if (!talking && !document.hidden) { frame(el, 3); setTimeout(() => { if (!talking) frame(el, 0); }, 140); } setTimeout(blink, 2600 + Math.random() * 2600); };
  if (!calm) setTimeout(blink, 2000);

  const hush = () => { cancelAnimationFrame(timer); clearInterval(timer); audio.pause(); talking = false; frame(fig, 0); };
  const flap = text => {                         // من غير صوت: الفم بيتحرك على قد طول الجملة
    if (calm) return;
    const end = performance.now() + Math.min(text.length * 48, 4500); talking = true;
    timer = setInterval(() => { if (performance.now() > end) return hush(); frame(fig, Math.floor(Math.random() * 3)); }, 110);
  };
  const speak = id => {
    hush();
    const env = VOICE[id];                       // مستوى الفم كل 80 مللي ثانية: 0 مقفول، 2 مفتوح
    if (quiet || !env) return flap(A[id].say);
    audio.src = `assets/voice/${id}.mp3`;
    audio.play().then(() => {
      talking = true;
      const run = () => { if (audio.ended || audio.paused) return hush(); frame(fig, +(env[Math.floor(audio.currentTime / .08)] || 0)); timer = requestAnimationFrame(run); };
      if (!calm) run();
    }).catch(() => flap(A[id].say));
  };

  const waLink = text => `https://wa.me/201150945139?text=${encodeURIComponent(text)}`;
  const chip = (label, fn) => { const b = document.createElement("button"); b.type = "button"; b.textContent = label; b.onclick = fn; chips.appendChild(b); };
  const link = (label, href, cls) => { const a = document.createElement("a"); a.textContent = label; a.href = href; a.target = "_blank"; a.rel = "noopener"; if (cls) a.className = cls; chips.appendChild(a); };

  const answer = (id, asked) => {
    const a = A[id];
    you.hidden = !asked; you.textContent = asked ? "إنت: " + asked : "";
    say.textContent = a.say; fig.style.backgroundImage = sheet(a.pose);
    chips.textContent = ""; chips.scrollLeft = 0;
    if (a.link) link(a.link[1], a.link[0]);
    if (id === "unknown") link("ابعت سؤالك واتساب", waLink("السلام عليكم، عندي سؤال: " + (asked || "")), "wa");
    else if (a.ask) link("كلّمنا واتساب", waLink("السلام عليكم، عايز أسأل عن " + a.ask), "wa");
    a.chips.forEach(c => chip(LABEL[c], () => answer(c, LABEL[c])));
    speak(id);
    if (asked) window.track("ask", id);
    visit(a);
  };
  const visit = a => {
    if (a.f) gallery.set(a.f);
    if (a.go) {
      const sec = document.getElementById(a.go), el = a.go === "work" ? $("#filters") : sec;   // في المعرض نقف عند الصور نفسها
      el.scrollIntoView({behavior: calm ? "auto" : "smooth", block: "start"});
      sec.classList.remove("spot"); void sec.offsetWidth; sec.classList.add("spot");
    }
  };

  /* ---------- المكالمة ---------- */
  const LIVE = window.ENGAZ_LIVE, bar = $("#gCall"), form = $("#gForm"), micBtn = $("#gMicOff");
  const STATE = {asking: "وافق على المايك عشان أسمعك", connecting: "بوصّلك…", listening: "سامعك، اتكلم", speaking: "بتكلم", nomic: "المايك مقفول. اكتب لي وأنا أرد عليك بصوتي"};
  const ENDED = {bye: "نورتنا! لو احتجت حاجة تانية دوس وكلّمني.", idle: "قفلت المكالمة عشان ماسمعتش صوتك. دوس وكلّمني تاني.", time: "وقت المكالمة خلص. دوس نكمّل، أو كلّمنا على واتساب.", user: "نورتنا! لو احتجت حاجة تانية دوس وكلّمني.", hidden: "قفلت المكالمة لما سبت الصفحة. دوس نكمّل."};
  let call = null, calling = false, off = !LIVE, lastWa = "", turn = 0;

  const mode = on => { root.classList.toggle("oncall", on); bar.hidden = !on; mic.hidden = on || off; };
  const waChip = () => { chips.textContent = ""; if (lastWa) link("ابعت الطلب على واتساب", waLink(lastWa), "wa"); };
  const status = (name, text) => { root.dataset.live = name; you.hidden = !text; you.textContent = text || ""; };
  const tool = (name, args) => {
    if (name === "whatsapp_button" && args.message) { lastWa = args.message; waChip(); return "الزرار ظهر"; }
    const a = name === "show_section" && Object.hasOwn(A, args.section) && A[args.section];
    if (!a) return "الجزء ده مش موجود";
    window.track("ask", args.section); fig.style.backgroundImage = sheet(a.pose); visit(a);
    if (a.link) { waChip(); link(a.link[1], a.link[0]); }
    return "ظهر قدام الزائر: " + a.say;
  };

  const startCall = async (useMic, first) => {
    if (calling) return;
    const my = ++turn; calling = true; hush(); lastWa = ""; chips.textContent = "";
    say.textContent = useMic ? "أهلاً بيك! ثانية وأكون معاك." : "ثانية واحدة…"; fig.style.backgroundImage = sheet(3);
    micBtn.setAttribute("aria-pressed", "false"); micBtn.lastElementChild.textContent = "اكتم المايك"; mode(true); form.hidden = useMic; micBtn.hidden = !useMic;
    let level = 0;
    const session = await LIVE.start({mic: useMic, first, on: {
      state: n => { if (my !== turn) return; status(n, STATE[n]); if (n === "nomic") { form.hidden = false; micBtn.hidden = true; } if (n === "listening" || n === "speaking") window.track("ask", "live"); talking = n === "speaking"; },
      text: t => { if (my === turn) { say.textContent = t; say.scrollTop = say.scrollHeight; } },
      level: v => { if (my !== turn || calm) return; level = Math.max(v, level * .7); if (talking) frame(fig, level > .11 ? 2 : level > .03 ? 1 : 0); },
      tool,
      end: why => {
        if (my !== turn) return;
        call = null; calling = false; talking = false; frame(fig, 0); status("", ""); form.hidden = false;
        if (ENDED[why]) { mode(false); say.textContent = ENDED[why]; if (!lastWa) ["work", "services", "price", "contact"].forEach(c => chip(LABEL[c], () => answer(c, LABEL[c]))); return; }
        if (why === "off" || why === "day" || why === "region" || why === "caller") off = true;
        mode(false);
        first ? answer(understand(first), first) : answer("hello");
      }
    }});
    if (my !== turn || !calling) { session.end(); return; }
    call = session; call.volume(!quiet);
  };
  const hangup = () => { const c = call; if (c) c.end(); };

  const open = () => {
    root.classList.add("open"); document.body.classList.add("g-on"); panel.hidden = false; $("#gOpen").setAttribute("aria-expanded", "true");
    if (off) { answer("hello"); if (matchMedia("(pointer:fine)").matches) input.focus({preventScroll: true}); }
    else { startCall(true); $("#gEnd").focus({preventScroll: true}); }
  };
  const close = () => { turn++; const c = call; call = null; calling = false; if (c) c.end(); hush(); status("", ""); mode(false); form.hidden = false; panel.hidden = true; root.classList.remove("open"); root.classList.add("quiet"); document.body.classList.remove("g-on"); const o = $("#gOpen"); o.setAttribute("aria-expanded", "false"); o.focus({preventScroll: true}); };
  $("#gOpen").onclick = open; $("#gClose").onclick = close;
  mic.onclick = () => startCall(true); $("#gEnd").onclick = () => call ? hangup() : close();
  micBtn.onclick = () => { if (!call) return; const muted = micBtn.getAttribute("aria-pressed") !== "true"; micBtn.setAttribute("aria-pressed", String(muted)); micBtn.lastElementChild.textContent = muted ? "افتح المايك" : "اكتم المايك"; call.mic(!muted); };
  panel.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
  form.onsubmit = e => {
    e.preventDefault(); const t = input.value.trim(); if (!t) return; input.value = ""; if (!matchMedia("(pointer:fine)").matches) input.blur();
    if (call) { call.text(t); return; }
    off ? answer(understand(t), t) : startCall(false, t);
  };
  const drawMute = () => { mute.querySelector("use").setAttribute("href", quiet ? "#i-mute" : "#i-sound"); mute.setAttribute("aria-pressed", String(!quiet)); };
  mute.onclick = () => { quiet = !quiet; try { localStorage.engazQuiet = quiet ? "1" : ""; } catch (e) {} drawMute(); if (call) call.volume(!quiet); else if (quiet) hush(); };
  drawMute(); mode(false);

  /* الفقاعة بتختفي بعد شوية عشان ماتغطيش الموقع */
  setTimeout(() => root.classList.add("quiet"), 9000);
  window.engazGuide = {understand, answers: A};
})();
