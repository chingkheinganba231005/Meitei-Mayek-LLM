// MeiteiLon Assistant trailer: every frame is a pure function of t (seconds).
(function () {
  const { clamp, lerp, E, prog, window: win, $, css, show, splitWords, revealWords } = K;
  const DUR = 70;
  window.DURATION = DUR;
  const F = window.FRAMES;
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
  put(15.4, 'a6_done', 0.25);
  const VOICE = { q: 1.05, a1: 7.35, a2: 11.2 };

  // C. moods
  put(21.0, 'm1_clear', 0);
  const MOODS = [['sad', 23.4, 465], ['surprised', 26.1, 513], ['angry', 28.85, 563], ['story', 31.4, 320]];
  MOODS.forEach(([k, t, y]) => { tap(t - 0.05, 195, y); put(t, `m2_${k}_making`, 0.1); put(t + 0.35, `m3_${k}_on`, 0.12); });

  // D. transcribe (recording 35.65-39.65), then read aloud
  put(34.8, 't0_empty', 0.3);
  tap(35.55, 194, 708);
  for (let k = 0; k <= 14; k++) put(35.65 + at('t1_rec_' + pad(k)) - at('t1_rec_00'), 't1_rec_' + pad(k), k ? 0 : 0.12);
  tap(39.75, 194, 708);
  [39.85, 40.1, 40.35].forEach((t, i) => put(t, 't2_hear_' + i, i ? 0.05 : 0.12));
  put(40.6, 't3_done', 0.3);
  put(42.3, 'r0_empty', 0.3);
  tap(42.85, 195, 240);
  put(42.95, 'r1_keypad', 0.18);
  const TYPE0 = 43.3, TYPE_STEP = 0.14;
  for (let i = 1; i <= 14; i++) put(TYPE0 + (i - 1) * TYPE_STEP, 'r2_type_' + pad(i), 0);
  tap(45.85, 353, 815);
  put(45.95, 'r3_typed', 0.2);
  tap(46.45, 195, 534);
  put(46.55, 'r4_ready', 0.1);
  put(46.85, 'r5_speaking', 0.1);
  put(48.75, 'r6_done', 0.2);

  // E. the free key, then chats
  put(49.9, 'k1_steps', 0.35);
  put(52.9, 'c0_chats', 0.35);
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
  const OFF_R = '“My mother is cooking rice.”';

  // ---------------------------------------------------------------- the sound cues (for score.py)
  const tickT = taps.map(x => x[0] + 0.05);
  const keyT = [];
  for (let i = 1; i <= 14; i++) keyT.push(TYPE0 + (i - 1) * TYPE_STEP - 0.03);
  window.CUES = {
    duration: DUR, bpm: 84, key: 'F', mood: 'light', fade_out: 3.5,
    sections: [[0, 16.2, 'quiet'], [16.2, 21.0, 'lift'], [21.0, 56.0, 'demo'], [56.0, 63.6, 'lift'], [63.6, DUR, 'end']],
    whoosh: [16.15, 21.0, 34.6, 49.75, 56.0, 63.6],
    tick: tickT, keys: keyT,
    voice: {
      q: VOICE.q, a1: VOICE.a1, a2: VOICE.a2,
      sad: 23.8, surprised: 26.5, angry: 29.25, story: 31.8,
      transcribe: 35.65, happy: 46.9,
    },
  };

  // ---------------------------------------------------------------- one frame
  function phoneAt(x, y, s, o) {
    css($('#phone'), { transform: `translate(${x - 206}px, ${y - 453}px) scale(${s})` });
    show($('#phone'), o);
  }

  window.renderAt = function (t) {
    // backgrounds
    const paper = Math.min(prog(t, 20.75, 21.35, E.inOutCubic), 1 - prog(t, 55.7, 56.3, E.inOutCubic));
    const dark = Math.min(prog(t, 55.7, 56.3, E.inOutCubic), 1 - prog(t, 63.3, 63.9, E.inOutCubic));
    show($('#bgPaper'), paper);
    show($('#bgDark'), dark);
    show($('#black'), prog(t, 69.0, 70.0, E.inOutCubic));

    // phone
    if (t < 16.9) {
      // big enough to read; once the answer starts, the camera moves in on the conversation
      const enter = prog(t, 0, 0.8, E.outCubic), leave = prog(t, 16.0, 16.75, E.inOutCubic);
      const zoom = prog(t, 5.0, 6.3, E.inOutCubic), drift = prog(t, 6.3, 15.6, E.inOutCubic);
      const s = lerp(1.1, 1.46, zoom) * (1 + drift * 0.03);
      const y = lerp(540, 930, zoom) + (1 - enter) * 70 + leave * 160;
      phoneAt(960, y, s * (0.96 + enter * 0.04), enter * (1 - leave));
    } else if (t > 20.9 && t < 56.4) {
      const enter = prog(t, 21.15, 21.95, E.outCubic), leave = prog(t, 55.5, 56.1, E.inOutCubic);
      phoneAt(1340 + (1 - enter) * 160 + leave * 60, 540, 1.1, enter * (1 - leave));
    } else show($('#phone'), 0);
    if ($('#phone').style.visibility === 'visible') {
      drawScreen(t);
      setStatus(t > 34.6 && t < 49.75 ? 'plane' : 'normal');
      let tp = null;
      for (const x of taps) if (t >= x[0] && t < x[0] + 0.45) tp = x;
      if (tp) {
        const p = (t - tp[0]) / 0.45;
        css($('#tap'), { left: tp[1] + 'px', top: tp[2] + 'px', transform: `scale(${0.7 + p * 0.6})` });
        show($('#tap'), p < 0.35 ? 1 : 1 - (p - 0.35) / 0.65);
      } else show($('#tap'), 0);
    }

    // A: captions
    const qo = Math.min(prog(t, 1.15, 1.6), 1 - prog(t, 15.6, 16.1, E.inOutCubic));
    show($('#qL'), qo, { transform: `translateY(${(1 - prog(t, 1.15, 1.8)) * 16}px)` });
    revealWords(qWords, prog(t, 1.65, 3.75, E.linear));
    show($('#qEn'), prog(t, 3.5, 4.1));
    const ao = Math.min(prog(t, 7.1, 7.6), 1 - prog(t, 15.6, 16.1, E.inOutCubic));
    show($('#aR'), ao, { transform: `translateY(${(1 - prog(t, 7.1, 7.8)) * 16}px)` });
    revealWords(a1Words, prog(t, 7.35, 10.9, E.linear));
    revealWords(a2Words, prog(t, 11.2, 15.0, E.linear));
    css($('#a1'), { opacity: t > 11.1 ? 1 - 0.45 * prog(t, 11.1, 11.5) : 1 });
    show($('#aCredit'), prog(t, 8.2, 8.9));

    // B: title
    const ti = prog(t, 16.6, 17.3, E.outCubic), to = prog(t, 20.6, 21.0, E.inOutCubic);
    show($('#title'), ti * (1 - to), { transform: `translateY(${(1 - ti) * 30 - to * 20}px)` });
    show($('#tSub'), prog(t, 17.4, 18.1));

    // C: moods
    const cIn = prog(t, 21.5, 22.2, E.outCubic), cOut = prog(t, 34.2, 34.6, E.inOutCubic);
    show($('#featC'), cIn * (1 - cOut), { transform: `translateY(${(1 - cIn) * 24}px)` });
    show($('#moodBox'), Math.min(prog(t, 22.8, 23.3), 1 - cOut));
    MOODS.forEach(([k, t0], i) => {
      const next = MOODS[i + 1] ? MOODS[i + 1][1] : 34.4;
      const pin = prog(t, t0 + 0.05, t0 + 0.5, E.outCubic), pout = prog(t, next - 0.1, next + 0.25, E.inOutCubic);
      show($('#mw' + i), pin * (1 - pout), { transform: `translateY(${(1 - pin) * 40 - pout * 40}px)` });
    });

    // D: offline
    const dIn = prog(t, 34.8, 35.5, E.outCubic), dOut = prog(t, 49.3, 49.7, E.inOutCubic);
    show($('#featD'), dIn * (1 - dOut), { transform: `translateY(${(1 - dIn) * 24}px)` });
    show($('#offBox'), Math.min(prog(t, 35.2, 35.7), 1 - dOut));
    const readAloud = t >= 42.3;
    $('#chipT').style.display = readAloud ? 'none' : '';
    $('#chipR').style.display = readAloud ? '' : 'none';
    const offEn = $('#offEn');
    if (!readAloud) { offEn.textContent = OFF_T; css(offEn, { opacity: Math.min(prog(t, 40.75, 41.25), 1 - prog(t, 41.9, 42.25)) }); }
    else { offEn.textContent = OFF_R; css(offEn, { opacity: prog(t, 46.9, 47.4) }); }
    show($('#offCredit'), Math.min(prog(t, 40.9, 41.4), 1 - prog(t, 41.95, 42.3)));

    // E: key, chats
    const e1In = prog(t, 49.95, 50.6, E.outCubic), e1Out = prog(t, 52.6, 52.95, E.inOutCubic);
    show($('#featE1'), e1In * (1 - e1Out), { transform: `translateY(${(1 - e1In) * 24}px)` });
    const e2In = prog(t, 53.05, 53.7, E.outCubic), e2Out = prog(t, 55.5, 55.9, E.inOutCubic);
    show($('#featE2'), e2In * (1 - e2Out), { transform: `translateY(${(1 - e2In) * 24}px)` });

    // F: how it works
    const fOut = prog(t, 63.1, 63.5, E.inOutCubic);
    show($('#how'), Math.min(prog(t, 56.4, 57.0), 1 - fOut));
    show($('#cards'), 1 - fOut);
    [['#c1', 57.0], ['#ar1', 57.5], ['#c2', 57.7], ['#ar2', 58.2], ['#c3', 58.4]].forEach(([id, t0]) => {
      const p = prog(t, t0, t0 + 0.6, E.outCubic);
      show($(id), p * (1 - fOut), { transform: `translateY(${(1 - p) * 26}px)` });
    });
    show($('#howNote'), Math.min(prog(t, 59.4, 60.0), 1 - fOut));

    // G: end
    const gi = prog(t, 63.9, 64.6, E.outCubic);
    show($('#end'), gi, { transform: `translateY(${(1 - gi) * 30}px)` });
    show($('#eSoon'), prog(t, 64.9, 65.6));
  };
})();
