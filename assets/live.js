/* مكالمة صوت مباشرة مع التميمة (Gemini Live). التصريح بييجي من supabase/functions/live-token، والصوت رايح جاي بين المتصفح وجوجل. */
(() => {
  const TOKEN_URL = "https://jkercjfojnvpoppkvkgi.supabase.co/functions/v1/live-token";
  const KEY = "sb_publishable_qFIuCKmEMpsyu4DQj_GkKg_3A9_Ewpf";
  const WS_URL = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained?access_token=";
  const IDLE = 45000;                              // سكوت بالمدة دي يقفل المكالمة
  const b64 = buf => { let s = ""; for (const c of new Uint8Array(buf)) s += String.fromCharCode(c); return btoa(s); };
  const supported = !!(window.WebSocket && window.AudioContext && window.AudioWorkletNode);

  /* on: state(name) · text(كلام التميمة) · level(0..1) · tool(name,args) · end(السبب) */
  async function start({mic, first, on}) {
    const ctx = new AudioContext(), gain = ctx.createGain(), meter = ctx.createAnalyser(), wave = new Uint8Array(256);
    meter.fftSize = 256; gain.connect(ctx.destination);
    let ws, stream, node, over = false, ready = false, micOn = true, nextAt = 0, words = "", fresh = true, touched = Date.now(), raf = 0, ticker = 0, limit = 0, leaving = false;
    const playing = new Set();

    const end = why => {
      if (over) return; over = true;
      cancelAnimationFrame(raf); clearInterval(ticker); clearTimeout(limit); document.removeEventListener("visibilitychange", hidden);
      if (ws) { ws.onclose = ws.onmessage = ws.onerror = null; ws.close(); }
      if (stream) stream.getTracks().forEach(t => t.stop());
      ctx.close().catch(() => {}); on.level(0); on.end(why);
    };
    const hidden = () => { if (document.hidden) end("hidden"); };
    const send = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
    const call = {
      end: () => end("user"),
      text: t => { touched = Date.now(); silence(); send({realtimeInput: {text: t}}); },
      mic: v => { micOn = v; if (!v) send({realtimeInput: {audioStreamEnd: true}}); },
      volume: v => { gain.gain.value = v ? 1 : 0; },
      get hasMic() { return !!stream; }
    };
    const silence = () => { playing.forEach(s => { s.onended = null; s.stop(); }); playing.clear(); nextAt = 0; if (ready) on.state("listening"); };

    const play = data => {
      const raw = atob(data), n = raw.length >> 1, buf = ctx.createBuffer(1, n, 24000), out = buf.getChannelData(0);
      for (let i = 0; i < n; i++) { const v = raw.charCodeAt(2 * i) | raw.charCodeAt(2 * i + 1) << 8; out[i] = (v > 32767 ? v - 65536 : v) / 32768; }
      const src = ctx.createBufferSource(); src.buffer = buf; src.connect(meter); src.connect(gain);
      if (!playing.size) on.state("speaking");
      nextAt = Math.max(nextAt, ctx.currentTime + .06); src.start(nextAt); nextAt += buf.duration;
      playing.add(src);
      src.onended = () => { playing.delete(src); touched = Date.now(); if (!playing.size) { if (leaving) return end("bye"); on.state("listening"); } };
    };

    const message = async e => {
      const m = JSON.parse(typeof e.data === "string" ? e.data : await e.data.text());
      if (over) return;
      if (m.setupComplete) {
        ready = true; on.state("listening");
        send({realtimeInput: {text: first || "(الزائر فتح المكالمة دلوقتي. سلّم عليه.)"}});
      }
      const c = m.serverContent;
      if (c) {
        if (c.interrupted) { silence(); fresh = true; }
        if (c.outputTranscription && c.outputTranscription.text) { words = fresh ? c.outputTranscription.text : words + c.outputTranscription.text; fresh = false; on.text(words.trim()); }
        if (c.modelTurn) for (const p of c.modelTurn.parts || []) if (p.inlineData) play(p.inlineData.data);
        if (c.turnComplete) fresh = true;
        touched = Date.now();
      }
      if (m.toolCall) {
        const functionResponses = m.toolCall.functionCalls.map(f => {
          if (f.name === "end_call") { leaving = true; setTimeout(() => { if (!playing.size) end("bye"); }, 2500); return {id: f.id, name: f.name, response: {result: "ok"}}; }
          return {id: f.id, name: f.name, response: {result: on.tool(f.name, f.args || {}) || "ok"}};
        });
        send({toolResponse: {functionResponses}});
      }
    };

    /* الرسايل بتتقري بالترتيب حتى لو وصلت Blob */
    let queue = Promise.resolve();
    try {
      await ctx.resume();
      if (mic) {
        on.state("asking");
        try { stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1}}); }
        catch (e) { on.state("nomic"); }
      }
      if (over) { if (stream) stream.getTracks().forEach(t => t.stop()); return call; }
      on.state("connecting");
      const r = await fetch(TOKEN_URL, {method: "POST", headers: {apikey: KEY}});
      const t = await r.json().catch(() => ({}));
      if (over) return call;
      if (!r.ok || !t.token) { end(t.error || "off"); return call; }
      ws = new WebSocket(WS_URL + encodeURIComponent(t.token));
      ws.onopen = () => send({setup: {model: "models/" + t.model}});
      ws.onmessage = e => { queue = queue.then(() => message(e)).catch(err => { console.error(err); end("error"); }); };
      ws.onerror = () => {}; ws.onclose = e => { if (e.code !== 1000) console.warn("live", e.code, e.reason); end(ready ? "closed" : "error"); };
      if (stream) {
        await ctx.audioWorklet.addModule("assets/live-mic.js");
        if (over) return call;
        node = new AudioWorkletNode(ctx, "engaz-mic", {numberOfOutputs: 0});
        ctx.createMediaStreamSource(stream).connect(node);
        node.port.onmessage = ({data}) => { if (!ready || !micOn || over) return; if (data.level > .02) touched = Date.now(); send({realtimeInput: {audio: {data: b64(data.pcm), mimeType: "audio/pcm;rate=16000"}}}); };
      }
      limit = setTimeout(() => end("time"), (t.seconds - 5) * 1000);
      ticker = setInterval(() => { if (Date.now() - touched > IDLE && !playing.size) end("idle"); }, 3000);
      document.addEventListener("visibilitychange", hidden);
      const look = () => { meter.getByteTimeDomainData(wave); let s = 0; for (const v of wave) s += (v - 128) ** 2; on.level(playing.size ? Math.sqrt(s / wave.length) / 128 : 0); raf = requestAnimationFrame(look); };
      look();
    } catch (e) { console.error(e); end("error"); }
    return call;
  }
  window.ENGAZ_LIVE = supported ? {start} : null;
})();
