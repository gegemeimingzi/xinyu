'use strict';
/* ============================================================
   心屿 XinYu · 情绪日记与自我关怀
   单文件前端应用：无外部依赖，数据仅存于本地浏览器
   ============================================================ */

/* ---------------- 工具 ---------------- */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pad = n => String(n).padStart(2, '0');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayKey = () => dayKey(new Date());
const WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const keyToDate = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const rangeKeys = n => { const out = []; const t = new Date(); for (let i = n - 1; i >= 0; i--) { const d = addDays(t, -i); out.push({ key: dayKey(d), date: d }); } return out; };
const fmtClock = ts => { const d = new Date(ts); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------------- 图标 ---------------- */
const I = {
  home:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/></svg>',
  pen:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M18 20V10"/><path d="M12 20V4"/><path d="M6 20v-6"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
  user:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  chev:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
  x:     '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18M6 6l12 12"/></svg>',
  vol:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>',
  voloff:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M22 9l-6 6"/><path d="M16 9l6 6"/></svg>',
};

/* ---------------- 常量 ---------------- */
const MOODS = [
  { id: 'happy',   name: '开心', emoji: '😄', valence: 5,   color: '#FFB54D', soft: '#FFF3DF' },
  { id: 'excited', name: '期待', emoji: '🤩', valence: 4.2, color: '#F783AC', soft: '#FFE8F0' },
  { id: 'calm',    name: '平静', emoji: '😌', valence: 4,   color: '#5BB8A5', soft: '#E4F5F0' },
  { id: 'tired',   name: '疲惫', emoji: '🥱', valence: 2.6, color: '#8FA8C8', soft: '#EDF2F9' },
  { id: 'low',     name: '低落', emoji: '😔', valence: 2,   color: '#8899AC', soft: '#EDF1F5' },
  { id: 'anxious', name: '焦虑', emoji: '😰', valence: 1.8, color: '#A78BDB', soft: '#F1EBFB' },
  { id: 'sad',     name: '难过', emoji: '😢', valence: 1.5, color: '#5B9BD5', soft: '#E6F1FA' },
  { id: 'angry',   name: '生气', emoji: '😤', valence: 1.5, color: '#E8604C', soft: '#FCEAE6' },
];
const moodById = id => MOODS.find(m => m.id === id);

const TRIGGERS = [
  { id: 'study',    name: '学业压力', icon: '📚' },
  { id: 'work',     name: '工作任务', icon: '💼' },
  { id: 'social',   name: '人际关系', icon: '👥' },
  { id: 'family',   name: '家庭',     icon: '🏠' },
  { id: 'love',     name: '感情',     icon: '💞' },
  { id: 'health',   name: '健康状态', icon: '🩺' },
  { id: 'sleep',    name: '睡眠不足', icon: '🌙' },
  { id: 'money',    name: '经济压力', icon: '💰' },
  { id: 'future',   name: '未来迷茫', icon: '🧭' },
  { id: 'internet', name: '网络信息', icon: '📱' },
  { id: 'weather',  name: '天气环境', icon: '🌧️' },
  { id: 'other',    name: '其他',     icon: '✨' },
];
const trigById = id => TRIGGERS.find(t => t.id === id);

const MISSIONS = [
  { id: 'breathe', text: '做一次 3 分钟呼吸练习', icon: '🌬️' },
  { id: 'walk',    text: '出门散步 15 分钟',       icon: '🚶' },
  { id: 'music',   text: '听一首喜欢的歌',         icon: '🎵' },
  { id: 'water',   text: '喝一大杯水',             icon: '💧' },
  { id: 'message', text: '给想念的人发条消息',     icon: '💌' },
  { id: 'record',  text: '记录此刻的心情',         icon: '📝' },
  { id: 'sun',     text: '晒 10 分钟太阳',         icon: '☀️' },
  { id: 'stretch', text: '做一组肩颈拉伸',         icon: '🧘' },
];

// 任务与应用内功能的映射：有映射才显示「去做 →」按钮
const MISSION_ACTIONS = { breathe: 'breathe', walk: 'walk', music: 'scene', record: 'record', stretch: 'stretch' };

const MEDITATIONS = [
  {
    id: 'morning', name: '晨间唤醒', dur: 5, icon: '🌅', desc: '用专注开启新的一天',
    phases: [
      { sec: 50,  title: '安定下来', text: '找个舒服的姿势坐好，轻轻闭上眼睛。做三次深长的呼吸，把注意力带回此刻。' },
      { sec: 190, title: '觉察呼吸', text: '自然地呼吸，感受空气进出鼻腔的触感。吸气时心里默念「我在」，呼气时默念「放松」。走神了也没关系，温柔地回到呼吸上就好。' },
      { sec: 60,  title: '回到当下', text: '慢慢活动手指和脚趾，缓缓睁开眼睛。带着这份平静，去开启今天吧。' },
    ],
  },
  {
    id: 'noon', name: '午间放松', dur: 10, icon: '🍃', desc: '给忙碌的中场按下暂停',
    phases: [
      { sec: 60,  title: '安顿身心', text: '放下手头的事，让身体陷进椅子里。从头顶到脚尖，逐处松开紧绷的地方。' },
      { sec: 180, title: '身体扫描', text: '把注意力放在额头，让它放松；再到眼睛、脸颊、下颌，松开牙关；再到肩膀，让它们自然下沉。' },
      { sec: 300, title: '随息而安', text: '不再控制呼吸，只是安静地陪伴它。每一次呼气，都像把疲惫轻轻放下。' },
      { sec: 60,  title: '温柔收尾', text: '动动手指和脚趾，伸个懒腰。睁开眼睛，看看四周，回到你的下午。' },
    ],
  },
  {
    id: 'sleep', name: '睡前安眠', dur: 15, icon: '🌙', desc: '把一天轻轻放下，慢慢睡去',
    phases: [
      { sec: 90,  title: '安顿下来', text: '躺在床上，盖好被子。调暗灯光，让身体像沉入柔软的云里。' },
      { sec: 240, title: '放慢呼吸', text: '吸气 4 秒，停 2 秒，呼气 6 秒。重复几次，让心跳慢慢安静下来。' },
      { sec: 420, title: '身体扫描', text: '从脚趾开始，到小腿、膝盖、大腿、腰背……像月光一寸寸抚过，每到一处就默念「辛苦了」。' },
      { sec: 90,  title: '坠入睡眠', text: '如果还没有睡意，就数自己的呼吸，从 10 数到 1，再从 1 数到 10。晚安，好梦。' },
    ],
  },
];

const SCENES = [
  { id: 'rain',  name: '雨声',     icon: '🌧️' },
  { id: 'ocean', name: '海浪',     icon: '🌊' },
  { id: 'wind',  name: '林间微风', icon: '🍃' },
  { id: 'white', name: '白噪音',   icon: '🌫️' },
  { id: 'piano', name: '舒缓琴音', icon: '🎹' },
];

const EXERCISES = [
  {
    id: 'stretch', name: '肩颈舒缓拉伸', dur: 10, icon: '🧘', level: '舒缓', tag: '久坐必备',
    steps: ['缓慢转动头部，左 8 圈、右 8 圈', '左手抱头轻拉向右，保持 30 秒，换边再来', '耸肩保持 5 秒后放松，重复 10 次', '双手背后交握，向后扩胸，保持 30 秒', '闭上眼睛，做 5 次深呼吸收尾'],
  },
  {
    id: 'walk', name: '公园漫步', dur: 20, icon: '🚶', level: '轻松', tag: '放空大脑',
    steps: ['穿一双舒服的鞋，不带耳机出发', '选一条有树的路，走 10 分钟，不看手机', '留意 3 种你听到的声音', '再留意 3 种你看到的颜色', '走回来，喝杯水，感受此刻的自己'],
  },
  {
    id: 'brisk', name: '快走燃能', dur: 30, icon: '🏃', level: '中等', tag: '释放压力',
    steps: ['热身：原地踏步 3 分钟，摆动手臂', '快走 10 分钟，步频比平时快一些', '放慢速度，调整呼吸 2 分钟', '再快走 10 分钟，感受微微出汗', '慢走 5 分钟放松，拉伸小腿'],
  },
  {
    id: 'yoga', name: '睡前瑜伽放松', dur: 15, icon: '🌙', level: '舒缓', tag: '助眠',
    steps: ['猫牛式：跪姿，随呼吸拱背塌腰，做 10 次', '婴儿式：臀部坐向脚跟，额头贴地，保持 1 分钟', '仰卧脊柱扭转：每侧保持 1 分钟', '双腿靠墙 5 分钟，闭上眼睛', '缓慢起身，直接钻进被窝'],
  },
];

const MUSIC = [
  { name: '白噪音 · 专注', desc: '雨声与咖啡馆噪音，帮助进入状态', icon: '🎧', q: '白噪音 专注' },
  { name: '轻音乐 · 放松', desc: '钢琴与弦乐，适合夜晚放空',       icon: '🎹', q: '轻音乐 放松' },
  { name: '自然之声 · 助眠', desc: '海浪、鸟鸣与风声，伴你入睡',     icon: '🌙', q: '自然白噪音 助眠' },
  { name: '元气歌单 · 充电', desc: '轻快节奏，低落时给心情充电',     icon: '⚡', q: '元气 治愈 歌单' },
];

/* ---------------- 状态 ---------------- */
const KEY = 'xinyu.state.v1';
let S = { onboarded: false, name: '', avatar: '🌱', records: [], diary: [], care: { days: {}, sessions: [] }, settings: { remindOn: false, remindAt: '21:00' }, lastNotifyDay: '', demo: false };
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch (e) { /* ignore */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } };

/* ---------------- Toast ---------------- */
function toast(msg, emoji = '') {
  const root = $('#toast-root');
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `${emoji ? `<span>${emoji}</span>` : ''}${esc(msg)}`;
  root.appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 260); }, 2200);
}

/* ---------------- 弹层 ---------------- */
function openModal(html, cls = '', cover = false) {
  const root = $('#modal-root');
  const ov = document.createElement('div');
  ov.className = `overlay ${cover ? 'cover' : ''} ${cls}`;
  ov.innerHTML = html;
  root.appendChild(ov);
  ov.addEventListener('click', e => { if (e.target === ov) ov.remove(); });
  return ov;
}
const closeTop = () => { const ov = $('#modal-root .overlay'); if (ov) ov.remove(); };

/* ---------------- 庆祝散花 ---------------- */
function confetti() {
  const host = document.createElement('div');
  host.className = 'confetti';
  const colors = ['#FF9A7A', '#F4758B', '#5BB8A5', '#FFB54D', '#A78BDB', '#5B9BD5'];
  for (let i = 0; i < 16; i++) {
    const p = document.createElement('i');
    p.style.background = colors[i % colors.length];
    p.style.setProperty('--dx', `${rnd(-110, 110)}px`);
    p.style.setProperty('--dy', `${rnd(90, 220)}px`);
    p.style.setProperty('--rot', `${rnd(-540, 540)}deg`);
    p.style.animationDelay = `${rnd(0, 0.25)}s`;
    host.appendChild(p);
  }
  document.body.appendChild(host);
  setTimeout(() => host.remove(), 2200);
}

/* ---------------- 数据计算 ---------------- */
const recordsOn = key => S.records.filter(r => dayKey(new Date(r.ts)) === key);
const dayAvg = key => { const rs = recordsOn(key); return rs.length ? rs.reduce((a, r) => a + r.valence, 0) / rs.length : null; };
const avgOf = rs => rs.length ? rs.reduce((a, r) => a + r.valence, 0) / rs.length : null;

