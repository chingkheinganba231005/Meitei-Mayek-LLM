// MeiteiLon Assistant trailer: every frame is a pure function of t (seconds).
(function () {
  const { clamp, lerp, E, prog, window: win, $, css, show, splitWords, revealWords } = K;
  // The scenes below are timed on a 71.5 s clock. The title card is then held 1.3 s less: from 19.3 s on,
  // each frame shows the moment 1.3 s later (the title is still between 19.3 and 20.6 s, so nothing jumps).
  const CUT_AT = 19.3, CUT = 1.3;
  const DUR = 71.5 - CUT;
  window.DURATION = DUR;
  const cut = x => (x > CUT_AT ? +(x - CUT).toFixed(3) : x);
  const F = window.FRAMES;
  const V = !!window.VERT;              // the 1080x1920 cut (vertical.html)
  const at = n => F.at[n] / 1000;

  // ---------------------------------------------------------------- what the phone shows, and when
  const states = [];
  const put = (t, name, fade = 0.12) => states.push({ t, name, fade });
  const taps = [];                       // [t, x, y] in screen points (390 x 884, status bar included)
  const tap = (t, x, y) => taps.push([t, x, y + 40]);
  const pad = n => String(n).padStart(2, '0');

  // A. the conversation (your voice from 1.05 s: speech 1.65-3.75)
  put(0, 'a00_home', 0);
  tap(0.95, 356, 745);
  for (let k = 0; k <= 10; k++) put(1.05 + at('a1_rec_' + pad(k)) - at('a1_rec_00'), 'a1_rec_' + pad(k), k ? 0 : 0.15);
  tap(4.1, 356, 745);
  [4.2, 4.45, 4.7, 4.95].forEach((t, i) => put(t, 'a2_hear_' + i, i ? 0.05 : 0.15));
  [5.25, 5.5, 5.75, 6.0, 6.25].forEach((t, i) => put(t, 'a3_dots_' + i, i ? 0.08 : 0.28));
  for (let i = 0; i < 16; i++) put(6.4 + i * 0.085, 'a4_word_' + pad(i), 0.06);
  put(7.9, 'a5_speaking', 0.1);
  put(14.85, 'a6_done', 0.25);
  const VOICE = { q: 1.05, a1: 7.35, a2: 11.05 };   // the answer is read in the male voice, Happy mood

  // C. what it does: a card, no phone

  // D. transcribe (recording 27.65-31.65), then read aloud, in airplane mode
  const D = 27.65 - at('t1_rec_00');
  put(26.3, 't0_empty', 0);
  tap(27.55, 194, 708);
  for (let k = 0; k <= 14; k++) put(D + at('t1_rec_' + pad(k)), 't1_rec_' + pad(k), k ? 0 : 0.12);
  tap(31.75, 194, 708);
  [31.85, 32.1, 32.35].forEach((t, i) => put(t, 't2_hear_' + i, i ? 0.05 : 0.12));
  put(32.6, 't3_done', 0.3);
  put(34.3, 'r0_empty', 0.3);
  tap(34.85, 195, 240);
  put(34.95, 'r1_keypad', 0.18);
  const TYPE0 = 35.3, TYPE_STEP = 0.12, TYPED = 21;
  for (let i = 1; i <= TYPED; i++) put(TYPE0 + (i - 1) * TYPE_STEP, 'r2_type_' + pad(i), 0);
  tap(38.25, 353, 815);
  put(38.35, 'r3_typed', 0.2);
  tap(38.85, 195, 534);
  put(38.95, 'r4_ready', 0.1);
  put(39.25, 'r5_speaking', 0.1);
  put(41.85, 'r6_done', 0.2);
  const HAPPY_T = 39.3;                  // the typed line, read in the female voice, Happy mood (2.4 s)

  // moods: no phone. Two samples of the same line
  const MOODS = [['happy', 45.2, 1.83], ['story', 47.9, 1.89]];

  // E. the free key, then chats
  put(50.4, 'k1_steps', 0);
  put(53.7, 'c0_chats', 0.35);
  states.sort((a, b) => a.t - b.t);

  // ---------------------------------------------------------------- images, drawn on one canvas
  const imgs = {};
  window.READY = Promise.all(states.map(s => {
    if (imgs[s.name]) return imgs[s.name].decode();
    const im = new Image();
    im.src = `screens/${s.name}.jpg`;
    imgs[s.name] = im;
    return im.decode();
  }));
  const cv = $('#cv'), cx = cv.getContext('2d');
  function drawScreen(t) {
    let k = 0;
    while (k + 1 < states.length && states[k + 1].t <= t) k++;
    const cur = states[k], prev = states[k - 1];
    const a = cur.fade > 0 ? E.inOutCubic(clamp((t - cur.t) / cur.fade)) : 1;
    cx.globalAlpha = 1;
    cx.fillStyle = F.top[cur.name];
    cx.fillRect(0, 0, 780, 80);
    if (prev && a < 1) { cx.drawImage(imgs[prev.name], 0, 80, 780, 1688); cx.globalAlpha = a; }
    cx.drawImage(imgs[cur.name], 0, 80, 780, 1688);
    cx.globalAlpha = 1;
  }

  // status bar: normal, or airplane mode during the offline scene
  const SIG = '<svg width="18" height="12" viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>';
  const WIFI = '<svg width="17" height="12" viewBox="0 0 17 12"><path d="M8.5 2.2c2.5 0 4.8 1 6.5 2.6l1.3-1.4C14.3 1.4 11.5.2 8.5.2S2.7 1.4.7 3.4L2 4.8C3.7 3.2 6 2.2 8.5 2.2Zm0 3.6c1.5 0 2.9.6 3.9 1.5l1.3-1.4C12.3 4.6 10.5 3.8 8.5 3.8s-3.8.8-5.2 2.1l1.3 1.4c1-.9 2.4-1.5 3.9-1.5Zm0 3.6c-.7 0-1.3.3-1.7.7L8.5 12l1.7-1.9c-.4-.4-1-.7-1.7-.7Z"/></svg>';
  const PLANE = '<svg width="15" height="15" viewBox="0 -960 960 960"><path d="M354-80v-60l86-60v-208L80-298v-82l360-210v-236q0-17 11.5-28.5T480-866q17 0 28.5 11.5T520-826v236l360 210v82L520-408v208l86 60v60l-126-36-126 36Z"/></svg>';
  const BAT = '<svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.5" fill="none" stroke="#000" stroke-opacity=".4"/><rect x="2" y="2" width="17" height="9" rx="2"/><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z" fill-opacity=".45"/></svg>';
  let statusMode = '';
  function setStatus(mode) {
    if (mode === statusMode) return;
    statusMode = mode;
    $('#sIcons').innerHTML = (mode === 'plane' ? PLANE : SIG + WIFI) + BAT;
  }

  // ---------------------------------------------------------------- text set-up
  const qWords = splitWords($('#qMm'));
  const a1Words = splitWords($('#a1')), a2Words = splitWords($('#a2'));
  const OFF_T = '“In Manipur, sportspeople are given good encouragement.”';
  const OFF_R = '“I’m so happy to see you.”';

  // ---------------------------------------------------------------- the sound cues (for score.py)
  const tickT = taps.map(x => cut(x[0] + 0.05));
  const keyT = [];
  for (let i = 1; i <= TYPED; i++) keyT.push(cut(TYPE0 + (i - 1) * TYPE_STEP - 0.03));
  window.CUES = {
    duration: DUR, bpm: 84, key: 'F', mood: 'light', fade_out: 3.5,
    sections: [[0, 16.2, 'quiet'], [16.2, 21.0, 'lift'], [21.0, 57.3, 'demo'], [57.3, 65.2, 'lift'], [65.2, 71.5, 'end']].map(([a, b, n]) => [cut(a), cut(b), n]),
    whoosh: [16.15, 21.0, 26.3, 43.4, 50.4, 57.3, 65.2].map(cut),
    tick: tickT, keys: keyT,
    voice: Object.fromEntries(Object.entries({
      q: VOICE.q, a1: VOICE.a1, a2: VOICE.a2,
      transcribe: 27.65, happy: HAPPY_T,
      mood_happy: MOODS[0][1], mood_story: MOODS[1][1],
    }).map(([k, v]) => [k, cut(v)])),
  };

  // ---------------------------------------------------------------- one frame
  function phoneAt(x, y, s, o) {
    css($('#phone'), { transform: `translate(${x - 206}px, ${y - 453}px) scale(${s})` });
    show($('#phone'), o);
  }

  // the camera on the phone in scene A: a view puts the phone's point fy (of 906) at screen height Y, at scale s
  const VIEW = V ? {                     // vertical: the phone sits below the words, and comes closer
    all: { s: 1.3, fy: 453, Y: 1262 },
    box: { s: 2.0, fy: 782, Y: 1400 },
    chat: { s: 2.0, fy: 215, Y: 1060 },
  } : {
    all: { s: 1.1, fy: 453, Y: 540 },     // the whole phone
    box: { s: 1.65, fy: 790, Y: 660 },    // close on the text box while you speak
    chat: { s: 1.65, fy: 215, Y: 520 },   // close on the conversation while the answer comes and is read out
  };
  const CX = V ? 540 : 960;
  const mix = (a, b, p) => ({ s: lerp(a.s, b.s, p), fy: lerp(a.fy, b.fy, p), Y: lerp(a.Y, b.Y, p) });
  function cameraA(t) {
    if (t < 1.0) return VIEW.all;
    if (t < 5.0) return mix(VIEW.all, VIEW.box, prog(t, 1.0, 1.75, E.inOutCubic));
    if (t < 14.9) return mix(VIEW.box, VIEW.chat, prog(t, 5.0, 5.9, E.inOutCubic));
    return mix(VIEW.chat, VIEW.all, prog(t, 14.9, 15.7, E.inOutCubic));
  }

  // the waveform of a mood sample: newest on the right
  const wv = $('#wave'), wx = wv.getContext('2d');
  const BARS = 56, BW = 16, GAP = (1640 - BARS * BW) / (BARS - 1);
  function drawWave(t) {
    wx.clearRect(0, 0, 1640, 380);
    wx.fillStyle = '#B4232A';
    for (let i = 0; i < BARS; i++) {
      const tb = t - (BARS - 1 - i) / 30;
      let v = 0;
      for (const [k, t0, len] of MOODS) if (tb >= t0 && tb < t0 + len) v = window.ENV[k][Math.floor((tb - t0) * 60)] / 100 || 0;
      const h = Math.max(BW, v * 360);
      const x = i * (BW + GAP), y = 190 - h / 2;
      wx.globalAlpha = 0.35 + 0.65 * Math.min(1, v * 3);
      wx.beginPath(); wx.roundRect(x, y, BW, h, BW / 2); wx.fill();
    }
    wx.globalAlpha = 1;
  }

  window.renderAt = function (tv) {
    const t = tv > CUT_AT ? tv + CUT : tv;
    // backgrounds
    const paper = Math.min(prog(t, 20.75, 21.35, E.inOutCubic), 1 - prog(t, 56.8, 57.4, E.inOutCubic));
    const dark = Math.min(prog(t, 56.8, 57.4, E.inOutCubic), 1 - prog(t, 64.6, 65.2, E.inOutCubic));
    show($('#bgPaper'), paper);
    show($('#bgDark'), dark);
    show($('#black'), prog(t, 70.5, 71.5, E.inOutCubic));
    if (V) {
      const lit = 1 - prog(t, 70.5, 71.5, E.inOutCubic);
      show($('#brandP'), paper * lit);
      show($('#brandD'), dark * lit);
      show($('#brandR'), Math.max(0, 1 - paper - dark) * lit);
      show($('#curtain'), t < 16.9 ? Math.min(prog(t, 1.0, 1.35), 1 - prog(t, 15.25, 15.7)) : 0);   // only while the camera is close
    }

    // phone
    if (t < 16.9) {
      const v = cameraA(t);
      const drift = prog(t, 5.9, 14.9, E.inOutCubic) * (1 - prog(t, 14.9, 15.7, E.inOutCubic));
      const s = v.s * (1 + drift * 0.025);
      const enter = prog(t, 0, 0.8, E.outCubic), leave = prog(t, 16.1, 16.8, E.inOutCubic);
      const y = v.Y - (v.fy - 453) * s + (1 - enter) * 70 + leave * 160;
      phoneAt(CX, y, s * (0.96 + enter * 0.04), enter * (1 - leave));
    } else if (t > 26.2 && t < 43.6) {
      const enter = prog(t, 26.3, 27.1, E.outCubic), leave = prog(t, 42.9, 43.5, E.inOutCubic);
      if (V) phoneAt(540, 1290 + (1 - enter) * 220 + leave * 160, 1.35, enter * (1 - leave));
      else phoneAt(1340 + (1 - enter) * 160 + leave * 120, 540, 1.1, enter * (1 - leave));
    } else if (t > 50.3 && t < 57.3) {
      const enter = prog(t, 50.4, 51.2, E.outCubic), leave = prog(t, 56.6, 57.2, E.inOutCubic);
      if (V) phoneAt(540, 1290 + (1 - enter) * 220 + leave * 160, 1.35, enter * (1 - leave));
      else phoneAt(1340 + (1 - enter) * 160 + leave * 60, 540, 1.1, enter * (1 - leave));
    } else show($('#phone'), 0);
    if ($('#phone').style.visibility === 'visible') {
      drawScreen(t);
      setStatus(t > 26.2 && t < 43.6 ? 'plane' : 'normal');
      let tp = null;
      for (const x of taps) if (t >= x[0] && t < x[0] + 0.45) tp = x;
      if (tp) {
        const p = (t - tp[0]) / 0.45;
        css($('#tap'), { left: tp[1] + 'px', top: tp[2] + 'px', transform: `scale(${0.7 + p * 0.6})` });
        show($('#tap'), p < 0.35 ? 1 : 1 - (p - 0.35) / 0.65);
      } else show($('#tap'), 0);
    }

    // A: captions
    // (vertical: the question and the answer share one place, so the question gives way to the answer)
    const qo = Math.min(prog(t, 1.15, 1.6), 1 - (V ? prog(t, 6.75, 7.05, E.inOutCubic) : prog(t, 15.6, 16.1, E.inOutCubic)));
    show($('#qL'), qo, { transform: `translateY(${(1 - prog(t, 1.15, 1.8)) * 16}px)` });
    revealWords(qWords, prog(t, 1.65, 3.75, E.linear));
    show($('#qEn'), prog(t, 3.5, 4.1));
    const ao = Math.min(prog(t, 7.1, 7.6), 1 - prog(t, 15.6, 16.1, E.inOutCubic));
    show($('#aR'), ao, { transform: `translateY(${(1 - prog(t, 7.1, 7.8)) * 16}px)` });
    revealWords(a1Words, prog(t, 7.35, 10.8, E.linear));
    revealWords(a2Words, prog(t, 11.05, 14.6, E.linear));
    css($('#a1'), { opacity: t > 10.95 ? 1 - 0.45 * prog(t, 10.95, 11.35) : 1 });
    show($('#aCredit'), prog(t, 8.2, 8.9));

    // B: title
    const ti = prog(t, 16.6, 17.3, E.outCubic), to = prog(t, 20.6, 21.0, E.inOutCubic);
    show($('#title'), ti * (1 - to), { transform: `translateY(${(1 - ti) * 30 - to * 20}px)` });
    show($('#tSub'), prog(t, 17.4, 18.1));

    // C: what it does
    const cOut = prog(t, 25.9, 26.3, E.inOutCubic), cIn = prog(t, 21.4, 22.1, E.outCubic);
    show($('#f3'), Math.min(cIn, 1 - cOut), { transform: `translateY(${-cOut * 20}px)` });
    [['#col1', 22.3], ['#col2', 23.1], ['#col3', 23.9]].forEach(([id, t0]) => {
      const p = prog(t, t0, t0 + 0.7, E.outCubic);
      show($(id), p * (1 - cOut), { transform: `translateY(${(1 - p) * 30}px)` });   // children set their own visibility
    });

    // D: transcribe, then read aloud
    const tIn = prog(t, 26.5, 27.2, E.outCubic), tOut = prog(t, 33.95, 34.3, E.inOutCubic);
    show($('#featT'), tIn * (1 - tOut), { transform: `translateY(${(1 - tIn) * 24}px)` });
    const rIn = prog(t, 34.4, 35.1, E.outCubic), rOut = prog(t, 42.9, 43.3, E.inOutCubic);
    show($('#featR'), rIn * (1 - rOut), { transform: `translateY(${(1 - rIn) * 24}px)` });
    show($('#offBox'), Math.min(prog(t, 27.0, 27.5), 1 - rOut));
    const readAloud = t >= 34.2;
    $('#chipR').style.display = readAloud ? '' : 'none';
    const offEn = $('#offEn');
    if (!readAloud) { offEn.textContent = OFF_T; css(offEn, { opacity: Math.min(prog(t, 32.75, 33.25), 1 - prog(t, 33.9, 34.2)) }); }
    else { offEn.textContent = OFF_R; css(offEn, { opacity: prog(t, HAPPY_T, HAPPY_T + 0.5) }); }
    const credit = Math.min(prog(t, 32.9, 33.4), 1 - prog(t, 33.9, 34.25));
    show($('#offCredit'), credit);
    if (V) css($('#featT .sub'), { opacity: 1 - prog(t, 32.6, 32.9) });   // the credit takes the line's place

    // moods
    const mIn = prog(t, 43.6, 44.3, E.outCubic), mOut = prog(t, 50.0, 50.4, E.inOutCubic);
    show($('#featM'), mIn * (1 - mOut), { transform: `translateY(${(1 - mIn) * 24}px)` });
    show($('#moodLine'), Math.min(prog(t, 44.3, 44.8), 1 - mOut));
    show($('#moodR'), Math.min(prog(t, 44.8, 45.2), 1 - mOut));
    MOODS.forEach(([k, t0], i) => {
      const next = MOODS[i + 1] ? MOODS[i + 1][1] : 99;
      const pin = prog(t, t0 - 0.35, t0 + 0.1, E.outCubic), pout = prog(t, next - 0.5, next - 0.2, E.inOutCubic);
      show($('#mw' + i), pin * (1 - pout) * (1 - mOut), { transform: `translateY(${(1 - pin) * 40 - pout * 40}px)` });
    });
    if (t > 44.7 && t < 50.5) drawWave(t);

    // E: key, chats
    const e1In = prog(t, 50.6, 51.25, E.outCubic), e1Out = prog(t, 53.4, 53.75, E.inOutCubic);
    show($('#featE1'), e1In * (1 - e1Out), { transform: `translateY(${(1 - e1In) * 24}px)` });
    const e2In = prog(t, 53.85, 54.5, E.outCubic), e2Out = prog(t, 56.6, 57.0, E.inOutCubic);
    show($('#featE2'), e2In * (1 - e2Out), { transform: `translateY(${(1 - e2In) * 24}px)` });

    // F: how it works
    const fOut = prog(t, 64.4, 64.8, E.inOutCubic);
    show($('#how'), Math.min(prog(t, 57.7, 58.3), 1 - fOut));
    show($('#cards'), 1 - fOut);
    [['#c1', 58.3], ['#ar1', 58.8], ['#c2', 59.0], ['#ar2', 59.5], ['#c3', 59.7]].forEach(([id, t0]) => {
      const p = prog(t, t0, t0 + 0.6, E.outCubic);
      show($(id), p * (1 - fOut), { transform: `translateY(${(1 - p) * 26}px)` });
    });
    show($('#howNote'), Math.min(prog(t, 60.7, 61.3), 1 - fOut));

    // G: end
    const gi = prog(t, 65.2, 65.9, E.outCubic);
    show($('#end'), gi, { transform: `translateY(${(1 - gi) * 30}px)` });
    show($('#eSoon'), prog(t, 66.2, 66.9));
    const bi = prog(t, 66.7, 67.4, E.outCubic);
    show($('#badges'), bi, { transform: `translateY(${(1 - bi) * 16}px)` });
  };
})();
