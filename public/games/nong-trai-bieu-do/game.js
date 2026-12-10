// LEVELS-START (scripts/check-levels.mjs đọc đoạn này để kiểm tra từng màn)
// chart: 'tranh' (biểu đồ tranh) hoặc 'cot' (biểu đồ cột). scale: mỗi hình / mỗi ô ứng với mấy con.
// read: true = biểu đồ vẽ sẵn (số con quá nhiều để đếm), bé chỉ đọc và trả lời.
// Câu hỏi: most, least, count (a), diff (a nhiều hơn b bao nhiêu), total, avg (trung bình mỗi loại).
const ANIMALS = {
  cow: ['🐄', 'Bò'], chicken: ['🐔', 'Gà'], pig: ['🐖', 'Lợn'], duck: ['🦆', 'Vịt'],
  rabbit: ['🐇', 'Thỏ'], sheep: ['🐑', 'Cừu'], horse: ['🐎', 'Ngựa'],
};

const LEVELS = [
  { name: 'Biểu đồ tranh', chart: 'tranh', scale: 1, counts: { cow: 3, chicken: 5, pig: 2 },
    questions: [{ q: 'most' }, { q: 'count', a: 'chicken' }, { q: 'diff', a: 'chicken', b: 'pig' }],
    tip: 'Đếm từng loại con vật (chạm vào con đã đếm), rồi bấm ➕ để vẽ biểu đồ tranh.' },
  { name: 'Bốn loại con vật', chart: 'tranh', scale: 1, counts: { duck: 4, rabbit: 6, sheep: 3, cow: 5 },
    questions: [{ q: 'least' }, { q: 'total' }, { q: 'diff', a: 'rabbit', b: 'duck' }],
    tip: 'Bốn loại con vật! Đếm cẩn thận để không bỏ sót con nào.' },
  { name: 'Biểu đồ cột', chart: 'cot', scale: 1, counts: { chicken: 7, duck: 4, pig: 5 },
    questions: [{ q: 'most' }, { q: 'diff', a: 'chicken', b: 'duck' }, { q: 'total' }],
    tip: 'Biểu đồ cột: cột càng cao thì càng nhiều con. Bấm ➕ để nâng cột lên.' },
  { name: 'Mỗi hình 2 con', chart: 'tranh', scale: 2, counts: { chicken: 8, duck: 6, rabbit: 4 },
    questions: [{ q: 'count', a: 'duck' }, { q: 'diff', a: 'chicken', b: 'rabbit' }, { q: 'total' }],
    tip: 'Mỗi hình bây giờ ứng với 2 con! 8 con gà thì vẽ 4 hình.' },
  { name: 'Mỗi ô cột 2 con', chart: 'cot', scale: 2, counts: { cow: 6, sheep: 10, pig: 4, horse: 8 },
    questions: [{ q: 'most' }, { q: 'least' }, { q: 'diff', a: 'sheep', b: 'pig' }, { q: 'total' }],
    tip: 'Mỗi lần bấm ➕, cột cao thêm 2 con. Nhìn số bên trái để biết cột cao bao nhiêu.' },
  { name: 'Đọc biểu đồ', chart: 'cot', scale: 5, read: true, counts: { chicken: 35, duck: 20, rabbit: 15, cow: 10 },
    questions: [{ q: 'most' }, { q: 'count', a: 'rabbit' }, { q: 'diff', a: 'chicken', b: 'duck' }, { q: 'total' }],
    tip: 'Trang trại lớn quá, không đếm nổi! Bác nông dân đã vẽ biểu đồ, bé đọc và trả lời nhé.' },
  { name: 'Trung bình cộng', chart: 'cot', scale: 10, read: true, counts: { pig: 40, cow: 30, chicken: 50, duck: 20 },
    questions: [{ q: 'least' }, { q: 'diff', a: 'chicken', b: 'cow' }, { q: 'total' }, { q: 'avg' }],
    tip: 'Trung bình = tổng số con chia cho số loại con vật.' },
  { name: 'Tự vẽ, tính trung bình', chart: 'cot', scale: 1, counts: { pig: 6, cow: 4, sheep: 8 },
    questions: [{ q: 'least' }, { q: 'total' }, { q: 'avg' }, { q: 'diff', a: 'sheep', b: 'cow' }],
    tip: 'Màn cuối: tự đếm, tự vẽ biểu đồ cột, rồi tính trung bình!' },
];

