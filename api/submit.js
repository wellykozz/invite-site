// Простая защита от частых запросов с одного IP (работает в пределах одного экземпляра функции)
const hits = new Map();
const LIMIT = 5;
const WINDOW_MS = 60 * 1000;

function escapeHtml(s = '') {
  return String(s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function clip(s, max = 200) {
  return String(s ?? '').trim().slice(0, max);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0] || 'unknown';
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < WINDOW_MS);
  if (recent.length >= LIMIT) return res.status(429).json({ ok: false });
  hits.set(ip, [...recent, now]);

  const body = req.body || {};
  if (body.website) return res.status(200).json({ ok: true }); // honeypot

  const data = {
    date: clip(body.date, 40),
    time: clip(body.time, 5),
    place: clip(body.place, 100),
    activity: clip(body.activity, 100),
    answer: clip(body.answer, 20)
  };

  if (!data.date || !data.time || !data.place || !data.activity || !data.answer) {
    return res.status(400).json({ ok: false });
  }

  const serverTime = new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Minsk' });

  const text =
    `<b>Ответ на приглашение</b>\n` +
    `📅 ${escapeHtml(data.date)}\n` +
    `🕒 ${escapeHtml(data.time)}\n` +
    `📍 ${escapeHtml(data.place)}\n` +
    `🎯 ${escapeHtml(data.activity)}\n` +
    `💬 Ответ: <b>${escapeHtml(data.answer)}</b>\n` +
    `<i>Получено: ${escapeHtml(serverTime)}</i>`;

  const tg = await fetch(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: process.env.CHAT_ID,
      text,
      parse_mode: 'HTML'
    })
  });

  if (!tg.ok) return res.status(502).json({ ok: false });
  return res.status(200).json({ ok: true });
}