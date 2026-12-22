/* عداد الزيارات: رقم عشوائي لكل جهاز، من غير أسماء ولا أرقام تليفون. الأرقام بتظهر في stats.html */
window.ENGAZ_API = async (fn, body) => {
  const r = await fetch("https://jkercjfojnvpoppkvkgi.supabase.co/rest/v1/rpc/" + fn, {
    method: "POST", keepalive: true,
    headers: {apikey: "sb_publishable_qFIuCKmEMpsyu4DQj_GkKg_3A9_Ewpf", "content-type": "application/json"},
    body: JSON.stringify(body)
  });
  if (!r.ok) throw new Error(r.status);
  const t = await r.text(); return t ? JSON.parse(t) : null;
};
(() => {
  window.track = () => {};
  if (location.hostname !== "mahmodshaban90-jpg.github.io" || location.pathname.endsWith("/stats.html")) return;   // التجربة وصفحة الأرقام ماتتعدّش
  let id;
  try {
    if (localStorage.engazOwner) return;                              // جهاز محمود مايتعدّش
    id = localStorage.engazVisitor || (localStorage.engazVisitor = crypto.randomUUID());
  } catch (e) { return; }
  const send = (fn, b) => window.ENGAZ_API(fn, {p_visitor: id, ...b}).catch(() => {});
  const ref = (document.referrer + " " + location.search + " " + navigator.userAgent).toLowerCase();
  const source = [["instagram", /instagram/], ["facebook", /facebook|fbclid|fban|fbav|fb\.me/], ["whatsapp", /whatsapp|wa\.me/], ["tiktok", /tiktok|bytedance/], ["youtube", /youtube|youtu\.be/], ["google", /google\.[a-z.]+\/|gclid/]]
    .find(([, re]) => re.test(ref));
  const external = document.referrer && !document.referrer.startsWith(location.origin);
  send("site_hit", {p_source: source ? source[0] : external ? "other" : "direct", p_device: /mobi|android|iphone|ipad/i.test(navigator.userAgent) ? "mobile" : "desktop"});
  const seen = new Set();
  window.track = (kind, name) => {
    const k = kind + name; if (seen.has(k)) return; seen.add(k);
    send("site_action", {p_kind: kind, p_name: name});
  };
  document.addEventListener("click", e => { if (e.target.closest('a[href*="wa.me"]')) window.track("whatsapp", "open"); });
  const obs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) window.track("section", e.target.id); }), {rootMargin: "-45% 0px -50% 0px"});
  document.querySelectorAll("section[id]:not(#guide)").forEach(s => obs.observe(s));
})();
