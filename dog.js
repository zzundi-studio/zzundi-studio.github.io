// 강아지: 64x32 도트를 canvas에 정수 배율로 그림. 움직임은 전부 1도트 단위라 픽셀이 안 깨짐
(() => {
  const ART = [
    '.....................oooooooooo.................................',
    '.................ooooooooooooooooo..............................',
    '.................oooopcccccccccoooo.............................',
    '..............oooocccccccccccccccgooo...........................',
    '............ooollllccccccccccccpllllooo.........................',
    '...........oooolllpcccccccccccmllllllooooooooooooo..............',
    '.........ooolllllpcccccccccmmmmmllllllooooooooooooooo...........',
    '.........ogllllllccccccccccmmmmmmmmlllloollllllllgoooo..........',
    '........oglllmmpcccccccccmmmmmmmmmmmmlllollllllllllloooo........',
    '.......onlllmmmmccccccccmmmmmmmmmmmmmmlllogmmmmmlllllgooo.......',
    '.....ooolllmdmmmccccccccmmmmmmmmmmmmmmmlloonmmmmmmmllllloo......',
    '.....oollmmmommmmcccccccmmmmmmmmmdmmmmmmllonmmmmmmmlllllloo.....',
    '....oollmmmngmmmmccccccmmmmmmmmmmdmmmmmmmllogmmmmmmmmmlllnoo....',
    '...oollmmmoommmmmmcccccmmmmmmmmmmommmmmmmmloonmmmmmmmmmmllooo...',
    '..oollmmmmoommmmmmcccccmmmmmmmmmmommmmmmmmmmoommmmmmmmmmllloo...',
    '..oollmmmogmmmmmmmcccccmmmmmmmmmmogmmmmmmmmmlnmmmmmmmmmmmllooo..',
    '..ogmmmmmogmmmmmmmcccccmmmmmmmmmmogdmmmmmmmmmlogmmmmmmmmmmlloo..',
    'oogmmmmmdogmmmmmmmcccccmmmmmmmmmmoodmmmmmmmmmmogmmmmmmmmmmmllo..',
    'oommmmmddomngmmggmcccccmggmmmmgnmmoddmmmmmmmmmommmmmmmmmmmmmmo..',
    'oodmmmddoognoooonpcccccpooooooonmmodddmmmmmmmdommcccccccmmmmmoo.',
    'ooddddddoommnoogcccccccccnoooogmmmoodddmmmmddoomcccccccccpmmmgoo',
    'oooddddooomlccccccnnnnnccccccplmmmdooddddddddoocccccccccccmmmmoo',
    '.oodddooooocccccccnnnnnccccccccooooooddddddgoopcccccccccccmmmmoo',
    '..oooongggpopcccccnnnnncccccpoogggggoodddddooppccccppccccccmmmoo',
    '...oogccccccogccccpnnncccccpogpccccccgoooooppppccppppccccccppmoo',
    '..oooccccccccgpccccnnpccccnogcccccccccnnonnpppppppppccccccccppoo',
    '..opccccccccccgoccpppppcccooccccccccccppopppppppppcccccccccpppoo',
    '..opccppccppccgopppcccppppooccppccppccppopppppppppccccccccppppoo',
    '..oppcppccppccgoppcccccccpooccppccppccppopppppppppppccccpppppooo',
    '..ooppppccpppgoooggggggggoooopppccppppooopppppppppppcccgpppoooo.',
    '..ooonppnnppnoooooooooooooooonppnnppnnoooooooooooooooooooooooo..',
    '...ooooooooooo..............ooooooooooo..................ooo....',
  ];
  const PAL = { o: '#070219', n: '#1e1224', c: '#fde7da', p: '#f0b4ac', l: '#fcbb83', m: '#f9a568', d: '#e47f53', g: '#c89266' };
  const OX = 2, OY = 12, TICK = 100, BREATH = 32; // 숨 한 번 = 3.2초
  const cv = document.querySelector('.dog'), ctx = cv.getContext('2d');
  // 부위 마스크 (도트 좌표)
  const earEdge = [40, 40, 41, 42, 42, 43, 44, 45, 45, 46, 46, 46, 46, 46, 45, 44]; // 7~22행에서 오른쪽 귀 끝 열
  const inEar = (x, y) => y >= 8 && y <= 22 && x >= 33 && x <= earEdge[y - 7];
  const inBody = (x, y) => y >= 5 && y <= 26 && x > (y < 7 ? 37 : y <= 22 ? earEdge[y - 7] : 41);
  const inPawL = (x, y) => y >= 23 && x >= 2 && x <= 15;
  const inPawR = (x, y) => y >= 23 && x >= 26 && x <= 40;
  const Z = ['####', '...#', '..#.', '.#..', '####'];
  const HEART = ['.#.#.', '#####', '#####', '.###.', '..#..'];
  // 깬 눈: 감은 눈 줄(o·n·g)을 털로 덮고 그 자리에 뜬 눈(아래 끝을 20행에 맞춤). # 눈동자, * 반짝, + 아래 비친 빛.
  // 볼에 분홍, 하트 띄울 때는 웃는 눈(^^). look은 커서 쪽으로 1도트
  const EYE = ['.###.', '#*###', '####+', '.##.'];
  const EYE_C = { '#': PAL.n, '*': '#ffffff', '+': '#8f7aa8' };
  const HAPPY = ['.##.', '#..#'];
  const BLUSH = [[10, 21], [11, 21], [30, 21], [31, 21]];
  const shut = (x, y) => y >= 18 && y <= 20 && ((x >= 11 && x <= 16) || (x >= 24 && x <= 31)) && 'ong'.includes(ART[y][x]);
  const MARK = { '!': ['#', '#', '#', '.', '#'], '?': ['###', '..#', '.##', '...', '.#.'] };
  const st = { t: 0, ear: 0, pawL: 0, pawR: 0, popAt: -1, noBubbleUntil: 0, gx: 0, gy: 0, hearts: [], awake: 0, look: 0, sleepAt: 0, mark: '', markAt: -99, happyUntil: 0 };
  let G = 1; // 1이면 몸 전체 흔들림(gx, gy) 적용
  const px = (x, y, c, a = 1) => { ctx.globalAlpha = a; ctx.fillStyle = c; ctx.fillRect(OX + x + G * st.gx, OY + y + G * st.gy, 1, 1); };
  const draw = (mask, dy) => {
    for (let y = 0; y < ART.length; y++) for (let x = 0; x < ART[y].length; x++) {
      const k = ART[y][x];
      if (k !== '.' && (!mask || mask(x, y))) px(x, y + dy, PAL[k]);
    }
  };
  function frame() {
    const t = st.t, ph = t % BREATH;
    ctx.clearRect(0, 0, cv.width, cv.height);
    G = 1;
    draw(null, 0);
    if (ph >= 10 && ph < 24) draw(inBody, -1); // 들숨: 등이 1도트 솟음
    if (st.ear) draw(inEar, -1);
    if (st.pawL) draw(inPawL, -1);
    if (st.pawR) draw(inPawR, -1);
    // 콧물풍선: 숨에 맞춰 반지름 0~3
    const r = Math.round(3 * Math.sin(Math.PI * ph / BREATH)), cx = 25, cy = 24;
    if (st.awake) {
      for (let y = 18; y <= 20; y++) for (let x = 11; x <= 31; x++) if (shut(x, y)) px(x, y, PAL.m);
      const happy = t < st.happyUntil, eye = happy ? HAPPY : EYE, look = happy ? 0 : st.look;
      const y0 = happy ? 18 : 21 - eye.length, dx = Math.floor((4 - eye[0].length) / 2);
      for (const ex of [12, 25]) eye.forEach((row, yy) => [...row].forEach((c, xx) => c !== '.' && px(ex + dx + look + xx, y0 + yy, EYE_C[c] || PAL.n)));
      for (const [x, y] of BLUSH) px(x, y, '#ff8c96', 0.85);
    }
    if (!st.awake && t >= st.noBubbleUntil && r > 0) {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const d = Math.hypot(dx, dy);
        if (d < r - 0.5) px(cx + dx, cy + dy, '#bfe3ff', 0.35);
        else if (d < r + 0.5) px(cx + dx, cy + dy, '#d6ecff', 0.9);
      }
      if (r >= 2) px(cx - 1, cy - 1, '#ffffff');
    }
    if (st.popAt >= 0 && t - st.popAt < 3) { // 팡: 물방울 4개가 퍼짐
      const k = 3 + (t - st.popAt);
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) px(cx + dx * k, cy + dy * k, '#d6ecff', 1 - (t - st.popAt) * 0.3);
    }
    G = 0;
    // 하트: 위로 떠오르며 흐려짐
    st.hearts = st.hearts.filter(h => t - h.t < 14);
    for (const h of st.hearts) {
      const s = t - h.t, a = s < 8 ? 1 : (14 - s) / 6;
      HEART.forEach((row, yy) => [...row].forEach((c, xx) => c === '#' && px(h.x + xx + (s % 4 === 3 ? 1 : 0), h.y - (s >> 1) + yy, '#ff8fa3', a)));
    }
    // 깰 때 머리 위 !(목록) ?(만드는 중 줄). 1.2초 뒤 사라짐
    if (st.mark && t - st.markAt < 12) MARK[st.mark].forEach((row, yy) => [...row].forEach((c, xx) => c === '#' && px(24 + xx, -8 + yy - (t - st.markAt < 2 ? 1 : 0), '#f2efe8')));
    // z: 3개가 시차를 두고 오른쪽 위로 1도트씩
    for (let i = 0; i < 3 && !st.awake; i++) {
      const s = (t + i * 12) % 36; if (s >= 18) continue;
      const a = s < 12 ? 0.6 : 0.6 * (18 - s) / 6, zx = 30 + (s >> 2), zy = -4 - (s >> 1);
      Z.forEach((row, yy) => [...row].forEach((c, xx) => c === '#' && px(zx + xx, zy + yy, '#f2efe8', a)));
    }
    ctx.globalAlpha = 1;
  }
  frame();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const queue = []; // [틱, 동작]
  const at = (dt, f) => queue.push([st.t + dt, f]);
  const acts = {
    twitch() { [0, 2].forEach(d => { at(d, () => st.ear = 1); at(d + 1, () => st.ear = 0); }); },
    paddle() {
      for (let i = 0; i < 6; i++) { const k = i % 2 ? 'pawR' : 'pawL'; at(i, () => st[k] = 1); at(i + 1, () => st[k] = 0); }
    },
    pop() {
      if (st.t < st.noBubbleUntil) return;
      const peak = (BREATH / 2 - st.t % BREATH + BREATH) % BREATH; // 가장 클 때 터짐
      at(peak, () => { st.popAt = st.t; st.noBubbleUntil = st.t - st.t % BREATH + BREATH * 2; acts.twitch(); });
    },
  };
  // 늘 자고, 가끔 잠깐만 눈을 떴다 감는다(실눈 뜨기). 뜬 동안 눈은 커서 쪽으로 1도트
  const peek = (mark, ticks) => {
    if (!st.awake) { st.awake = 1; st.popAt = st.t; acts.twitch(); }
    if (mark) { st.mark = mark; st.markAt = st.t; }
    st.sleepAt = Math.max(st.sleepAt, st.t + ticks);
  };
  const sleep = () => {
    st.awake = 0; st.look = 0;
    st.noBubbleUntil = st.t - st.t % BREATH + BREATH * 2;
  };
  // 목록 줄에 새로 올리면 머리 위에 !(??? 줄은 ?)를 띄우며 잠깐 눈을 뜬다
  let row = null;
  document.addEventListener('mouseover', e => {
    const tr = e.target.closest && e.target.closest('tbody tr');
    if (tr === row) return;
    row = tr;
    if (tr) peek(tr.classList.contains('next') ? '?' : '!', 10);
  });
  document.addEventListener('mousemove', e => {
    const b = cv.getBoundingClientRect();
    st.look = e.clientX < b.left + b.width * 0.2 ? -1 : e.clientX > b.left + b.width * 0.5 ? 1 : 0;
  });
  // 누르면: 움찔(몸 1도트 튐 + 귀·앞발 + 풍선 팡). 빠르게 세 번이면 뒤척이다 하트
  let taps = [];
  cv.addEventListener('click', () => {
    const now = st.t;
    peek('', 10);
    taps = taps.filter(x => now - x < 15).concat(now);
    st.gy = -1; st.pawL = st.pawR = 1;
    at(1, () => { st.gy = 0; st.pawL = st.pawR = 0; });
    acts.twitch();
    if (now >= st.noBubbleUntil && Math.round(3 * Math.sin(Math.PI * (now % BREATH) / BREATH)) > 0) {
      st.popAt = now; st.noBubbleUntil = now - now % BREATH + BREATH * 2;
    }
    if (taps.length >= 3) {
      taps = [];
      [1, -1, 1, -1, 0].forEach((v, i) => at(2 + i, () => st.gx = v));
      peek('', 22); st.happyUntil = st.t + 22;
      at(7, () => st.hearts.push({ t: st.t, x: 26 + (Math.random() * 6 | 0), y: -1 }));
      at(10, () => st.hearts.push({ t: st.t, x: 16 + (Math.random() * 6 | 0), y: 1 }));
    }
    frame();
  });
  const pool = ['twitch', 'twitch', 'paddle', 'paddle', 'pop'];
  let next = 30, nextPeek = 200; // 실눈은 처음 20초 뒤, 그다음 25~50초마다
  setInterval(() => {
    if (document.hidden) return;
    st.t++;
    for (let i = queue.length - 1; i >= 0; i--) if (queue[i][0] <= st.t) queue.splice(i, 1)[0][1]();
    if (st.t >= next) { acts[pool[Math.random() * pool.length | 0]](); next = st.t + 30 + (Math.random() * 50 | 0); }
    if (st.awake && st.t >= st.sleepAt) sleep();
    if (st.t >= nextPeek) { peek('', 8); nextPeek = st.t + 250 + (Math.random() * 250 | 0); }
    frame();
  }, TICK);
})();