const nameOf = (k) => ANIMALS[k][1].toLowerCase();
const total = (counts) => Object.values(counts).reduce((s, v) => s + v, 0);

function questionText(level, q) {
  const kinds = Object.keys(level.counts);
  return {
    most: 'Con vật nào nhiều nhất?',
    least: 'Con vật nào ít nhất?',
    count: `Có bao nhiêu con ${q.a && nameOf(q.a)}?`,
    diff: `Số ${q.a && nameOf(q.a)} nhiều hơn số ${q.b && nameOf(q.b)} bao nhiêu con?`,
    total: 'Tất cả có bao nhiêu con vật?',
    avg: `Trung bình mỗi loại (${kinds.length} loại) có bao nhiêu con?`,
  }[q.q];
}

function answerOf(level, q) {
  const c = level.counts;
  const keys = Object.keys(c);
  if (q.q === 'most') return keys.reduce((a, b) => (c[b] > c[a] ? b : a));
  if (q.q === 'least') return keys.reduce((a, b) => (c[b] < c[a] ? b : a));
  if (q.q === 'count') return c[q.a];
  if (q.q === 'diff') return c[q.a] - c[q.b];
  if (q.q === 'total') return total(c);
  return total(c) / keys.length;
}

// Đáp án: tên con vật (most/least) hoặc 4 con số gần nhau
function questionOptions(level, q) {
  const ans = answerOf(level, q);
  if (q.q === 'most' || q.q === 'least') return Object.keys(level.counts);
  const s = level.scale;
  const c = level.counts;
  // Nhầm hay gặp: đếm số hình mà quên nhân (count), cộng thay vì trừ (diff)
  const slip = q.q === 'count' && s > 1 ? ans / s : q.q === 'diff' ? c[q.a] + c[q.b] : null;
  const near = [slip, ans + s, ans - s, ans + 2 * s, ans - 2 * s, ans + 1, ans - 1, ans + 3 * s];
  const opts = [ans];
  for (const v of near) if (opts.length < 4 && v !== null && v > 0 && Number.isInteger(v) && !opts.includes(v)) opts.push(v);
  return opts;
}

/* ---------- Phiếu bài tập in ra giấy ---------- */
// Hình đen trắng bằng thuộc tính SVG (cột tô xám). Con vật vẽ bằng emoji, in đen trắng vẫn nhận ra.
// data-size: CSS của phiếu giữ đúng cỡ width/height của hình (không ép về ô vuông như hình bánh).
const svgOpen = (w, h) => `<svg data-size viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">`;
const txt = (x, y, s, size = 13, anchor = 'middle') =>
  `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="#000">${s}</text>`;

// Biểu đồ cột: filled = false là khung trống để bé tô cột. top: số lớn nhất trên trục.
function barPrintSvg(counts, scale, top, filled) {
  const keys = Object.keys(counts);
  const rows = top / scale;
  const rh = Math.max(14, Math.min(22, 150 / rows));
  const L = 36;
  const cw = 72;
  const T = 10;
  const w = L + keys.length * cw + 10;
  const h = T + rows * rh + 44;
  const y0 = T + rows * rh;
  let s = svgOpen(w, h);
  for (let i = 0; i <= rows; i++) {
    const y = y0 - i * rh;
    s += `<line x1="${L}" y1="${y}" x2="${w - 10}" y2="${y}" stroke="#999" stroke-width="0.8" stroke-dasharray="3 3"/>`;
    s += txt(L - 6, y + 4, i * scale, 12, 'end');
  }
  s += `<line x1="${L}" y1="${T - 4}" x2="${L}" y2="${y0}" stroke="#000" stroke-width="1.5"/>`;
  s += `<line x1="${L}" y1="${y0}" x2="${w - 6}" y2="${y0}" stroke="#000" stroke-width="1.5"/>`;
  keys.forEach((k, i) => {
    const cx = L + i * cw + cw / 2;
    if (filled) {
      const bh = (counts[k] / scale) * rh;
      s += `<rect x="${cx - 18}" y="${y0 - bh}" width="36" height="${bh}" fill="#9e9e9e" stroke="#000" stroke-width="1.2"/>`;
    }
    s += txt(cx, y0 + 20, ANIMALS[k][0], 16) + txt(cx, y0 + 37, ANIMALS[k][1], 13);
  });
  return `${s}</svg>`;
}