function streakDays() {
  let n = 0; const t = new Date();
  let start = new Date(t);
  if (dayAvg(dayKey(t)) == null) start = addDays(t, -1); // 今天还没记录，从昨天算起
  while (dayAvg(dayKey(start)) != null) { n++; start = addDays(start, -1); if (n > 365) break; }
  return n;
}

function missionsToday() {
  const dn = Number(todayKey().replace(/-/g, '')) % 97;
  const picked = [];
  let i = 0;
  while (picked.length < 3) {
    const m = MISSIONS[(dn + i * 5) % MISSIONS.length];
    if (!picked.includes(m)) picked.push(m);
    i++;
  }
  return picked;
}
const doneToday = () => (S.care.days[todayKey()] || {}).done || [];

function lastRecord() { return S.records.length ? S.records[S.records.length - 1] : null; }

/* ---------------- 趋势图 SVG ---------------- */
function trendChart(points, w, h, opts = {}) {
  const padL = 26, padR = 8, padT = 14, padB = 20;
  const vals = points.map(p => p.v).filter(v => v != null);
  if (!vals.length) return `<div class="empty" style="padding:18px"><p>暂无数据</p></div>`;
  const min = opts.min ?? Math.min(...vals), max = opts.max ?? Math.max(...vals);
  const span = (max - min) || 1;
  const X = i => padL + (w - padL - padR) * i / (points.length - 1);
  const Y = v => padT + (h - padT - padB) * (1 - (v - min) / span);
  let g = '';
  if (!opts.mini) {
    for (let i = 0; i <= 2; i++) {
      const v = min + span * i / 2;
      g += `<line x1="${padL}" x2="${w - padR}" y1="${Y(v)}" y2="${Y(v)}" stroke="#F0EAE2" stroke-width="1"/>`;
      g += `<text x="2" y="${Y(v) + 3.5}" font-size="9" fill="#B7B0C2">${v.toFixed(1)}</text>`;
    }
  }
  const segs = []; let cur = [];
  points.forEach((p, i) => {
    if (p.v == null) { if (cur.length) segs.push(cur); cur = []; }
    else cur.push({ x: X(i), y: Y(p.v) });
  });
  if (cur.length) segs.push(cur);
  let path = '';
  segs.forEach(s => {
    if (s.length === 1) { path += `M ${s[0].x} ${s[0].y} `; return; }
    path += `M ${s[0].x} ${s[0].y} `;
    for (let i = 1; i < s.length; i++) {
      const xc = (s[i - 1].x + s[i].x) / 2, yc = (s[i - 1].y + s[i].y) / 2;
      path += `Q ${s[i - 1].x} ${s[i - 1].y} ${xc} ${yc} `;
    }
    path += `L ${s[s.length - 1].x} ${s[s.length - 1].y} `;
  });
  let dots = '';
  points.forEach((p, i) => {
    if (p.v != null) dots += `<circle cx="${X(i)}" cy="${Y(p.v)}" r="${i === points.length - 1 ? 4 : 2.4}" fill="${opts.color || '#F0795C'}"/>`;
  });
  let labels = '';
  if (!opts.mini) {
    const step = Math.ceil(points.length / 6);
    points.forEach((p, i) => {
      if (i % step === 0 || i === points.length - 1) labels += `<text x="${X(i)}" y="${h - 6}" font-size="9" fill="#B7B0C2" text-anchor="middle">${p.label}</text>`;
    });
  }
  return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block">${g}<path d="${path}" fill="none" stroke="${opts.color || '#F0795C'}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>${dots}${labels}</svg>`;
}

/* ---------------- 情绪洞察 ---------------- */
function heatColor(v) {
  if (v >= 4) return '#5BB8A5'; if (v >= 3) return '#F2C94C';
  if (v >= 2.5) return '#F2994A'; return '#E8604C';
}

function insightsFor(rs) {
  const cards = [];
  if (!rs.length) return cards;
  const avg = avgOf(rs);
  cards.push({ icon: '📒', title: '记录总览', text: `你共记录了 ${rs.length} 条心情，平均心情 ${avg.toFixed(1)} 分（满分 5 分）。每一笔记录，都是对自己的一份关照。` });
  const freq = {};
  rs.forEach(r => freq[r.mood] = (freq[r.mood] || 0) + 1);
  const topMood = Object.entries(freq).sort((a, b) => b[1] - a[1])[0];
  if (topMood) {
    const m = moodById(topMood[0]);
    cards.push({ icon: '🌈', title: '心情主角', text: `最近你最常感受到「${m.name}」（${topMood[1]} 次），占全部记录的 ${Math.round(topMood[1] / rs.length * 100)}%。` });
  }
  const tStat = {};
  rs.forEach(r => (r.triggers || []).forEach(t => {
    if (!tStat[t]) tStat[t] = { count: 0, sum: 0 };
    tStat[t].count++; tStat[t].sum += r.valence;
  }));
  const tList = Object.entries(tStat).map(([id, s]) => ({ id, count: s.count, avg: s.sum / s.count }));
  const negT = tList.filter(t => t.avg < 3).sort((a, b) => b.count - a.count);
  if (negT.length) {
    const t1 = trigById(negT[0].id), t2 = negT[1] ? trigById(negT[1].id) : null;
    cards.push({
      icon: '🪤', title: '低谷诱因',
      text: `情绪低谷时，「${t1.name}」出现得最多（${negT[0].count} 次，平均心情 ${negT[0].avg.toFixed(1)}）。${t2 ? `其次是「${t2.name}」。` : ''}下次它再出现，试着先照顾自己，再处理事情。`,
    });
  }
  const posT = tList.filter(t => t.avg >= 4).sort((a, b) => b.count - a.count);
  if (posT.length) {
    const t1 = trigById(posT[0].id);
    cards.push({ icon: '🌻', title: '能量来源', text: `「${t1.name}」出现的日子里，你的平均心情高达 ${posT[0].avg.toFixed(1)}。它们是你的能量来源，值得多创造一些。` });
  }
  const buckets = [
    { id: 'morning', name: '早晨（5-11 点）', list: [] },
    { id: 'day',     name: '白天（11-17 点）', list: [] },
    { id: 'evening', name: '傍晚（17-21 点）', list: [] },
    { id: 'night',   name: '夜晚（21-5 点）',  list: [] },
  ];
  rs.forEach(r => {
    const h = new Date(r.ts).getHours();
    if (h >= 5 && h < 11) buckets[0].list.push(r);
    else if (h < 17) buckets[1].list.push(r);
    else if (h < 21) buckets[2].list.push(r);
    else buckets[3].list.push(r);
  });
  const withData = buckets.map(b => ({ ...b, avg: avgOf(b.list), n: b.list.length })).filter(b => b.n >= 2);
  if (withData.length) {
    const worst = withData.reduce((a, b) => (a.avg <= b.avg ? a : b));
    const best = withData.reduce((a, b) => (a.avg >= b.avg ? a : b));
    cards.push({ icon: '🕐', title: '关照时段', text: `你在${worst.name}心情相对更低（平均 ${worst.avg.toFixed(1)}），而在${best.name}状态最好（平均 ${best.avg.toFixed(1)}）。把重要的放松安排在最容易累的时段吧。` });
  }
  const wd = rs.filter(r => [1, 2, 3, 4, 5].includes(new Date(r.ts).getDay()));
  const we = rs.filter(r => [0, 6].includes(new Date(r.ts).getDay()));
  const wdAvg = avgOf(wd), weAvg = avgOf(we);
  if (wdAvg != null && weAvg != null && Math.abs(weAvg - wdAvg) >= 0.2) {
    cards.push(weAvg > wdAvg
      ? { icon: '📆', title: '周末效应', text: `周末平均心情 ${weAvg.toFixed(1)}，比工作日高 ${(weAvg - wdAvg).toFixed(1)}。休息对你很有效，别忘了定期给自己放假。` }
      : { icon: '📆', title: '周末效应', text: `工作日平均心情反而更高（${wdAvg.toFixed(1)} vs ${weAvg.toFixed(1)}）。也许周末的安排需要一些调整。` });
  }
  const t = new Date();
  const thisW = rs.filter(r => { const d = new Date(r.ts); return (t - d) / 864e5 < 7; });
  const lastW = rs.filter(r => { const d = new Date(r.ts); const diff = (t - d) / 864e5; return diff >= 7 && diff < 14; });
  const tw = avgOf(thisW), lw = avgOf(lastW);
  if (tw != null && lw != null && Math.abs(tw - lw) >= 0.2) {
    cards.push(tw > lw
      ? { icon: '📈', title: '趋势变好', text: `最近 7 天平均心情 ${tw.toFixed(1)}，比前一周回升 ${(tw - lw).toFixed(1)}。你在慢慢变好，继续这样照顾自己。` }
      : { icon: '📉', title: '需要抱抱', text: `最近 7 天平均心情 ${tw.toFixed(1)}，比前一周回落 ${(lw - tw).toFixed(1)}。辛苦了，给自己安排点喜欢的事吧。` });
  }
  return cards.slice(0, 6);
}

/* ---------------- 示例数据 ---------------- */
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function seedDemo() {
  const r = mulberry32(20261204);
  const pick = (arr) => arr[Math.floor(r() * arr.length)];
  const some = (arr, k) => { const c = [...arr]; const out = []; while (out.length < k && c.length) out.push(c.splice(Math.floor(r() * c.length), 1)[0]); return out; };
  const negNotes = ['论文没有头绪，有点烦躁', 'deadline 快到了，压力好大', '和同学有点小摩擦，心里堵堵的', '晚上睡不着，一直在想事情', '对未来好迷茫，不知道往哪走', '今天被说了几句，挺委屈的'];
  const posNotes = ['和朋友吃了顿好的，开心！', '傍晚散步看到了很美的晚霞', '完成了一个小目标，给自己点赞', '睡了个懒觉，元气满满', '收到一句温暖的问候，心里暖暖的'];
  const negMoods = ['tired', 'anxious', 'low', 'sad'];
  const posMoods = ['happy', 'calm', 'excited'];
  const t = new Date(); t.setHours(0, 0, 0, 0);
  for (let i = 21; i >= 1; i--) {
    const d = addDays(t, -i);
    const wd = d.getDay();
    const isWeekend = wd === 0 || wd === 6;
    if (!isWeekend && r() > 0.86) continue; // 偶尔断更
    if (isWeekend && r() > 0.92) continue;
    const neg = isWeekend ? r() < 0.18 : r() < 0.66;
    const mood = neg ? pick(negMoods) : pick(posMoods);
    const ts = d.getTime() + (isWeekend ? (10 + Math.floor(r() * 7)) : (19 + Math.floor(r() * 4))) * 36e5 + Math.floor(r() * 50) * 6e4;
    S.records.push({
      ts, mood,
      valence: moodById(mood).valence,
      intensity: Math.floor(r() * 5) + (neg ? 4 : 2),
      triggers: neg ? some(['study', 'work', 'future', 'sleep', 'social'], 1 + Math.floor(r() * 2)) : some(['social', 'family', 'love', 'internet', 'weather'], 1 + Math.floor(r() * 2)),
      note: neg ? pick(negNotes) : pick(posNotes),
    });
  }
  S.records.sort((a, b) => a.ts - b.ts);
  // 示例日记
  S.diary = [
    {
      id: 'demo-d1', ts: addDays(t, -1).getTime() + 21.5 * 36e5, weather: '🌧️', mood: 'anxious',
      title: '下雨的晚上',
      content: '实习回来已经十点了。路上买了杯热豆浆，站在宿舍楼下看了一会儿雨，忽然觉得这样也挺好。明天把没做完的事一件件做完就好。',
    },
    {
      id: 'demo-d2', ts: addDays(t, -3).getTime() + 22.2 * 36e5, weather: '☀️', mood: 'calm',
      title: '去图书馆的路上',
      content: '今天没有课，一个人去图书馆坐了一下午。窗外有风，树叶一直在动。很久没有这样安静地和自己待一会儿了。',
    },
    {
      id: 'demo-d3', ts: addDays(t, -6).getTime() + 20.6 * 36e5, weather: '🌤️', mood: 'happy',
      title: '和朋友吃了火锅',
      content: '和好久没见的朋友吃了顿火锅，聊到店打烊。原来大家都一样，一边焦虑一边往前走。被理解的感觉真好。',
    },
  ];
  S.demo = true;
  save();
}

/* ============================================================
   导航与渲染
   ============================================================ */
const TABS = [
  { id: 'home',     label: '首页', icon: 'home' },
  { id: 'record',   label: '记录', icon: 'pen' },
  { id: 'insights', label: '分析', icon: 'chart' },
  { id: 'care',     label: '关怀', icon: 'heart' },
  { id: 'profile',  label: '我的', icon: 'user' },
];

function buildTabbar() {
  $('#tabbar').innerHTML = TABS.map(t => `
    <button data-tab="${t.id}" aria-label="${t.label}">
      <span class="ic">${I[t.icon]}</span>${t.label}
    </button>`).join('');
  $$('#tabbar button').forEach(b => b.addEventListener('click', () => { location.hash = '#/' + b.dataset.tab; }));
}

function currentTab() {
  const h = location.hash.replace(/^#\//, '') || 'home';
  return TABS.some(t => t.id === h) ? h : 'home';
}

function route() {
  const tab = currentTab();
  $$('#tabbar button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  const view = $('#view');
  if (tab === 'home') view.innerHTML = vHome();
  if (tab === 'record') { view.innerHTML = vRecord(); bindRecord(); }
  if (tab === 'insights') { view.innerHTML = vInsights(); bindInsights(); }
  if (tab === 'care') { view.innerHTML = vCare(); bindCare(); }
  if (tab === 'profile') { view.innerHTML = vProfile(); bindProfile(); }
  view.scrollTop = 0;
}

/* ============================================================
   首页
   ============================================================ */
function greeting() {
  const h = new Date().getHours();
  if (h >= 5 && h < 11) return '早上好';
  if (h < 13) return '中午好';
  if (h < 18) return '下午好';
  return '晚上好';
}

function vHome() {
  const now = new Date();
  const streak = streakDays();
  const today = recordsOn(todayKey());
  const last = lastRecord();

  let hero;
  if (today.length) {
    const r = today[today.length - 1];
    const m = moodById(r.mood);
    hero = `
      <div class="hero tappable" data-act="goto-record" role="button" aria-label="再记一条心情">
        <div class="h-label">今日心情 · ${fmtClock(r.ts)} 记录</div>
        <div class="h-mood">${m.emoji}</div>
        <h2>今天，你感到${m.name}</h2>
        ${r.note ? `<div class="h-note">“${esc(r.note)}”</div>` : ''}
        <div class="h-actions"><span class="btn">再记一条</span></div>
      </div>`;
  } else {
    hero = `
      <div class="hero tappable" data-act="goto-record" role="button" aria-label="记录此刻的心情">
        <div class="h-label">今日心情</div>
        <div class="h-mood">🌤️</div>
        <h2>今天过得怎么样？</h2>
        <div class="h-note">花 30 秒记录此刻的心情，给情绪一个安放的地方。</div>
        <div class="h-actions"><span class="btn">记录此刻的心情</span></div>
      </div>`;
  }

  const spark = rangeKeys(7).map(d => ({ label: `${d.date.getMonth() + 1}/${d.date.getDate()}`, v: dayAvg(d.key) }));
  const sparkVals = spark.map(p => p.v).filter(v => v != null);
  const sparkAvg = sparkVals.length ? sparkVals.reduce((a, b) => a + b, 0) / sparkVals.length : null;

  const missions = missionsToday();
  const done = doneToday();
  const missionsHtml = missions.map(m => `
    <li class="${done.includes(m.id) ? 'done' : ''}" data-mission="${m.id}">
      <span class="m-icon">${m.icon}</span>
      <span class="m-text">${m.text}</span>
      ${MISSION_ACTIONS[m.id] ? `<button class="m-go" data-mgo="${m.id}" aria-label="去做：${m.text}">${I.chev}</button>` : ''}
      <span class="m-check" role="checkbox" aria-checked="${done.includes(m.id)}">${I.check}</span>
    </li>`).join('');

  const teaser = insightsFor(S.records)[3] || insightsFor(S.records)[0];

  const lastD = diarySorted()[0];
  const diaryCard = `
    <div class="card">
      <div class="card-title">
        <h3>日记本</h3>
        ${S.diary.length ? `<span class="badge" style="background:var(--blue-soft);color:var(--blue)">${S.diary.length} 篇</span>` : ''}
      </div>
      ${lastD ? `
      <div class="d-entry" data-diary="${lastD.id}" style="box-shadow:none;background:transparent;padding:0;border:none" role="button">
        <div class="d-date"><b>${diaryDateLabel(lastD.ts)}</b><span>${lastD.weather}</span></div>
        <div class="d-body">
          <h4>${esc(lastD.title || '无题')}</h4>
          <p>${esc(lastD.content.length > 60 ? lastD.content.slice(0, 60) + '…' : lastD.content)}</p>
        </div>
        <span class="d-chev">${I.chev}</span>
      </div>` : `
      <p style="font-size:13px;color:var(--ink-2);line-height:1.7">不赶时间的话，写几句话给今天的自己吧。</p>`}
      <div style="height:12px"></div>
      <div style="display:flex;gap:10px">
        <button class="btn small ghost" data-act="diary-new" style="flex:1">${lastD ? '写新日记' : '写一篇日记'}</button>
        ${lastD ? `<button class="btn small ghost" data-act="goto-diary" style="flex:1">查看全部</button>` : ''}
      </div>
    </div>`;

  return `
  <div class="page">
    <div class="greet-row">
      <div class="greet">
        <h1>${greeting()}，${esc(S.name || '小屿的朋友')} 👋</h1>
        <p>${now.getMonth() + 1}月${now.getDate()}日 · ${WEEK[now.getDay()]}</p>
      </div>
      ${streak > 0 ? `<span class="streak">🔥 连续 ${streak} 天</span>` : ''}
    </div>

    <div style="height:16px"></div>
    ${hero}

    <div class="card tappable" data-act="goto-insights" role="button" aria-label="查看心情详细分析">
      <div class="card-title">
        <h3>本周心情</h3>
        <span class="more">详细分析 ${I.chev}</span>
      </div>
      ${sparkVals.length ? trendChart(spark, 320, 64, { mini: true }) : '<div class="empty" style="padding:14px"><p>记录第一条心情后，这里会出现你的心情曲线</p></div>'}
      ${sparkAvg != null ? `<div style="text-align:center;font-size:12px;color:var(--ink-2);margin-top:8px">近 7 天平均心情 <b style="color:${heatColor(sparkAvg)}">${sparkAvg.toFixed(1)}</b> / 5</div>` : ''}
    </div>

    <div class="card">
      <div class="card-title">
        <h3>今日关怀 · 3 件小事</h3>
        <span class="badge" style="background:var(--green-soft);color:var(--green)">${done.length}/3</span>
      </div>
      <ul class="missions" style="list-style:none">${missionsHtml}</ul>
    </div>

    ${diaryCard}

    ${teaser ? `
    <div class="card">
      <div class="card-title"><h3>屿说 · 今日洞察</h3><span style="font-size:22px">🧭</span></div>
      <div class="insight" style="background:#fff;box-shadow:none;padding:0">
        <div class="ico" style="background:var(--grad-soft)">${teaser.icon}</div>
        <div><b>${teaser.title}</b><p>${teaser.text}</p></div>
      </div>
    </div>` : ''}

    <div class="card">
      <div class="card-title"><h3>快速关怀</h3></div>
      <div class="quick">
        <button data-act="breath"><span class="q-ic" style="background:#F1EBFB">🌬️</span>呼吸练习</button>
        <button data-act="scene"><span class="q-ic" style="background:#E6F1FA">🌧️</span>声音场景</button>
        <button data-act="med"><span class="q-ic" style="background:#E5F4EF">🧘</span>冥想</button>
        <button data-act="walk"><span class="q-ic" style="background:#FFF3DF">🚶</span>去走走</button>
      </div>
    </div>
  </div>`;
}

/* ============================================================
   记录
   ============================================================ */
const WEATHERS = ['☀️', '🌤️', '⛅', '🌧️', '🌨️', '🌈'];
let rec = { mode: 'mood', mood: null, intensity: 5, triggers: [], note: '' };
let recSaved = null; // 保存成功后，记录页显示成功态
let diaryDraft = null; // { id|null, weather, mood, title, content }

function vRecord() {
  if (recSaved) return vRecordSaved();
  if (rec.mode === 'diary') return vDiary();

  const sel = rec.mood ? moodById(rec.mood) : null;
  const moodsHtml = MOODS.map(m => `
    <button class="mood-cell ${rec.mood === m.id ? 'sel' : ''}" data-mood="${m.id}"
      style="${rec.mood === m.id ? `--mc:${m.color};--ms:${m.soft}` : ''}">
      <span class="mo">${m.emoji}</span><span>${m.name}</span>
    </button>`).join('');

  const trigHtml = TRIGGERS.map(t => `
    <button class="chip ${rec.triggers.includes(t.id) ? 'on' : ''}" data-trig="${t.id}" aria-pressed="${rec.triggers.includes(t.id)}">${t.icon} ${t.name}</button>`).join('');

  const intLabel = rec.intensity <= 3 ? '一点点' : rec.intensity <= 7 ? '有点强烈' : '非常强烈';

  return `
  <div class="page">
    <div class="page-head">
      <div>
        <div class="page-title">记录心情</div>
        <div class="page-sub">此刻的你，感觉怎么样？</div>
      </div>
    </div>

    <div class="seg" style="margin-bottom:14px">
      <button class="${rec.mode === 'mood' ? 'on' : ''}" data-mode="mood">心情速记</button>
      <button class="${rec.mode === 'diary' ? 'on' : ''}" data-mode="diary">日记</button>
    </div>

    <div class="record-preview${sel ? '' : ' hint'}" id="rec-preview" ${sel ? '' : 'data-act="pick-mood" role="button"'}>
      <span class="big">${sel ? sel.emoji : '💭'}</span>
      <span>${sel
        ? `此刻的你感到 <b>${sel.name}</b>${rec.triggers.length ? ` · 与 <b>${rec.triggers.map(t => trigById(t).name).join('、')}</b> 有关` : ''}`
        : '先选一个最贴近的心情，再补充细节'}</span>
    </div>

    <div class="card">
      <div class="field" style="margin-top:0"><h4>选择最贴近的心情</h4></div>
      <div class="mood-grid">${moodsHtml}</div>

      <div class="field">
        <h4>情绪强度 · <span id="int-label" style="color:var(--accent)">${intLabel}</span></h4>
        <div class="range-wrap">
          <input type="range" id="intensity" min="1" max="10" step="1" value="${rec.intensity}">
          <div class="range-labels"><span>轻微</span><span>中等</span><span>强烈</span></div>
        </div>
      </div>

      <div class="field">
        <h4>是什么触发了它？（可多选）<span id="trig-count" style="color:var(--accent);font-weight:600">${rec.triggers.length ? ` · 已选 ${rec.triggers.length}` : ''}</span></h4>
        <div class="triggers">${trigHtml}</div>
      </div>

      <div class="field">
        <h4>想多说一点吗？</h4>
        <textarea class="tinput" id="note" placeholder="发生了什么？此刻在想什么？写给自己就好，不必完整……">${esc(rec.note)}</textarea>
      </div>
    </div>

    <div style="height:10px"></div>
    <p style="text-align:center;font-size:11.5px;color:var(--ink-3);margin:0 0 2px">🔒 数据仅保存在你的设备本地</p>
    <div class="sticky-save">
      <button class="btn" id="save-record">保存此刻的心情</button>
    </div>
  </div>`;
}

function vRecordSaved() {
  const m = recSaved;
  const low = m.valence < 3;
  return `
  <div class="page">
    <div class="save-ok">
      <div class="so-emoji">${m.emoji}</div>
      <h2>已为你收藏此刻</h2>
      <p>${m.note ? `“${esc(m.note)}”` : '谢谢你愿意看见自己的情绪。'}</p>
      <p class="so-sub">${low ? '辛苦了。情绪没有对错，你已经迈出了照顾自己的第一步。' : '把这份好心情存下来，低落的时候回来看一看。'}</p>
      <button class="btn" data-act="record-again">再记一条</button>
      <button class="btn ghost" data-act="record-after">${low ? '试试 3 分钟呼吸练习 🌿' : '去关怀中心看看 🌸'}</button>
      <button class="mini-link" data-act="goto-diary">今天想多说点？写篇日记 →</button>
    </div>
  </div>`;
}

function bindRecord() {
  if (rec.mode === 'diary') { bindDiary(); return; }
  $$('[data-mode]').forEach(b => b.addEventListener('click', () => { rec.mode = b.dataset.mode; route(); }));
  const grid = $('.mood-grid');
  $$('.mood-cell').forEach(b => b.addEventListener('click', () => {
    rec.mood = b.dataset.mood;
    const m = moodById(rec.mood);
    $$('.mood-cell').forEach(c => {
      const on = c.dataset.mood === rec.mood;
      c.classList.toggle('sel', on);
      if (on) { c.style.setProperty('--mc', m.color); c.style.setProperty('--ms', m.soft); }
    });
    updateRecordPreview();
  }));
  $$('[data-trig]').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.trig;
    rec.triggers = rec.triggers.includes(id) ? rec.triggers.filter(t => t !== id) : [...rec.triggers, id];
    b.classList.toggle('on', rec.triggers.includes(id));
    b.setAttribute('aria-pressed', rec.triggers.includes(id));
    updateRecordPreview();
    const tc = $('#trig-count');
    if (tc) tc.textContent = rec.triggers.length ? ` · 已选 ${rec.triggers.length}` : '';
  }));
  const range = $('#intensity');
  if (range) range.addEventListener('input', () => {
    rec.intensity = Number(range.value);
    const lb = $('#int-label');
    if (lb) lb.textContent = rec.intensity <= 3 ? '一点点' : rec.intensity <= 7 ? '有点强烈' : '非常强烈';
  });
  const note = $('#note');
  if (note) note.addEventListener('input', () => { rec.note = note.value; });
  const saveBtn = $('#save-record');
  if (saveBtn) saveBtn.addEventListener('click', () => {
    if (!rec.mood) {
      // 温和引导：不报错，把用户带回第一步
      toast('先选一个心情吧', '💭');
      if (grid) {
        grid.classList.remove('shake'); void grid.offsetWidth; grid.classList.add('shake');
        if (grid.scrollIntoView) grid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }
    const m = moodById(rec.mood);
    S.records.push({ ts: Date.now(), mood: rec.mood, valence: m.valence, intensity: rec.intensity, triggers: [...rec.triggers], note: rec.note.trim() });
    // 自动完成今日「记录心情」关怀任务
    if (!S.care.days[todayKey()]) S.care.days[todayKey()] = { done: [] };
    if (!S.care.days[todayKey()].done.includes('record')) S.care.days[todayKey()].done.push('record');
    save();
    rec = { mood: null, intensity: 5, triggers: [], note: '' };
    recSaved = m;
    confetti();
    toast('已为你收藏此刻', m.emoji);
    route();
  });
}

function updateRecordPreview() {
  const pv = $('#rec-preview');
  if (!pv) return;
  const sel = rec.mood ? moodById(rec.mood) : null;
  if (sel) {
    pv.classList.remove('hint');
    pv.removeAttribute('data-act');
    pv.removeAttribute('role');
    pv.innerHTML = `<span class="big">${sel.emoji}</span><span>此刻的你感到 <b>${sel.name}</b>${rec.triggers.length ? ` · 与 <b>${rec.triggers.map(t => trigById(t).name).join('、')}</b> 有关` : ''}</span>`;
  } else {
    pv.classList.add('hint');
    pv.setAttribute('data-act', 'pick-mood');
    pv.setAttribute('role', 'button');
    pv.innerHTML = '<span class="big">💭</span><span>先选一个最贴近的心情，再补充细节</span>';
  }
}

/* ============================================================
   日记
   ============================================================ */
function diarySorted() { return [...S.diary].sort((a, b) => b.ts - a.ts); }

function diaryDateLabel(ts) {
  const d = new Date(ts);
  const t = new Date(); t.setHours(0, 0, 0, 0);
  const dd = new Date(d); dd.setHours(0, 0, 0, 0);
  const diff = Math.round((t - dd) / 864e5);
  if (diff === 0) return '今天';
  if (diff === 1) return '昨天';
  return `${d.getMonth() + 1}月${d.getDate()}日 · ${WEEK[d.getDay()]}`;
}

function vDiary() {
  if (diaryDraft) return vDiaryEditor();
  const list = diarySorted();
  const entriesHtml = list.map(en => {
    const m = en.mood ? moodById(en.mood) : null;
    return `
    <div class="d-entry" data-diary="${en.id}" role="button" aria-label="阅读日记：${esc(en.title || en.content.slice(0, 12))}">
      <div class="d-date"><b>${diaryDateLabel(en.ts)}</b><span>${fmtClock(en.ts)}</span></div>
      <div class="d-body">
        <div class="d-meta">${en.weather}${m ? ` ${m.emoji} ${m.name}` : ''}</div>
        ${en.title ? `<h4>${esc(en.title)}</h4>` : ''}
        <p>${esc(en.content.length > 60 ? en.content.slice(0, 60) + '…' : en.content)}</p>
      </div>
      <span class="d-chev">${I.chev}</span>
    </div>`;
  }).join('');

  return `
  <div class="page">
    <div class="page-head">
      <div>
        <div class="page-title">我的日记</div>
        <div class="page-sub">${list.length ? `共 ${list.length} 篇 · 文字也是安放情绪的地方` : '给每一天留几行字'}</div>
      </div>
    </div>

    <div class="seg" style="margin-bottom:14px">
      <button class="${rec.mode === 'mood' ? 'on' : ''}" data-mode="mood">心情速记</button>
      <button class="${rec.mode === 'diary' ? 'on' : ''}" data-mode="diary">日记</button>
    </div>

    ${list.length ? `
      <button class="btn" data-act="diary-new">✍️ 写一篇新日记</button>
      <div style="height:12px"></div>
      <div class="card" style="padding:4px 18px">${entriesHtml}</div>` : `
      <div class="empty" style="padding-top:48px">
        <div class="big">📔</div>
        <p>还没有日记<br>不必长篇大论，写几句话就很好</p>
        <button class="btn" data-act="diary-new" style="max-width:260px;margin:16px auto 0">写第一篇日记</button>
      </div>`}
  </div>`;
}

function vDiaryEditor() {
  const ed = diaryDraft;
  const now = new Date();
  return `
  <div class="page">
    <div class="page-head" style="align-items:center">
      <button class="back-btn" data-act="diary-back" aria-label="返回">← 返回</button>
      <div style="text-align:center;flex:1">
        <div class="page-title" style="font-size:19px">${ed.id ? '编辑日记' : '写日记'}</div>
        <div class="page-sub">${now.getMonth() + 1}月${now.getDate()}日 · ${WEEK[now.getDay()]}</div>
      </div>
      <span style="width:56px"></span>
    </div>

    <div class="card">
      <div class="field" style="margin-top:0">
        <h4>今天的天气</h4>
        <div class="weather-row">
          ${WEATHERS.map(w => `<button class="w-chip ${ed.weather === w ? 'on' : ''}" data-w="${w}" aria-pressed="${ed.weather === w}">${w}</button>`).join('')}
        </div>
      </div>

      <div class="field">
        <h4>此刻的心情（可选）</h4>
        <div class="d-mood-row">
          ${MOODS.map(m => `<button class="dm ${ed.mood === m.id ? 'on' : ''}" data-dm="${m.id}" style="${ed.mood === m.id ? `--mc:${m.color};--ms:${m.soft}` : ''}" aria-label="${m.name}">${m.emoji}</button>`).join('')}
        </div>
      </div>

      <div class="field">
        <h4>标题（可选）</h4>
        <input type="text" class="tinput" id="d-title" maxlength="30" value="${esc(ed.title)}" placeholder="给今天起个标题">
      </div>

      <div class="field">
        <h4>正文</h4>
        <textarea class="tinput" id="d-content" style="min-height:220px" placeholder="今天发生了什么？此刻在想什么？写给自己就好……">${esc(ed.content)}</textarea>
      </div>
    </div>

    <div style="height:10px"></div>
    <div class="sticky-save">
      <button class="btn" id="diary-save">${ed.id ? '保存修改' : '保存日记'}</button>
      ${ed.id ? '<button class="btn ghost" id="diary-delete" style="margin-top:10px">删除这篇日记</button>' : ''}
    </div>
  </div>`;
}

function bindDiary() {
  $$('[data-mode]').forEach(b => b.addEventListener('click', () => { rec.mode = b.dataset.mode; route(); }));

  if (diaryDraft) {
    $$('[data-w]').forEach(b => b.addEventListener('click', () => {
      diaryDraft.weather = b.dataset.w;
      $$('[data-w]').forEach(c => c.classList.toggle('on', c.dataset.w === diaryDraft.weather));
    }));
    $$('[data-dm]').forEach(b => b.addEventListener('click', () => {
      diaryDraft.mood = diaryDraft.mood === b.dataset.dm ? null : b.dataset.dm;
      const m = diaryDraft.mood ? moodById(diaryDraft.mood) : null;
      $$('[data-dm]').forEach(c => {
        const on = c.dataset.dm === diaryDraft.mood;
        c.classList.toggle('on', on);
        if (on && m) { c.style.setProperty('--mc', m.color); c.style.setProperty('--ms', m.soft); }
      });
    }));
    const ti = $('#d-title');
    if (ti) ti.addEventListener('input', () => { diaryDraft.title = ti.value; });
    const ct = $('#d-content');
    if (ct) ct.addEventListener('input', () => { diaryDraft.content = ct.value; });
    const sv = $('#diary-save');
    if (sv) sv.addEventListener('click', () => {
      if (!diaryDraft.content.trim()) {
        toast('写下点什么吧，哪怕一句也好', '📔');
        if (ct) { ct.classList.remove('shake'); void ct.offsetWidth; ct.classList.add('shake'); if (ct.focus) ct.focus(); }
        return;
      }
      if (diaryDraft.id) {
        const en = S.diary.find(x => x.id === diaryDraft.id);
        if (en) Object.assign(en, { weather: diaryDraft.weather, mood: diaryDraft.mood, title: diaryDraft.title.trim(), content: diaryDraft.content.trim() });
        toast('日记已更新', '📔');
      } else {
        S.diary.push({ id: 'd' + Date.now(), ts: Date.now(), weather: diaryDraft.weather, mood: diaryDraft.mood, title: diaryDraft.title.trim(), content: diaryDraft.content.trim() });
        toast('日记已保存', '📔');
      }
      save();
      diaryDraft = null;
      route();
    });
    const del = $('#diary-delete');
    if (del) del.addEventListener('click', () => {
      openModal(`
        <div class="dialog">
          <div class="d-emoji">🗑️</div>
          <h3>删除这篇日记？</h3>
          <p>删除后无法恢复。</p>
          <button class="btn danger" id="d-del-ok">确认删除</button>
          <button class="btn ghost" id="d-del-no">再想想</button>
        </div>`, '', true);
      $('#d-del-ok').addEventListener('click', () => {
        S.diary = S.diary.filter(x => x.id !== diaryDraft.id);
        save(); closeTop(); diaryDraft = null; route();
        toast('日记已删除', '🧹');
      });
      $('#d-del-no').addEventListener('click', closeTop);
    });
  }
}

function openDiarySheet(id) {
  const en = S.diary.find(x => x.id === id);
  if (!en) return;
  const m = en.mood ? moodById(en.mood) : null;
  openModal(`
    <div class="sheet">
      <div class="sheet-grip"></div>
      <div class="sheet-head">
        <div class="d-sheet-date">${diaryDateLabel(en.ts)} · ${fmtClock(en.ts)} · ${en.weather}${m ? ` ${m.emoji} ${m.name}` : ''}</div>
        <h2 style="margin-top:6px">${esc(en.title || '无题')}</h2>
        <button class="cancel-x" data-close>${I.x}</button>
      </div>
      <div class="d-sheet-content">${esc(en.content).replace(/\n/g, '<br>')}</div>
      <div style="height:14px"></div>
      <button class="btn ghost" id="d-edit">✏️ 编辑这篇日记</button>
      <button class="btn ghost" id="d-del" style="margin-top:10px;color:#D9574A">删除</button>
    </div>`);
  $$('.overlay [data-close]').forEach(b => b.addEventListener('click', closeTop));
  $('#d-edit').addEventListener('click', () => {
    closeTop();
    diaryDraft = { id: en.id, weather: en.weather, mood: en.mood, title: en.title, content: en.content };
    route();
  });
  $('#d-del').addEventListener('click', () => {
    S.diary = S.diary.filter(x => x.id !== id);
    save(); closeTop(); route();
    toast('日记已删除', '🧹');
  });
}

/* ============================================================
   分析
   ============================================================ */
let insightsRange = 'week'; // week | month

function vInsights() {
  const rs = S.records;
  if (!rs.length) {
    return `
    <div class="page">
      <div class="page-head">
        <div><div class="page-title">情绪分析</div><div class="page-sub">看见情绪的模式，就是改变的开始</div></div>
      </div>
      <div class="empty" style="padding-top:64px">
        <div class="big">🔍</div>
        <p>还没有足够的心情记录<br>先记录几天，心屿会为你找出情绪的模式与诱因</p>
        <button class="btn" data-act="seed-demo" style="max-width:260px;margin:16px auto 0">载入 21 天示例数据体验一下</button>
      </div>
    </div>`;
  }

  const n = insightsRange === 'week' ? 7 : 30;
  const range = rangeKeys(n);
  const points = range.map(d => ({ label: `${d.date.getMonth() + 1}/${d.date.getDate()}`, v: dayAvg(d.key) }));

  const freq = {};
  rs.forEach(r => freq[r.mood] = (freq[r.mood] || 0) + 1);
  const maxFreq = Math.max(...Object.values(freq));
  const distHtml = MOODS.filter(m => freq[m.id]).sort((a, b) => freq[b.id] - freq[a.id]).map(m => `
    <div class="row">
      <span class="emo">${m.emoji}</span>
      <div class="track"><div class="fill" style="width:${Math.round(freq[m.id] / maxFreq * 100)}%;background:${m.color}"></div></div>
      <span class="cnt">${freq[m.id]} 次</span>
    </div>`).join('');

  const tStat = {};
  rs.forEach(r => (r.triggers || []).forEach(t => {
    if (!tStat[t]) tStat[t] = { count: 0, sum: 0 };
    tStat[t].count++; tStat[t].sum += r.valence;
  }));
  const tList = Object.entries(tStat).map(([id, s]) => ({ ...trigById(id), count: s.count, avg: s.sum / s.count }))
    .sort((a, b) => b.count - a.count).slice(0, 5);
  const maxT = tList.length ? Math.max(...tList.map(t => t.count)) : 1;
  const trigHtml = tList.map(t => `
    <div class="trow">
      <span class="t-ico">${t.icon}</span>
      <span class="t-name">${t.name}</span>
      <span class="t-bar"><i style="width:${Math.round(t.count / maxT * 100)}%;background:${heatColor(t.avg)}"></i></span>
      <span class="t-val">${t.count}次 · ${t.avg.toFixed(1)}分</span>
    </div>`).join('');

  const cards = insightsFor(rs);
  const insightHtml = cards.map(c => `
    <div class="insight">
      <div class="ico">${c.icon}</div>
      <div><b>${c.title}</b><p>${esc(c.text)}</p></div>
    </div>`).join('');

  const stats = [
    { v: rs.length, k: '心情记录' },
    { v: avgOf(rs) != null ? avgOf(rs).toFixed(1) : '—', k: '平均心情 / 5' },
    { v: streakDays(), k: '连续记录天数' },
  ];

  let calendar = '';
  if (insightsRange === 'month') {
    const cells = range.map(d => {
      const v = dayAvg(d.key);
      return `<div style="height:34px;border-radius:10px;display:grid;place-items:center;font-size:10.5px;font-weight:700;
        ${v != null ? `background:${heatColor(v)};color:#fff` : 'background:#F4EFE7;color:#C8C0B2'}"
        title="${d.key}${v != null ? ' · 平均心情 ' + v.toFixed(1) : ''}">${d.date.getDate()}</div>`;
    }).join('');
    calendar = `
    <div class="card">
      <div class="card-title"><h3>心情日历 · 近 30 天</h3><span class="chart-legend" style="margin:0"><i style="background:#5BB8A5"></i>好<i style="background:#E8604C"></i>低</span></div>
      <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:6px">${cells}</div>
    </div>`;
  }

  return `
  <div class="page">
    <div class="page-head">
      <div><div class="page-title">情绪分析</div><div class="page-sub">看见情绪的模式，就是改变的开始</div></div>
    </div>

    ${S.demo ? `
    <div class="demo-bar" style="margin-bottom:14px">🧪 当前包含示例数据
      <button data-act="clear-demo">清除示例数据</button>
    </div>` : ''}

    <div class="stat-row">
      ${stats.map(s => `<div class="stat"><div class="v">${s.v}</div><div class="k">${s.k}</div></div>`).join('')}
    </div>

    <div style="height:14px"></div>
    <div class="card">
      <div class="card-title">
        <h3>心情趋势</h3>
        <div class="seg" style="margin:0">
          <button class="${insightsRange === 'week' ? 'on' : ''}" data-range="week">周</button>
          <button class="${insightsRange === 'month' ? 'on' : ''}" data-range="month">月</button>
        </div>
      </div>
      ${trendChart(points, 340, 130, { color: '#F0795C' })}
      <div class="chart-legend"><span><i style="background:#F0795C"></i>日均心情（1–5 分）</span></div>
    </div>

    ${calendar}

    <div class="card">
      <div class="card-title"><h3>情绪分布</h3></div>
      <div class="bars">${distHtml}</div>
    </div>

    <div class="card">
      <div class="card-title"><h3>触发因素分析</h3></div>
      ${trigHtml || '<div class="empty" style="padding:16px"><p>记录时选择触发因素，这里会分析它们与心情的关系</p></div>'}
      <div class="chart-legend"><span><i style="background:#5BB8A5"></i>伴随较高心情</span><span><i style="background:#E8604C"></i>伴随较低心情</span></div>
    </div>

    <div class="card">
      <div class="card-title"><h3>心屿洞察</h3></div>
      ${insightHtml || '<div class="empty" style="padding:16px"><p>更多记录会带来更多洞察</p></div>'}
    </div>
  </div>`;
}

function bindInsights() {
  $$('[data-range]').forEach(b => b.addEventListener('click', () => {
    insightsRange = b.dataset.range;
    route();
  }));
}

/* ============================================================
   关怀
   ============================================================ */
let activeScene = null;

function vCare() {
  const last = lastRecord();
  let heroText, heroEmoji = '🌿';
  if (last && (Date.now() - last.ts) < 864e5) {
    const m = moodById(last.mood);
    heroText = m.valence < 3
      ? `最近你有些「${m.name}」。情绪会来，也会走——先给自己几分钟，让身体放松下来。`
      : `看到你在照顾自己，真好。保持这份好心情，也别忘了给身体充充电。`;
    heroEmoji = m.valence < 3 ? '🤍' : '🌸';
  } else {
    heroText = '照顾自己，是你能给自己最温柔的能力。选一种方式，陪自己待一会儿。';
  }

  const medHtml = MEDITATIONS.map(m => `
    <div class="h-card" data-med="${m.id}">
      <div class="h-ic">${m.icon}</div>
      <h4>${m.name}</h4>
      <p>${m.desc}</p>
      <span class="dur">${m.dur} 分钟</span>
    </div>`).join('');

  const sceneHtml = SCENES.map(s => `
    <div class="scene ${activeScene === s.id ? 'playing' : ''}" data-scene="${s.id}">
      <div class="s-ic">${s.icon}</div>
      <span>${s.name}</span>
      <div class="eq"><i></i><i></i><i></i><i></i></div>
    </div>`).join('');

  const exHtml = EXERCISES.map(e => `
    <div class="ex" data-ex="${e.id}">
      <span class="ex-ic" style="background:${['#FFF3DF', '#E5F4EF', '#FFE8F0', '#F1EBFB'][EXERCISES.indexOf(e) % 4]}">${e.icon}</span>
      <div class="ex-body"><h4>${e.name}</h4><p>${e.tag} · 无器械 · 在家可完成</p></div>
      <div class="ex-tags"><span class="tag" style="background:var(--green-soft);color:var(--green)">${e.dur} 分钟</span><span class="tag" style="background:var(--card-2);color:var(--ink-2)">${e.level}</span></div>
    </div>`).join('');

  const musicHtml = MUSIC.map(m => `
    <div class="music-card" data-q="${esc(m.q)}">
      <span class="m-ic">${m.icon}</span>
      <div><h4>${m.name}</h4><p>${m.desc}</p></div>
      <span class="m-go">${I.chev}</span>
    </div>`).join('');

  return `
  <div class="page">
    <div class="page-head">
      <div><div class="page-title">自我关怀</div><div class="page-sub">温柔地照顾自己，是一种能力</div></div>
    </div>

    <div class="care-hero">
      <div class="h-label">心屿关怀 · 为你推荐</div>
      <h2>${heroEmoji} 先照顾情绪，再处理事情</h2>
      <p>${heroText}</p>
    </div>

    <div style="height:14px"></div>
    <div class="breathe-card" data-act="breath">
      <span class="bc-ic">🌬️</span>
      <div><h3>呼吸练习</h3><p>4-7-8 呼吸法 · 最快 3 分钟安抚情绪</p></div>
      <span class="go">开始 ${I.chev}</span>
    </div>

    <div class="card">
      <div class="card-title"><h3>冥想引导</h3></div>
      <div class="h-scroll">${medHtml}</div>
    </div>

    <div class="card">
      <div class="card-title"><h3>声音场景</h3><span class="more">点击播放 · 本地合成</span></div>
      <div class="scene-grid">${sceneHtml}</div>
    </div>

    <div class="card">
      <div class="card-title"><h3>音乐处方</h3></div>
      ${musicHtml}
      <p class="notice" style="margin-top:12px">🎧 也可以直接播放上方「舒缓琴音」场景，无需联网、无需登录。</p>
    </div>

    <div class="card">
      <div class="card-title"><h3>动一动，把情绪排出去</h3></div>
      <div class="ex-list">${exHtml}</div>
    </div>
  </div>`;
}

function openExerciseSheet(e) {
  openModal(`
    <div class="sheet">
      <div class="sheet-grip"></div>
      <div class="sheet-head">
        <h2>${e.icon} ${e.name}</h2>
        <div class="sub">${e.dur} 分钟 · ${e.level} · ${e.tag} · 跟着做就行</div>
        <button class="cancel-x" data-close>${I.x}</button>
      </div>
      ${e.steps.map((s, i) => `
        <div class="insight" style="margin-top:10px">
          <div class="ico" style="background:var(--green-soft);font-size:14px;font-weight:800;color:var(--green)">${i + 1}</div>
          <div><b>第 ${i + 1} 步</b><p>${s}</p></div>
        </div>`).join('')}
      <div style="height:18px"></div>
      <button class="btn" id="ex-done">完成练习，给自己点赞 🌟</button>
    </div>`);
  $$('.overlay [data-close]').forEach(b => b.addEventListener('click', closeTop));
  $('#ex-done').addEventListener('click', () => {
    S.care.sessions.push({ ts: Date.now(), type: 'exercise', dur: e.dur });
    save();
    closeTop();
    confetti();
    toast('运动完成，情绪会感谢你', '🌟');
  });
}

function bindCare() {
  $$('[data-med]').forEach(c => c.addEventListener('click', () => openMedPlayer(MEDITATIONS.find(m => m.id === c.dataset.med))));
  $$('[data-scene]').forEach(c => c.addEventListener('click', () => toggleScene(c.dataset.scene)));
  $$('[data-ex]').forEach(c => c.addEventListener('click', () => openExerciseSheet(EXERCISES.find(x => x.id === c.dataset.ex))));
  $$('[data-q]').forEach(c => c.addEventListener('click', () => {
    const q = encodeURIComponent(c.dataset.q);
    openModal(`
      <div class="dialog" style="position:relative">
        <div class="d-emoji">🎵</div>
        <h3>${esc(c.dataset.q)}</h3>
        <p>在音乐平台搜索这个主题，听 10 分钟，留意身体是否放松了一些。</p>
        <button class="btn" id="open-163">在网易云音乐中搜索</button>
        <button class="mini-link" id="open-qq">改用 QQ 音乐搜索 →</button>
      </div>`, '', true);
    $('#open-163').addEventListener('click', () => window.open(`https://music.163.com/#/search/m/?s=${q}`, '_blank'));
    $('#open-qq').addEventListener('click', () => window.open(`https://y.qq.com/n/ryqq/search?w=${q}`, '_blank'));
  }));
}

