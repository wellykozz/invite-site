const form = document.getElementById('invite');
const sendBtn = document.getElementById('send');
const statusEl = document.getElementById('status');
const placeCustom = document.getElementById('placeCustom');
const activityCustom = document.getElementById('activityCustom');
let answer = null;

// Дата всегда сегодняшняя, по местному времени того, кто открыл страницу
const today = new Date();
document.getElementById('today').textContent =
  'Сегодня, ' + today.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });

// Текст от тебя: поменяй на свой
document.getElementById('fromMe').textContent =
  'От меня: давай встретимся, будет здорово ✨';

// Поля «свой вариант» показываются только при выборе
form.querySelectorAll('input[name="place"]').forEach(r =>
  r.addEventListener('change', () => { placeCustom.style.display = r.value === 'custom' && r.checked ? 'block' : 'none'; }));
form.querySelectorAll('input[name="activity"]').forEach(r =>
  r.addEventListener('change', () => { activityCustom.style.display = r.value === 'custom' && r.checked ? 'block' : 'none'; }));
placeCustom.style.display = 'none';
activityCustom.style.display = 'none';

// Выбор ответа
form.querySelectorAll('.answer').forEach(btn => {
  btn.addEventListener('click', () => {
    if (btn.dataset.answer === 'Нет') return; // «Нет» убегает, см. ниже
    answer = btn.dataset.answer;
    form.querySelectorAll('.answer').forEach(b => b.classList.toggle('selected', b === btn));
    sendBtn.disabled = false;
  });
});

// Кнопка «Нет» убегает от курсора
const no = form.querySelector('.runaway');
no.addEventListener('mouseenter', moveNo);
no.addEventListener('touchstart', e => { e.preventDefault(); moveNo(); }, { passive: false });
function moveNo() {
  const x = (Math.random() - 0.5) * 160;
  const y = (Math.random() - 0.5) * 60;
  no.style.transform = `translate(${x}px, ${y}px)`;
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (!answer) return;

  const placeRadio = form.querySelector('input[name="place"]:checked');
  const activityRadio = form.querySelector('input[name="activity"]:checked');

  const data = {
    date: today.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }),
    time: document.getElementById('time').value,
    place: placeRadio.value === 'custom' ? placeCustom.value.trim() : placeRadio.value,
    activity: activityRadio.value === 'custom' ? activityCustom.value.trim() : activityRadio.value,
    answer,
    website: '' // honeypot: боты его заполнят, люди нет
  };

  if (!data.place || !data.activity) {
    statusEl.textContent = 'Заполни свои варианты.';
    return;
  }

  sendBtn.disabled = true;
  statusEl.textContent = 'Отправляю...';

  try {
    const res = await fetch('/api/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('bad status');
    form.innerHTML = '<h1>Спасибо! 💌</h1><p>Ответ отправлен.</p>';
  } catch {
    statusEl.textContent = 'Что-то пошло не так. Попробуй ещё раз.';
    sendBtn.disabled = false;
  }
});