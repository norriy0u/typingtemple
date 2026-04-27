/* ── LEVEL DATA ── */
const LEVELS = [
  {
    id: 1, name: 'Entrance Hall', desc: 'Famous Sanskrit shlokas in transliteration',
    text: 'Vasudhaiva kutumbakam. The whole world is one family. Satyameva jayate. Truth alone triumphs. Ahimsa paramo dharma. Non-violence is the highest duty.'
  },
  {
    id: 2, name: 'Inner Sanctum', desc: 'Indian proverbs in English',
    text: 'An empty vessel makes much noise. A tree is known by its fruit. The elephant walks while the dogs bark. Do not look at the teeth of a gift horse. A diamond cuts a diamond. The crow went swimming and came back a crane. One who plants a walnut tree does not expect to eat the walnuts. Patience is the key to paradise.'
  },
  {
    id: 3, name: 'Hall of Knowledge', desc: 'Tagore and Vivekananda quotes',
    text: 'Arise awake and stop not until the goal is reached. Where the mind is without fear and the head is held high. Where knowledge is free. We are what our thoughts have made us so take care about what you think. The world is the great gymnasium where we come to make ourselves strong. You cannot believe in God until you believe in yourself. Faith in ourselves will do great things.'
  },
  {
    id: 4, name: 'Sacred Library', desc: 'Technical English with coding terms',
    text: 'The function returns a promise that resolves when the asynchronous operation completes. Initialize the constructor with default parameters. The recursive algorithm traverses the binary tree using depth first search. Implement the interface with abstract methods. The middleware validates authentication tokens before processing each request. Deploy the containerized application to the production cluster using the orchestration framework configuration.'
  },
  {
    id: 5, name: 'Apex Chamber', desc: 'Mixed philosophical text',
    text: 'Tat tvam asi. Thou art that. The observer and the observed are one. Consciousness is the ground of all being. The universe is not outside of you. Look inside yourself and everything that you wish to be you already are. Aham brahmasmi. I am the infinite reality. Knowledge is structured in consciousness. The self is the friend of the self and the self is the enemy of the self. Yoga is the journey of the self through the self to the self.'
  }
];

const RANKS = [
  { min: 0,  title: 'Initiate', emoji: '🪔' },
  { min: 20, title: 'Pilgrim',  emoji: '⛩️' },
  { min: 40, title: 'Scholar',  emoji: '📜' },
  { min: 60, title: 'Sage',     emoji: '🔱' },
  { min: 80, title: 'Guru',     emoji: '🙏' },
];

/* ── STATE ── */
let currentLevel = 0;
let unlockedLevels = JSON.parse(localStorage.getItem('tt_unlocked') || '1');
let charIndex = 0;
let correctChars = 0;
let totalTyped = 0;
let startTime = null;
let timerInterval = null;
let timeLeft = 60;
let isPlaying = false;
let audioCtx = null;
let droneNodes = [];

/* ═══════════ INIT ═══════════ */
document.addEventListener('DOMContentLoaded', () => {
  renderLevels();
  renderLeaderboard();
  showScreen('menu');
});

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-' + id).classList.add('active');
}

/* ── LEVEL SELECT ── */
function renderLevels() {
  const grid = document.getElementById('levelGrid');
  grid.innerHTML = LEVELS.map((lv, i) => {
    const locked = (i + 1) > unlockedLevels;
    return `<div class="level-card ${locked ? 'locked' : ''} ${i === 0 ? 'current' : ''}" 
                 onclick="${locked ? '' : `selectLevel(${i})`}">
      <div class="level-num">${lv.id}</div>
      <div class="level-info">
        <div class="level-name">${lv.name}</div>
        <div class="level-desc">${lv.desc}</div>
      </div>
      <div class="level-lock">${locked ? '🔒' : '🚪'}</div>
    </div>`;
  }).join('');
}

function selectLevel(idx) {
  currentLevel = idx;
  startLevel();
}