/* ============================================================
   我的
   ============================================================ */
function vProfile() {
  const stats = [
    { v: S.records.length, k: '心情记录' },
    { v: S.diary.length, k: '日记篇数' },
    { v: streakDays(), k: '连续天数' },
    { v: S.care.sessions.filter(s => s.type === 'exercise').length + (S.care.sessions.filter(s => s.type === 'breathe').length) + (S.care.sessions.filter(s => s.type === 'meditate').length), k: '关怀次数' },
    { v: Math.round(S.care.sessions.filter(s => s.type === 'meditate').reduce((a, s) => a + (s.dur || 0), 0)), k: '冥想分钟' },
  ];

  return `
  <div class="page">
    <div class="page-head"><div><div class="page-title">我的</div><div class="page-sub">你的专属情绪小岛</div></div></div>

    <div class="profile-top">
      <div class="avatar" data-act="avatar">${esc(S.avatar)}<span class="edit-dot">✎</span></div>
      <button class="p-info" data-act="edit-name" aria-label="修改昵称">
        <h2>${esc(S.name || '小屿的朋友')} <span class="p-edit">✎</span></h2>
        <p>与心屿相识的第 ${Math.max(streakDays(), 1)} 天 · 点击修改昵称</p>
      </button>
    </div>

    <div style="height:14px"></div>
    <div class="stat-row" style="grid-template-columns:repeat(5,1fr);gap:8px">
      ${stats.map(s => `<div class="stat" style="padding:12px 6px"><div class="v" style="font-size:17px">${s.v}</div><div class="k">${s.k}</div></div>`).join('')}
    </div>

    <div class="card">
      <div class="card-title"><h3>设置</h3></div>
      <div class="set-row">
        <span class="s-label"><span class="s-ic">🔔</span><span>每日记录提醒<span class="s-sub">温柔地提醒你照顾情绪</span></span></span>
        <div style="display:flex;align-items:center;gap:10px">
          <span class="reminder-time" id="remind-time">${esc(S.settings.remindAt)}</span>
          <button class="switch ${S.settings.remindOn ? 'on' : ''}" id="remind-switch" aria-label="每日提醒开关"></button>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-title"><h3>数据管理</h3></div>
      <div class="set-row">
        <span class="s-label"><span class="s-ic">📤</span><span>导出我的数据<span class="s-sub">下载 JSON 备份</span></span></span>
        <button class="btn small ghost" data-act="export">导出</button>
      </div>
      ${!S.records.length ? `
      <div class="set-row">
        <span class="s-label"><span class="s-ic">🧪</span><span>载入示例数据<span class="s-sub">用 21 天虚拟数据体验分析功能</span></span></span>
        <button class="btn small ghost" data-act="seed-demo">载入</button>
      </div>` : ''}
      <div class="set-row">
        <span class="s-label"><span class="s-ic" style="background:#FDF0EE">🗑️</span><span style="color:#D9574A">清空全部数据<span class="s-sub" style="color:#E8A9A1">不可恢复，请先导出备份</span></span></span>
        <button class="btn small danger" data-act="clear-all">清空</button>
      </div>
    </div>

    <div class="card">
      <div class="card-title"><h3>隐私与安全</h3></div>
      <div class="insight" style="background:#fff;box-shadow:none;padding:0">
        <div class="ico" style="background:var(--green-soft)">🔒</div>
        <div><b>你的数据只属于你</b><p>所有记录仅保存在本机浏览器的本地存储中，不上传任何服务器。清除浏览器数据会同时清除记录，记得定期导出备份。</p></div>
      </div>
    </div>

    <div class="about">
      <div class="logo">🌿</div>
      <div><b>心屿 XinYu</b> v1.0.0</div>
      <div>用温柔的方式，陪你照顾自己。</div>
      <div>情绪没有对错，每一种都值得被看见。</div>
    </div>
  </div>`;
}