// Biểu đồ tranh: mỗi hàng một loại. filled = false là hàng trống để bé vẽ hình tròn.
function picturePrintSvg(counts, scale, maxIcons, filled) {
  const keys = Object.keys(counts);
  const L = 78;
  const iw = 28;
  const rh = 34;
  const w = L + maxIcons * iw + 12;
  const h = keys.length * rh + 30;
  let s = svgOpen(w, h);
  keys.forEach((k, i) => {
    const y = i * rh;
    s += `<rect x="0" y="${y}" width="${w}" height="${rh}" fill="none" stroke="#000" stroke-width="1"/>`;
    s += `<line x1="${L}" y1="${y}" x2="${L}" y2="${y + rh}" stroke="#000" stroke-width="1"/>`;
    s += txt(6, y + 22, `${ANIMALS[k][0]} ${ANIMALS[k][1]}`, 14, 'start');
    if (filled) for (let j = 0; j < counts[k] / scale; j++) s += txt(L + 16 + j * iw, y + 24, ANIMALS[k][0], 20);
  });
  s += txt(0, keys.length * rh + 22, `Mỗi ${filled ? 'hình' : '○'} = ${scale} con`, 14, 'start');
  return `${s}</svg>`;
}

// Cánh đồng để bé đếm: con vật rải trên lưới 8 cột, mỗi con một ô
function fieldPrintSvg(counts, rnd) {
  const items = Object.entries(counts).flatMap(([k, n]) => Array(n).fill(k));
  const cols = 8;
  const rows = Math.ceil(items.length / cols) + 1;
  const cells = Array.from({ length: cols * rows }, (_, i) => i);
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }
  const cs = 36;
  let s = svgOpen(cols * cs + 8, rows * cs + 8);
  s += `<rect x="1" y="1" width="${cols * cs + 6}" height="${rows * cs + 6}" rx="10" fill="none" stroke="#000" stroke-width="1.2"/>`;
  items.forEach((k, i) => {
    const c = cells[i];
    const x = 4 + (c % cols) * cs + cs / 2 + (rnd() - 0.5) * 8;
    const y = 4 + Math.floor(c / cols) * cs + cs / 2 + 8 + (rnd() - 0.5) * 6;
    s += txt(x.toFixed(1), y.toFixed(1), ANIMALS[k][0], 22);
  });
  return `${s}</svg>`;
}

const sideBySide = (a, b) => `<span style="display:inline-flex;flex-wrap:wrap;gap:18px;align-items:flex-start">${a}${b}</span>`;

// Số lớn nhất trên trục / số hình tối đa một hàng, theo mỗi hình (mỗi ô) ứng với mấy con
const PRINT_TOP = { 1: 10, 2: 12, 5: 50, 10: 70 };

