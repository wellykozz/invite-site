// --- Экраны ---
const screens = document.querySelectorAll('.screen');
function show(id) {
  screens.forEach(s => s.classList.toggle('active', s.id === id));
}

const answers = { place: '', activity: '' };

// --- Конверт: клапан «открывается» сменой символов ---
const envelope = document.getElementById('envelope');
const closedArt = envelope.textContent;
const openArt = `
╔════════════════════════╗
║                        ║
║ ╲                    ╱ ║
║   ╲      ✉       ╱     ║
╚════════════════════════╝`;
envelope.addEventListener('click', () => {
  if (envelope.classList.contains('open')) return;
  envelope.classList.add('open');
  envelope.textContent = openArt;
  setTimeout(() => show('s-invite'), 900);
});

// --- Кнопка «Нет» убегает ---
const noBtn = document.getElementById('noBtn');
function runAway() {
  const x = (Math.random() - 0.5) * 260;
  const y = (Math.random() - 0.5) * 120;
  noBtn.style.transform = `translate(${x}px, ${y}px)`;
}
noBtn.addEventListener('mouseenter', runAway);
noBtn.addEventListener('touchstart', e => { e.preventDefault(); runAway(); }, { passive: false });
noBtn.addEventListener('click', runAway);

// --- «Да» открывает выбор места ---
document.getElementById('yesBtn').addEventListener('click', () => show('s-place'));

// --- Выбор места и занятия ---
document.querySelectorAll('[data-place]').forEach(btn =>
  btn.addEventListener('click', () => {
    answers.place = btn.dataset.place;
    show('s-activity');
  }));

document.querySelectorAll('[data-activity]').forEach(btn =>
  btn.addEventListener('click', () => {
    answers.activity = btn.dataset.activity;
    show('s-time');
  }));

// --- Барабаны времени ---
const ITEM_H = 50;
const hours = Array.from({ length: 24 }, (_, i) => i);
const minutes = Array.from({ length: 12 }, (_, i) => i * 5);

function buildDrum(id, values, initialIndex) {
  const el = document.getElementById(id);
  el.innerHTML = values
    .map(v => `<div class="drum-item">${String(v).padStart(2, '0')}</div>`)
    .join('');
  el.scrollTop = initialIndex * ITEM_H;
  return () => values[Math.round(el.scrollTop / ITEM_H)] ?? values[initialIndex];
}

const getHour = buildDrum('hoursDrum', hours, 19);
const getMinute = buildDrum('minutesDrum', minutes, 0);

// --- Подтверждение и отправка ---
const confirmBtn = document.getElementById('confirmBtn');
const statusEl = document.getElementById('status');

confirmBtn.addEventListener('click', async () => {
  const time =
    String(getHour()).padStart(2, '0') + ':' + String(getMinute()).padStart(2, '0');

  const data = {
    date: new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }),
    time,
    place: answers.place,
    activity: answers.activity,
    answer: 'Да'
  };

  confirmBtn.disabled = true;
  statusEl.textContent = 'Отправляю...';

  try {
    const res = await fetch('/api/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('bad status');
    show('s-thanks');
  } catch {
    statusEl.textContent = 'Что-то пошло не так. Попробуй ещё раз.';
    confirmBtn.disabled = false;
  }
});

// --- Партиклы-символы ---
const particlesBox = document.querySelector('.particles');
const symbols = ['♡', '♥', '✿', '❀', '✦', '✧', '⋆', '·'];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduceMotion) {
  const count = window.innerWidth < 600 ? 18 : 32;
  for (let i = 0; i < count; i++) {
    const s = document.createElement('span');
    s.textContent = symbols[i % symbols.length];
    s.style.left = Math.random() * 100 + 'vw';
    s.style.fontSize = 10 + Math.random() * 14 + 'px';
    s.style.opacity = (0.3 + Math.random() * 0.5).toFixed(2);
    s.style.animationDuration = 8 + Math.random() * 10 + 's';
    s.style.animationDelay = -Math.random() * 15 + 's';
    particlesBox.appendChild(s);
  }
}