function bindProfile() {
  const sw = $('#remind-switch');
  if (sw) sw.addEventListener('click', () => toggleReminder(sw));
  const rm = $('#remind-time');
  if (rm) rm.addEventListener('click', () => {
    const cur = S.settings.remindAt;
    openModal(`
      <div class="dialog" style="position:relative">
        <div class="d-emoji">🔔</div>
        <h3>选择提醒时间</h3>
        <p>每天这个时间，如果还没记录心情，心屿会温柔提醒你。</p>
        <input type="time" class="tinput" id="remind-input" value="${cur}">
        <button class="btn" id="remind-save">保存时间</button>
      </div>`, '', true);
    $('#remind-save').addEventListener('click', () => {
      S.settings.remindAt = $('#remind-input').value || cur;
      save();
      closeTop();
      route();
      toast('提醒时间已更新', '🔔');
    });
  });
}

function toggleReminder(sw) {
  if (!S.settings.remindOn) {
    if (!('Notification' in window)) { toast('当前浏览器不支持通知', '⚠️'); return; }
    const res = Notification.requestPermission();
    const done = p => {
      if (p === 'granted') {
        S.settings.remindOn = true; save();
        sw.classList.add('on');
        toast(`已开启每日 ${S.settings.remindAt} 提醒`, '🔔');
      } else {
        toast('未获得通知权限，无法提醒', '🙈');
      }
    };
    if (res && res.then) res.then(done); else done(res);
  } else {
    S.settings.remindOn = false; save();
    sw.classList.remove('on');
    toast('已关闭每日提醒', '🔕');
  }
}