/* ── START LEVEL ── */
function startLevel() {
  const lv = LEVELS[currentLevel];
  document.getElementById('currentLevelBadge').textContent = `Level ${lv.id} — ${lv.name}`;
  charIndex = 0; correctChars = 0; totalTyped = 0; startTime = null; timeLeft = 60; isPlaying = false;

  clearInterval(timerInterval);
  updateStats();

  // Render text
  const textDiv = document.getElementById('typingText');
  textDiv.innerHTML = lv.text.split('').map((ch, i) =>
    `<span class="${i === 0 ? 'char-current' : 'char-untyped'}" data-idx="${i}">${ch}</span>`
  ).join('');

  showScreen('game');
  document.getElementById('typingInput').value = '';
  document.getElementById('typingInput').focus();

  startDrone();
}

/* ── TYPING ── */
function handleKeyDown(e) {
  if (!isPlaying && e.key.length === 1) {
    isPlaying = true;
    startTime = Date.now();
    timerInterval = setInterval(tick, 1000);
  }
  if (!isPlaying && e.key !== 'Backspace') return;
  if (timeLeft <= 0) return;

  const text = LEVELS[currentLevel].text;

  if (e.key.length === 1) {
    totalTyped++;
    const span = document.querySelector(`[data-idx="${charIndex}"]`);
    if (!span) return;

    if (e.key === text[charIndex]) {
      span.className = 'char-correct';
      correctChars++;
      playTapSound();
    } else {
      span.className = 'char-wrong';
      playErrorSound();
    }

    charIndex++;
    const next = document.querySelector(`[data-idx="${charIndex}"]`);
    if (next) next.className = 'char-current';

    updateStats();

    // Check completion
    if (charIndex >= text.length) {
      endLevel(true);
    }
  }
}

function tick() {
  timeLeft--;
  document.getElementById('timeValue').textContent = timeLeft;
  if (timeLeft <= 0) endLevel(false);
}

function updateStats() {
  // WPM
  let wpm = 0;
  if (startTime) {
    const elapsed = (Date.now() - startTime) / 60000;
    if (elapsed > 0) wpm = Math.round((correctChars / 5) / elapsed);
  }
  document.getElementById('wpmValue').textContent = wpm;
  document.getElementById('timeValue').textContent = timeLeft;

  // Accuracy ring
  const acc = totalTyped > 0 ? Math.round((correctChars / totalTyped) * 100) : 100;
  document.getElementById('accText').textContent = acc + '%';
  const circumference = 2 * Math.PI * 26;
  const offset = circumference - (acc / 100) * circumference;
  document.getElementById('accRing').style.strokeDasharray = circumference;
  document.getElementById('accRing').style.strokeDashoffset = offset;
}

/* ── END LEVEL ── */
function endLevel(completed) {
  clearInterval(timerInterval);
  isPlaying = false;
  stopDrone();

  const elapsed = (Date.now() - startTime) / 60000;
  const wpm = Math.round((correctChars / 5) / elapsed);
  const acc = totalTyped > 0 ? Math.round((correctChars / totalTyped) * 100) : 0;
  const timeUsed = 60 - timeLeft;

  // Rank
  let rank = RANKS[0];
  for (const r of RANKS) { if (wpm >= r.min) rank = r; }

  // Unlock next
  if (completed && currentLevel + 1 < LEVELS.length) {
    unlockedLevels = Math.max(unlockedLevels, currentLevel + 2);
    localStorage.setItem('tt_unlocked', unlockedLevels);
  }

  // Show results
  document.getElementById('resEmoji').textContent = rank.emoji;
  document.getElementById('resTitle').textContent = rank.title;
  document.getElementById('resWPM').textContent = wpm;
  document.getElementById('resAcc').textContent = acc + '%';
  document.getElementById('resTime').textContent = timeUsed + 's';

  document.getElementById('resultPanel').classList.add('active');

  // Save leaderboard
  saveScore(wpm, acc, rank.title, rank.emoji);

  showScreen('results');
}

/* ── LEADERBOARD ── */
function saveScore(wpm, acc, title, emoji) {
  let lb = JSON.parse(localStorage.getItem('tt_leaderboard') || '[]');
  lb.push({ wpm, acc, title, emoji, date: new Date().toLocaleDateString() });
  lb.sort((a, b) => b.wpm - a.wpm);
  if (lb.length > 10) lb = lb.slice(0, 10);
  localStorage.setItem('tt_leaderboard', JSON.stringify(lb));
  renderLeaderboard();
}