/** Số con mới cho một màn: cùng số loại, cùng scale, mỗi loại một số khác nhau (để "nhiều nhất" chỉ có một đáp án). */
function printCounts(L, rnd) {
  const ri = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
  const n = Object.keys(L.counts).length;
  const s = L.scale;
  const top = PRINT_TOP[s];
  const lo = L.read ? 1 : s === 1 ? 2 : 1;
  const hi = L.read ? top / s - 1 : s === 1 ? 9 : 6;
  const needAvg = L.questions.some((q) => q.q === 'avg');
  for (;;) {
    const kinds = Object.keys(ANIMALS).map((k) => [rnd(), k]).sort((a, b) => a[0] - b[0]).slice(0, n).map((x) => x[1]);
    const vals = kinds.map(() => ri(lo, hi) * s);
    const t = vals.reduce((a, b) => a + b, 0);
    if (new Set(vals).size < n || (!L.read && t > 30) || (needAvg && t % n)) continue;
    return Object.fromEntries(kinds.map((k, i) => [k, vals[i]]));
  }
}

// Biểu đồ in của một màn với số con cho trước (filled = false: khung trống để bé vẽ)
function printChart(L, counts, filled) {
  const top = PRINT_TOP[L.scale];
  return L.chart === 'cot' ? barPrintSvg(counts, L.scale, top, filled) : picturePrintSvg(counts, L.scale, top / L.scale, filled);
}

// Câu "đếm con vật rồi vẽ biểu đồ": cánh đồng + khung trống, trang đáp án hiện biểu đồ đúng
function drawItem(L, counts, rnd) {
  const how = L.chart === 'cot'
    ? `vẽ biểu đồ cột: tô mỗi cột cao bằng số con${L.scale > 1 ? ` (mỗi ô là ${L.scale} con)` : ''}`
    : `vẽ biểu đồ tranh: vẽ mỗi ○ vào hàng của con vật${L.scale > 1 ? `, mỗi ○ là ${L.scale} con` : ''}`;
  return {
    q: `Đếm con vật trên cánh đồng rồi ${how}.`,
    a: Object.keys(counts).map((k) => `${ANIMALS[k][1]} ${counts[k]}`).join(', '),
    pic: sideBySide(fieldPrintSvg(counts, rnd), printChart(L, counts, false)),
    apic: printChart(L, counts, true),
  };
}

const printAnswer = (L, q) => {
  const ans = answerOf(L, q);
  return typeof ans === 'string' ? ANIMALS[ans][1] : `${ans} con`;
};