function reminderTick() {
  if (!S.settings.remindOn) return;
  const now = new Date();
  const cur = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  if (cur === S.settings.remindAt && dayAvg(todayKey()) == null && S.lastNotifyDay !== todayKey() && 'Notification' in window && Notification.permission === 'granted') {
    S.lastNotifyDay = todayKey();
    save();
    try { new Notification('心屿 · 此刻的你，感觉怎么样？', { body: '花 30 秒记录一下此刻的心情吧，情绪值得被看见。', icon: 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🌿</text></svg>' }); } catch (e) { /* ignore */ }
  }
}

/* ============================================================
   声音引擎（Web Audio 本地合成）
   ============================================================ */
let AC = null, sceneNodes = null, sceneTimer = null;

function audioCtx() {
  if (!AC) {
    AC = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (AC.state === 'suspended') AC.resume();
  return AC;
}
function noiseBuffer(ac, type = 'white') {
  const len = ac.sampleRate * 2;
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0, b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (type === 'brown') { last = (last + 0.02 * w) / 1.02; data[i] = last * 3.5; }
    else if (type === 'pink') {
      // 标准 Paul Kellet 三状态粉红噪声（1/f 频谱，输出约 ±0.7）
      b0 = 0.99765 * b0 + 0.0990460 * w;
      b1 = 0.96300 * b1 + 0.2965164 * w;
      b2 = 0.57000 * b2 + 1.0526913 * w;
      data[i] = (b0 + b1 + b2 + w * 0.1848) * 0.11;
    }
    else data[i] = w;
  }
  return buf;
}

function buildScene(id, ac, dest) {
  const out = [];
  const mkSrc = type => {
    const s = ac.createBufferSource();
    s.buffer = noiseBuffer(ac, type);
    s.loop = true;
    s.start();
    out.push(s);
    return s;
  };

  if (id === 'rain') {
    // 雨声 = 底色沙沙声（粉噪，高通 300 + 低通 5200）+ 随机雨滴「滴答」
    const hiss = mkSrc('pink');
    const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 300; out.push(hp);
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; out.push(lp);
    const g = ac.createGain(); g.gain.value = 0.34; out.push(g);
    hiss.connect(hp); hp.connect(lp); lp.connect(g); g.connect(dest);
    const drop = () => {
      const t = ac.currentTime + Math.random() * 0.12;
      const o = ac.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(900 + Math.random() * 3000, t);
      o.frequency.exponentialRampToValueAtTime(400, t + 0.09);
      const og = ac.createGain();
      og.gain.setValueAtTime(0.0001, t);
      og.gain.exponentialRampToValueAtTime(0.05 + Math.random() * 0.06, t + 0.014);
      og.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
      o.connect(og); og.connect(dest);
      o.start(t); o.stop(t + 0.13);
      out.push(o, og);
    };
    drop(); drop();
    sceneTimer = setInterval(drop, 130);
  }

  if (id === 'ocean') {
    // 海浪 = 缓慢起伏的棕噪浪涌 + 与浪头同步的白色浪花
    const swell = mkSrc('brown');
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520; out.push(f);
    const g = ac.createGain(); g.gain.value = 0.42; out.push(g);
    const lfo = ac.createOscillator(); lfo.frequency.value = 0.08; out.push(lfo);
    const lg = ac.createGain(); lg.gain.value = 0.2; out.push(lg);
    lfo.connect(lg); lg.connect(g.gain);
    swell.connect(f); f.connect(g); g.connect(dest);
    const foam = mkSrc('white');
    const ff = ac.createBiquadFilter(); ff.type = 'lowpass'; ff.frequency.value = 1500; out.push(ff);
    const fg = ac.createGain(); fg.gain.value = 0.12; out.push(fg);
    const flg = ac.createGain(); flg.gain.value = 0.1; out.push(flg);
    lfo.connect(flg); flg.connect(fg.gain);
    foam.connect(ff); ff.connect(fg); fg.connect(dest);
    lfo.start();
  }

  if (id === 'wind') {
    // 林间微风 = 粉噪带通滤波，频率与音量双重缓慢摆动，形成「一阵一阵」的阵风感
    const src = mkSrc('pink');
    const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 160; out.push(hp);
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 500; bp.Q.value = 0.8; out.push(bp);
    const g = ac.createGain(); g.gain.value = 0.55; out.push(g);
    const lfoF = ac.createOscillator(); lfoF.frequency.value = 0.11; out.push(lfoF);
    const lfg = ac.createGain(); lfg.gain.value = 220; out.push(lfg);
    lfoF.connect(lfg); lfg.connect(bp.frequency);
    const lfoG = ac.createOscillator(); lfoG.frequency.value = 0.17; out.push(lfoG);
    const lgg = ac.createGain(); lgg.gain.value = 0.2; out.push(lgg);
    lfoG.connect(lgg); lgg.connect(g.gain);
    src.connect(hp); hp.connect(bp); bp.connect(g); g.connect(dest);
    lfoF.start(); lfoG.start();
  }

  if (id === 'white') {
    // 白噪音 = 纯净的「嘘——」声，均匀无起伏
    const src = mkSrc('white');
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 8500; out.push(f);
    const g = ac.createGain(); g.gain.value = 0.26; out.push(g);
    src.connect(f); f.connect(g); g.connect(dest);
  }

  if (id === 'piano') {
    // 舒缓琴音 = 柔和和弦长音（Am-F-G-C 循环）+ 五声音阶琶音 + 回声
    const delay = ac.createDelay(2); delay.delayTime.value = 0.42; out.push(delay);
    const fb = ac.createGain(); fb.gain.value = 0.34; out.push(fb);
    const wet = ac.createGain(); wet.gain.value = 0.35; out.push(wet);
    delay.connect(fb); fb.connect(delay);
    delay.connect(wet); wet.connect(dest);
    const bus = ac.createGain(); bus.gain.value = 0.9; out.push(bus);
    bus.connect(dest); bus.connect(delay);
    const chords = [
      [220.00, 261.63, 329.63, 392.00],   // Am
      [174.61, 220.00, 261.63, 349.23],   // F
      [196.00, 246.94, 293.66, 392.00],   // G
      [130.81, 196.00, 261.63, 329.63],   // C
    ];
    const scale = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];
    let ci = 0;
    const chord = () => {
      chords[ci % 4].forEach(fq => {
        const o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = fq;
        const og = ac.createGain();
        og.gain.setValueAtTime(0.0001, ac.currentTime);
        og.gain.linearRampToValueAtTime(0.06, ac.currentTime + 1.6);
        og.gain.linearRampToValueAtTime(0.0001, ac.currentTime + 9.2);
        o.connect(og); og.connect(bus);
        o.start(); o.stop(ac.currentTime + 9.5);
        out.push(o, og);
      });
      ci++;
    };
    const note = () => {
      const fq = scale[Math.floor(Math.random() * scale.length)];
      const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = fq;
      const og = ac.createGain();
      og.gain.setValueAtTime(0.0001, ac.currentTime);
      og.gain.linearRampToValueAtTime(0.05, ac.currentTime + 0.05);
      og.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 2.4);
      o.connect(og); og.connect(bus);
      o.start(); o.stop(ac.currentTime + 2.6);
      out.push(o, og);
    };
    chord();
    sceneTimer = setInterval(chord, 8000);
    const noteTimer = setInterval(note, 1600);
    out.push({ stop: () => clearInterval(noteTimer) });
  }
  return out;
}

function toggleScene(id) {
  const ac = audioCtx();
  if (activeScene === id) {
    stopScene();
    activeScene = null;
    route();
    nowPlayingPill();
    return;
  }
  stopScene();
  const dest = ac.destination;
  sceneNodes = buildScene(id, ac, dest);
  activeScene = id;
  route();
  nowPlayingPill();
  toast(`正在播放 · ${SCENES.find(s => s.id === id).name}`, SCENES.find(s => s.id === id).icon);
}
function stopScene() {
  if (sceneTimer) { clearInterval(sceneTimer); sceneTimer = null; }
  if (sceneNodes) { sceneNodes.forEach(n => { try { n.stop && n.stop(); n.disconnect && n.disconnect(); } catch (e) { /* ignore */ } }); sceneNodes = null; }
  nowPlayingPill();
}

/* 全局「正在播放」悬浮胶囊：随时能知道声音从哪来、怎么关 */
function nowPlayingPill() {
  let el = $('#nowplaying');
  if (!activeScene || player) { if (el) el.remove(); return; }
  const s = SCENES.find(x => x.id === activeScene);
  if (!el) {
    el = document.createElement('button');
    el.id = 'nowplaying';
    el.className = 'nowplaying';
    el.setAttribute('aria-label', '停止播放声音场景');
    el.addEventListener('click', () => {
      activeScene = null; // 先清状态，stopScene 内部的胶囊刷新才会移除它
      stopScene();
      route();
    });
    $('#app').appendChild(el);
  }
  el.innerHTML = `<span class="np-ic">${s.icon}</span><span>${s.name}播放中</span><span class="np-stop">■ 停止</span>`;
}

/* 声音场景选择器（首页快捷入口）：点一个场景立即播放并收起 */
function openScenePicker() {
  openModal(`
    <div class="sheet">
      <div class="sheet-grip"></div>
      <div class="sheet-head">
        <h2>声音场景</h2>
        <div class="sub">选一个场景，声音立即开始（本地合成，无需联网）</div>
        <button class="cancel-x" data-close>${I.x}</button>
      </div>
      <div class="scene-grid">
        ${SCENES.map(s => `
          <button class="scene ${activeScene === s.id ? 'playing' : ''}" data-pick="${s.id}">
            <div class="s-ic">${s.icon}</div><span>${s.name}</span>
            ${activeScene === s.id ? '<div class="eq"><i></i><i></i><i></i><i></i></div>' : ''}
          </button>`).join('')}
      </div>
    </div>`);
  $$('.overlay [data-close]').forEach(b => b.addEventListener('click', closeTop));
  $$('[data-pick]').forEach(b => b.addEventListener('click', () => {
    closeTop();
    toggleScene(b.dataset.pick);
  }));
}

/* ============================================================
   沉浸式练习播放器
   ============================================================ */
let player = null;   // {type, ...}
let pTimer = null, pRaf = null, pStart = 0, pPhase = 0, pElapsedPhase = 0;

function playerHTML() {
  const soundOn = player.sound;
  return `
  <div class="player">
    <div class="p-top">
      <button class="p-close" data-p="close">✕</button>
      <span class="p-title">${player.type === 'breath' ? '呼吸练习 · 4-7-8' : player.med.name}</span>
      <button class="p-sound ${soundOn ? '' : 'off'}" data-p="sound">${soundOn ? I.vol : I.voloff}</button>
    </div>
    <div class="p-phase" id="p-phase"></div>
    <div class="p-timer" id="p-timer">--:--</div>
    <div id="p-body"></div>
    <button class="p-skip" id="p-skip" style="${player.type === 'breath' ? 'display:none' : ''}">跳到下一步 ⏭</button>
  </div>`;
}

function mountPlayer() {
  const root = $('#modal-root');
  root.innerHTML = playerHTML();
  $$('[data-p="close"]').forEach(b => b.addEventListener('click', endPlayer));
  $$('[data-p="sound"]').forEach(b => b.addEventListener('click', () => {
    player.sound = !player.sound;
    if (player.sound) startPlayerScene(); else stopScene();
    const btn = $('[data-p="sound"]');
    if (btn) btn.classList.toggle('off', !player.sound);
  }));
  const skip = $('#p-skip');
  if (skip) skip.addEventListener('click', nextPhase);
}

function startPlayerScene() {
  const ac = audioCtx();
  const id = player.type === 'breath' ? 'rain' : 'piano';
  if (!sceneNodes) sceneNodes = buildScene(id, ac, ac.destination);
}

function openBreathPlayer(mins) {
  player = { type: 'breath', mins, sound: true, phases: [] };
  // 生成 4-7-8 循环
  const target = mins * 60;
  let t = 0;
  while (t < target) {
    if (t + 4 <= target) { player.phases.push({ name: '吸气', sec: 4, from: 0.62, to: 1 }); t += 4; }
    if (t + 7 <= target) { player.phases.push({ name: '屏息', sec: 7, from: 1, to: 1 }); t += 7; }
    if (t + 8 <= target) { player.phases.push({ name: '呼气', sec: 8, from: 1, to: 0.62 }); t += 8; }
    else break;
  }
  if (!player.phases.length) { player.phases = [{ name: '呼吸', sec: target, from: 1, to: 0.62 }]; }
  mountPlayer();
  $('#p-body').innerHTML = `
    <div class="breath-circle">
      <div class="bc-ring r3"></div><div class="bc-ring r2"></div><div class="bc-ring"></div>
      <div class="bc-inner" id="bc-inner">准备好了吗</div>
      <div class="bc-count" id="bc-count">第 1 / ${Math.round(player.phases.length / 3)} 轮</div>
    </div>
    <div class="p-hint" id="p-hint">跟着圆圈的节奏：它变大时吸气，变小时呼气。</div>`;
  startPlayer();
}

function openMedPlayer(med) {
  player = { type: 'med', med, sound: true, phases: med.phases.map(p => ({ ...p })) };
  mountPlayer();
  $('#p-body').innerHTML = `
    <div class="p-ring">
      <svg class="ring-svg" width="120" height="120" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="6"/>
        <circle id="p-progress" cx="60" cy="60" r="52" fill="none" stroke="#C9B8F5" stroke-width="6" stroke-linecap="round"
          stroke-dasharray="326.7" stroke-dashoffset="326.7"/>
      </svg>
    </div>
    <div class="p-hint" id="p-hint"></div>`;
  startPlayer();
}

function startPlayer() {
  pStart = Date.now();
  pPhase = 0;
  pElapsedPhase = 0;
  updatePlayerPhase();
  if (player.sound) startPlayerScene();
  pTimer = setInterval(tickPlayer, 250);
  pRaf = requestAnimationFrame(renderPlayerLoop);
}
function totalSec() {
  if (player.type === 'breath') return player.phases.reduce((a, p) => a + p.sec, 0);
  return player.phases.reduce((a, p) => a + p.sec, 0);
}
function tickPlayer() {
  const now = Date.now();
  const total = now - pStart;
  const secs = totalSec() - Math.floor(total / 1000);
  if (secs <= 0) { endPlayer(true); return; }
  $('#p-timer').textContent = `${pad(Math.floor(secs / 60))}:${pad(secs % 60)}`;
  // 相位推进
  const els = Math.floor(total / 1000);
  let acc = 0, idx = 0;
  for (let i = 0; i < player.phases.length; i++) { acc += player.phases[i].sec; if (els < acc) { idx = i; break; } idx = i; }
  if (idx !== pPhase) { pPhase = idx; pElapsedPhase = 0; updatePlayerPhase(); }
  pElapsedPhase = els - (acc - player.phases[idx].sec);
}
function updatePlayerPhase() {
  const ph = player.phases[pPhase];
  const phaseEl = $('#p-phase');
  if (phaseEl) {
    if (player.type === 'breath') {
      const cycle = Math.floor(pPhase / 3) + 1;
      phaseEl.textContent = `${ph.name} · ${ph.sec}s`;
      const bc = $('#bc-count');
      if (bc) bc.textContent = `第 ${cycle} / ${Math.round(player.phases.length / 3)} 轮`;
      $('#p-hint').textContent = ph.name === '吸气' ? '缓慢而深地吸气，让腹部鼓起来……'
        : ph.name === '屏息' ? '轻轻屏住呼吸，保持平静……'
        : '缓缓呼气，把紧绷和烦恼一起呼出去……';
    } else {
      phaseEl.textContent = ph.title;
      $('#p-hint').textContent = ph.text;
    }
  }
}
function nextPhase() {
  const remain = player.phases[pPhase].sec - pElapsedPhase;
  pStart -= remain * 1000; // 把跳过的时长补回时间轴，保持计时一致
  pPhase = Math.min(pPhase + 1, player.phases.length - 1);
  pElapsedPhase = 0;
  updatePlayerPhase();
}
function renderPlayerLoop() {
  if (!player) return;
  if (player.type === 'breath') {
    const ph = player.phases[pPhase];
    const prog = Math.min(1, pElapsedPhase / ph.sec);
    const scale = ph.from + (ph.to - ph.from) * Math.min(1, prog * 1.0);
    const inner = $('#bc-inner');
    if (inner) {
      const s = Math.round(96 * scale);
      inner.style.width = s + 'px'; inner.style.height = s + 'px';
      inner.style.fontSize = Math.round(13 + 3 * scale) + 'px';
      inner.textContent = ph.name === '屏息' && prog > 0.4 ? String(Math.max(1, Math.ceil(ph.sec - pElapsedPhase))) : ph.name;
      inner.style.boxShadow = `0 0 ${Math.round(46 + 34 * scale)}px rgba(143,123,216,${0.35 + 0.25 * scale})`;
    }
    $$('.bc-ring').forEach((r, i) => { r.style.transform = `scale(${0.72 + 0.28 * scale * (i + 1) / 3})`; });
  } else {
    const total = totalSec();
    const elapsed = Math.min(total, (Date.now() - pStart) / 1000);
    const prog = $('#p-progress');
    if (prog) prog.style.strokeDashoffset = String(326.7 * (1 - elapsed / total));
  }
  pRaf = requestAnimationFrame(renderPlayerLoop);
}
function endPlayer(completed = false) {
  clearInterval(pTimer);
  cancelAnimationFrame(pRaf);
  const wasBreath = player && player.type === 'breath';
  const dur = player ? (wasBreath ? player.mins : player.med.dur) : 0;
  const type = wasBreath ? 'breathe' : 'meditate';
  player = null;
  activeScene = null; // 播放器接管音频，结束后不复活旧的场景状态
  stopScene();
  $('#modal-root').innerHTML = '';
  if (completed) {
    S.care.sessions.push({ ts: Date.now(), type, dur });
    save();
    confetti();
    openModal(`
      <div class="dialog">
        <div class="d-emoji">${wasBreath ? '🌬️' : '🧘'}</div>
        <h3>练习完成</h3>
        <p>你刚刚为自己留出了 ${dur} 分钟。<br>现在感觉怎么样？可以顺手记一条心情。</p>
        <button class="btn" id="done-record">记录此刻的感受</button>
        <button class="btn ghost" id="done-close">先休息一下</button>
      </div>`, '', true);
    $('#done-record').addEventListener('click', () => { closeTop(); location.hash = '#/record'; });
    $('#done-close').addEventListener('click', closeTop);
  }
}

/* ============================================================
   引导页（单屏：零学习成本，一次点击即可开始）
   ============================================================ */
function openOnboarding() {
  const ov = openModal(`
    <div class="onb">
      <div class="ob-illu">
        <span class="orbit"></span><span class="orbit o2"></span>
        <span>🏝️</span>
      </div>
      <h2>欢迎来到心屿</h2>
      <p>记录心情 · 发现模式 · 温柔地照顾自己<br>所有数据只保存在你的设备里</p>
      <input type="text" class="tinput" id="ob-name" maxlength="12" placeholder="怎么称呼你？（可跳过）">
      <button class="btn" id="ob-start">开始使用</button>
    </div>`, '', true);
  $('#ob-start').addEventListener('click', finishOnboarding);
  ov.addEventListener('click', e => { if (e.target === ov) finishOnboarding(); }); // 点背景关闭 = 完成引导
}
function finishOnboarding() {
  const inp = $('#ob-name');
  if (inp && inp.value.trim()) S.name = inp.value.trim();
  S.onboarded = true;
  save();
  closeTop();
  toast('欢迎来到心屿，记得好好照顾自己', '🌿');
}

/* ============================================================
   事件委托 & 启动
   ============================================================ */
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]');
  if (!t) return;
  const act = t.dataset.act;
  if (act === 'goto-record') location.hash = '#/record';
  if (act === 'goto-insights') location.hash = '#/insights';
  if (act === 'goto-care') location.hash = '#/care';
  if (act === 'breath') openBreathPlayer(3);
  if (act === 'med') openMedPlayer(MEDITATIONS[0]);
  if (act === 'scene') openScenePicker();
  if (act === 'walk') openExerciseSheet(EXERCISES.find(x => x.id === 'walk'));
  if (act === 'pick-mood') {
    const grid = $('.mood-grid');
    if (grid) {
      grid.classList.remove('shake'); void grid.offsetWidth; grid.classList.add('shake');
      if (grid.scrollIntoView) grid.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }
  if (act === 'record-again') { recSaved = null; route(); }
  if (act === 'record-after') {
    const m = recSaved; recSaved = null;
    if (m && m.valence < 3) openBreathPlayer(3);
    else location.hash = '#/care';
  }
  if (act === 'goto-diary') {
    rec.mode = 'diary'; recSaved = null;
    if (currentTab() === 'record') route(); else location.hash = '#/record';
  }
  if (act === 'diary-new') {
    diaryDraft = { id: null, weather: '☀️', mood: null, title: '', content: '' };
    rec.mode = 'diary'; recSaved = null;
    if (currentTab() === 'record') route(); else location.hash = '#/record';
  }
  if (act === 'diary-back') { diaryDraft = null; route(); }
  if (act === 'edit-name') {
    openModal(`
      <div class="sheet">
        <div class="sheet-grip"></div>
        <div class="sheet-head">
          <h2>修改昵称</h2>
          <div class="sub">心屿会用它来问候你</div>
          <button class="cancel-x" data-close>${I.x}</button>
        </div>
        <input type="text" class="tinput" id="name-input" maxlength="12" value="${esc(S.name)}" placeholder="怎么称呼你？">
        <div style="height:16px"></div>
        <button class="btn" id="name-save">保存</button>
      </div>`);
    $$('.overlay [data-close]').forEach(b => b.addEventListener('click', closeTop));
    $('#name-save').addEventListener('click', () => {
      S.name = $('#name-input').value.trim();
      save(); closeTop(); route();
      toast('昵称已更新', '✏️');
    });
  }
  if (act === 'seed-demo') {
    if (!S.records.length) { seedDemo(); toast('已载入 21 天示例数据', '🧪'); }
    route();
  }
  if (act === 'clear-demo') {
    S.records = []; S.diary = []; S.demo = false; save(); route(); toast('示例数据已清除', '🧹');
  }
  if (act === 'export') {
    const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `xinyu-backup-${todayKey()}.json`;
    a.click();
    toast('数据已导出为 JSON 文件', '📤');
  }
  if (act === 'clear-all') {
    openModal(`
      <div class="dialog">
        <div class="d-emoji">🗑️</div>
        <h3>确定清空全部数据？</h3>
        <p>所有心情记录、关怀数据都会被删除，且无法恢复。<br>建议先导出备份。</p>
        <button class="btn danger" id="confirm-clear">确认清空</button>
        <button class="btn ghost" id="cancel-clear">再想想</button>
      </div>`, '', true);
    $('#confirm-clear').addEventListener('click', () => {
      S.records = []; S.diary = []; S.care = { days: {}, sessions: [] }; S.demo = false; save(); closeTop(); route(); toast('已清空全部数据', '🧹');
    });
    $('#cancel-clear').addEventListener('click', closeTop);
  }
  if (act === 'avatar') {
    const AV = ['🌱', '🐣', '🐰', '🦊', '🐼', '🐳', '🌻', '🌈', '⭐', '🍑', '☁️', '🫧'];
    openModal(`
      <div class="sheet">
        <div class="sheet-grip"></div>
        <div class="sheet-head">
          <h2>选择你的头像</h2>
          <div class="sub">选一个代表此刻的你</div>
          <button class="cancel-x" data-close>${I.x}</button>
        </div>
        <div class="mood-grid" style="grid-template-columns:repeat(4,1fr)">
          ${AV.map(a => `<button class="mood-cell" data-av="${a}" style="padding:16px 2px"><span class="mo">${a}</span></button>`).join('')}
        </div>
      </div>`);
    $$('.overlay [data-close]').forEach(b => b.addEventListener('click', closeTop));
    $$('[data-av]').forEach(b => b.addEventListener('click', () => {
      S.avatar = b.dataset.av; save(); closeTop(); route();
    }));
  }
});