function renderLeaderboard() {
  const el = document.getElementById('lbRows');
  const lb = JSON.parse(localStorage.getItem('tt_leaderboard') || '[]');
  if (lb.length === 0) { el.innerHTML = '<div class="lb-row" style="justify-content:center;color:var(--stone-light)">No champions yet</div>'; return; }
  el.innerHTML = lb.map((s, i) =>
    `<div class="lb-row"><span>${i + 1}. ${s.emoji} ${s.title}</span><span>${s.wpm} WPM · ${s.acc}%</span></div>`
  ).join('');
}

/* ── AUDIO: RAGA DRONE ── */
function startDrone() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  audioCtx.resume();
  stopDrone();

  const notes = [65.41, 98.0, 130.81, 261.63]; // C2, G2, C3, C4
  notes.forEach(freq => {
    const osc = audioCtx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const g = audioCtx.createGain();
    g.gain.value = 0.025;
    osc.connect(g).connect(audioCtx.destination);
    osc.start();
    droneNodes.push({ osc, gain: g });
  });

  // Melody oscillator
  const mel = audioCtx.createOscillator();
  mel.type = 'sine';
  mel.frequency.value = 261.63;
  const mg = audioCtx.createGain();
  mg.gain.value = 0.015;
  mel.connect(mg).connect(audioCtx.destination);
  mel.start();
  droneNodes.push({ osc: mel, gain: mg });

  // Cycle Raga Yaman notes
  const yamanNotes = [261.63, 293.66, 329.63, 369.99, 392.0, 440.0, 493.88, 523.25];
  let noteIdx = 0;
  const melodyInterval = setInterval(() => {
    if (!audioPlaying()) { clearInterval(melodyInterval); return; }
    mel.frequency.setTargetAtTime(yamanNotes[noteIdx % yamanNotes.length], audioCtx.currentTime, 0.3);
    noteIdx++;
  }, 2000);
}

function audioPlaying() { return droneNodes.length > 0; }

function stopDrone() {
  droneNodes.forEach(n => { try { n.osc.stop(); n.osc.disconnect(); n.gain.disconnect(); } catch(e){} });
  droneNodes = [];
}

function playTapSound() {
  if (!audioCtx) return;
  const buf = audioCtx.createBuffer(1, 400, audioCtx.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < 400; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / 50);
  const src = audioCtx.createBufferSource();
  src.buffer = buf;
  const g = audioCtx.createGain();
  g.gain.value = 0.06;
  src.connect(g).connect(audioCtx.destination);
  src.start();
}

function playErrorSound() {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  osc.type = 'sine'; osc.frequency.value = 220;
  const g = audioCtx.createGain();
  g.gain.value = 0.08;
  g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
  osc.connect(g).connect(audioCtx.destination);
  osc.start(); osc.stop(audioCtx.currentTime + 0.3);
}

/* ── SHARE ── */
function shareResult() {
  const c = document.createElement('canvas');
  c.width = 600; c.height = 350;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1c1917'; ctx.fillRect(0, 0, 600, 350);
  ctx.fillStyle = '#9a3412'; ctx.fillRect(0, 0, 600, 6);
  ctx.fillStyle = '#f59e0b';
  ctx.font = 'bold 28px Tiro Devanagari Sanskrit, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TYPING TEMPLE', 300, 60);
  ctx.font = '60px serif';
  ctx.fillText(document.getElementById('resEmoji').textContent, 300, 140);
  ctx.font = 'bold 32px Tiro Devanagari Sanskrit, serif';
  ctx.fillText(document.getElementById('resTitle').textContent, 300, 200);
  ctx.fillStyle = '#fefce8';
  ctx.font = '16px Poppins, sans-serif';
  ctx.fillText(`${document.getElementById('resWPM').textContent} WPM · ${document.getElementById('resAcc').textContent} Accuracy`, 300, 250);
  ctx.fillStyle = 'rgba(254,252,232,0.3)';
  ctx.font = '12px Poppins, sans-serif';
  ctx.fillText('typingtemple', 300, 320);

  const link = document.createElement('a');
  link.download = 'typing-temple-result.png';
  link.href = c.toDataURL('image/png');
  link.click();
}

function goMenu() {
  document.getElementById('resultPanel').classList.remove('active');
  renderLevels();
  showScreen('menu');
}

function retryLevel() {
  document.getElementById('resultPanel').classList.remove('active');
  startLevel();
}