/** Câu in phiếu bài tập: màn tự vẽ thì một nửa là "đếm rồi vẽ biểu đồ", còn lại đọc biểu đồ vẽ sẵn. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- trang /phieu-bai-tap gọi hàm này
function printRound(levelIdx, rnd = Math.random) {
  const L0 = LEVELS[levelIdx];
  const counts = printCounts(L0, rnd);
  const L = { ...L0, counts };
  const keys = Object.keys(counts);
  if (!L.read && rnd() < 0.5) return drawItem(L, counts, rnd);
  const types = [...new Set(L.questions.map((q) => q.q))];
  const type = types[Math.floor(rnd() * types.length)];
  const q = { q: type };
  if (type === 'count') q.a = keys[Math.floor(rnd() * keys.length)];
  if (type === 'diff') {
    const [a, b] = keys.map((k) => [rnd(), k]).sort((x, y) => x[0] - y[0]).slice(0, 2).map((x) => x[1]);
    [q.a, q.b] = counts[a] > counts[b] ? [a, b] : [b, a];
  }
  return { q: questionText(L, q), a: printAnswer(L, q), pic: printChart(L, counts, true) };
}

/**
 * Câu bé đã sai (Sổ tay lỗi sai chỉ ghi chữ): số con của mỗi màn cố định nên dựng lại đúng biểu đồ bé đã thấy.
 * Sai lúc vẽ biểu đồ thì in lại cánh đồng để bé đếm và vẽ.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- trang /phieu-bai-tap gọi hàm này
function printWrong(levelIdx, text, rnd = Math.random) {
  const L = LEVELS[levelIdx];
  if (!L) return null;
  if (!L.read && text.startsWith('Đếm con vật')) return drawItem(L, L.counts, rnd);
  const q = L.questions.find((x) => questionText(L, x) === text);
  return q ? { q: text, a: printAnswer(L, q), pic: printChart(L, L.counts, true) } : null;
}
// LEVELS-END

const $ = (s) => document.querySelector(s);
const state = { level: null, built: {}, qi: -1, mistakes: 0, busy: false };

const game = createGame({
  id: 'nong-trai-bieu-do',
  title: '🐄 Nông Trại Biểu Đồ',
  sub: 'Đếm con vật, vẽ biểu đồ và trả lời câu hỏi!',
  levels: LEVELS.length,
  winTitle: 'Bác nông dân cảm ơn bé! 🌾',
  start: startLevel,
});

function startLevel(idx) {
  const L = LEVELS[idx];
  state.level = L;
  state.mistakes = 0;
  state.qi = -1;
  state.busy = false;
  state.built = Object.fromEntries(Object.keys(L.counts).map((k) => [k, L.read ? L.counts[k] : 0]));
  $('#field').classList.toggle('hidden', !!L.read);
  $('#chartTitle').textContent = `${L.chart === 'tranh' ? '🖼️ Biểu đồ tranh' : '📊 Biểu đồ cột'}: số con vật ở nông trại`;
  $('.chart-card').classList.toggle('ok', !!L.read);
  if (!L.read) scatter();
  renderChart();
  game.say(L.tip);
  if (L.read) nextQuestion();
  else {
    $('#question').textContent = 'Đếm con vật trên cánh đồng rồi vẽ biểu đồ';
    $('#chartControls').classList.remove('hidden');
    $('#choices').classList.add('hidden');
    game.rounds(0, L.questions.length + 1);
  }
}

// Rải con vật lên cánh đồng, mỗi con một ô lưới để không chồng lên nhau
function scatter() {
  const items = window.shuffle(Object.entries(state.level.counts).flatMap(([k, n]) => Array(n).fill(k)));
  const cols = 8;
  const rows = Math.ceil(30 / cols);
  const cells = window.shuffle(Array.from({ length: cols * rows }, (_, i) => i)).slice(0, items.length);
  $('#field').innerHTML = items.map((k, i) => {
    const c = cells[i];
    const x = ((c % cols) + 0.5 + (Math.random() - 0.5) * 0.5) / cols * 100;
    const y = (Math.floor(c / cols) + 0.5 + (Math.random() - 0.5) * 0.4) / rows * 100;
    return `<button class="ani" style="left:${x}%;top:${y}%">${ANIMALS[k][0]}</button>`;
  }).join('');
}
$('#field').addEventListener('click', (e) => {
  const a = e.target.closest('.ani');
  if (!a) return;
  a.classList.toggle('counted');
  game.sfx.tap();
});

/* ---------- Biểu đồ ---------- */
function renderChart() {
  const L = state.level;
  const keys = Object.keys(L.counts);
  const editable = !L.read && state.qi < 0;
  const pm = (k) => (editable ? `<span class="pm"><button data-k="${k}" data-d="-1">−</button><button data-k="${k}" data-d="1">+</button></span>` : '');
  if (L.chart === 'tranh') {
    $('#chart').innerHTML = `<div class="pic-rows">${keys.map((k) =>
      `<div class="pic-row"><span class="name">${ANIMALS[k][1]}</span><span class="icons">${ANIMALS[k][0].repeat(state.built[k] / L.scale)}</span>${pm(k)}</div>`).join('')}</div>
      <div class="legend">Mỗi ${ANIMALS[keys[0]][0]} = ${L.scale} con</div>`;
    return;
  }
  const maxVal = Math.max(...Object.values(L.counts)) + L.scale * 2;
  const rows = Math.ceil(maxVal / L.scale);
  const top = rows * L.scale;
  const h = Math.max(180, Math.min(260, rows * 22));
  const labels = Array.from({ length: rows + 1 }, (_, i) => `<span class="yl" style="bottom:${(i / rows) * 100}%">${i * L.scale}</span>`).join('');
  $('#chart').innerHTML = `<div class="plot">
    <div class="plot-area" style="--h:${h}px;--rows:${rows}">${labels}${keys.map((k, i) =>
      `<div class="bar c${i}" style="height:${(state.built[k] / top) * 100}%"></div>`).join('')}</div>
    <div class="x-axis">${keys.map((k) => `<div><span class="em">${ANIMALS[k][0]}</span><small>${ANIMALS[k][1]}</small>${pm(k)}</div>`).join('')}</div>
  </div>`;
}