document.addEventListener('click', e => {
  // 日记条目（首页 / 日记列表通用）：点击打开阅读面板
  const de = e.target.closest('[data-diary]');
  if (de) { openDiarySheet(de.dataset.diary); return; }
  // 「去做 →」按钮：打开对应的应用内功能；与勾选互不干扰
  const go = e.target.closest('[data-mgo]');
  if (go) {
    const act = MISSION_ACTIONS[go.dataset.mgo];
    if (act === 'breathe') openBreathPlayer(3);
    if (act === 'record') location.hash = '#/record';
    if (act === 'walk') openExerciseSheet(EXERCISES.find(x => x.id === 'walk'));
    if (act === 'stretch') openExerciseSheet(EXERCISES.find(x => x.id === 'stretch'));
    if (act === 'scene') openScenePicker();
    return;
  }
  // 勾选/取消勾选：只切换完成状态，不弹任何东西
  const mi = e.target.closest('[data-mission]');
  if (!mi || e.target.closest('.m-go')) return;
  const id = mi.dataset.mission;
  if (!S.care.days[todayKey()]) S.care.days[todayKey()] = { done: [] };
  const done = S.care.days[todayKey()].done;
  const nowDone = done.includes(id);
  if (nowDone) {
    S.care.days[todayKey()].done = done.filter(d => d !== id);
    mi.classList.remove('done');
    mi.querySelector('.m-check')?.setAttribute('aria-checked', 'false');
  } else {
    done.push(id);
    mi.classList.add('done');
    mi.querySelector('.m-check')?.setAttribute('aria-checked', 'true');
    toast('完成一件小事，真棒', '🌱');
  }
  save();
  const cardTitle = mi.closest('.card')?.querySelector('.card-title .badge');
  if (cardTitle) cardTitle.textContent = `${done.length}/3`;
});

function boot() {
  buildTabbar();
  window.addEventListener('hashchange', route);
  if (!location.hash) location.hash = '#/home';
  route();
  setInterval(reminderTick, 20000);
  if (!S.onboarded) openOnboarding();
}
boot();