$('#chart').addEventListener('click', (e) => {
  const b = e.target.closest('[data-k]');
  if (!b || state.qi >= 0) return;
  const k = b.dataset.k;
  const s = state.level.scale;
  state.built[k] = Math.max(0, Math.min(30, state.built[k] + Number(b.dataset.d) * s));
  game.sfx.pop();
  renderChart();
});

$('#checkBtn').addEventListener('click', async () => {
  if (state.busy || state.qi >= 0) return;
  const L = state.level;
  const wrongKey = Object.keys(L.counts).find((k) => state.built[k] !== L.counts[k]);
  if (wrongKey) {
    state.mistakes++;
    game.sfx.bad();
    const got = state.built[wrongKey];
    return game.say(`Hàng ${nameOf(wrongKey)} chưa đúng: biểu đồ đang ghi ${got} con. Đếm lại ${nameOf(wrongKey)} nhé!`, 'sad', 'soft');
  }
  state.busy = true;
  game.sfx.good();
  $('.chart-card').classList.add('ok');
  game.say('Biểu đồ đúng rồi! Giờ trả lời câu hỏi nhé.', 'cheer', 'good');
  if (!(await game.wait(1200))) return;
  nextQuestion();
});

/* ---------- Câu hỏi ---------- */
function nextQuestion() {
  const L = state.level;
  state.qi++;
  state.busy = false;
  const offset = L.read ? 0 : 1;
  game.rounds(state.qi + offset, L.questions.length + offset);
  if (state.qi >= L.questions.length) {
    const stars = game.starsFor(state.mistakes);
    return game.win({
      stars,
      eq: L.chart === 'tranh' ? 'Biểu đồ tranh' : 'Biểu đồ cột',
      text: stars === 3 ? 'Không sai lần nào. Bé đọc biểu đồ giỏi quá!' : `Bé sai ${state.mistakes} lần. Chơi lại để được 3 sao nhé!`,
    });
  }
  $('#chartControls').classList.add('hidden');
  $('#choices').classList.remove('hidden');
  renderChart();
  const q = L.questions[state.qi];
  $('#question').textContent = questionText(L, q);
  const opts = q.q === 'most' || q.q === 'least' ? questionOptions(L, q) : window.shuffle(questionOptions(L, q));
  const labels = opts.map((o) => (typeof o === 'string' ? `${ANIMALS[o][0]} ${ANIMALS[o][1]}` : `${o} con`));
  const ans = answerOf(L, q);
  renderChoices($('#choices'), labels, (i) => {
    const ok = opts[i] === ans;
    if (ok) {
      game.sfx.good();
      game.say('Đúng rồi! 🎉', 'cheer', 'good');
      state.busy = true;
      game.wait(1100).then((alive) => alive && nextQuestion());
    } else {
      state.mistakes++;
      game.sfx.bad();
      const hint = { most: 'Tìm hàng dài nhất / cột cao nhất.', least: 'Tìm hàng ngắn nhất / cột thấp nhất.', count: L.scale > 1 ? `Nhớ mỗi hình / mỗi ô là ${L.scale} con.` : 'Đếm lại số hình nhé.',
        diff: 'Lấy số lớn trừ số bé.', total: 'Cộng số con của tất cả các loại.', avg: 'Cộng tất cả lại rồi chia cho số loại.' }[q.q];
      game.say(`Chưa đúng. ${hint}`, 'sad', 'soft');
    }
    return ok;
  }, (i) => opts[i] === ans);
}
