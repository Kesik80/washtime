// api/_pushlog.js
// Временный журнал push для диагностики: что запланировано, что реально
// отправлено и что отменено. Хранится рядом с подпиской:
// pushSubscriptions/{deviceId}/log (в эту ветку сервер уже пишет — правила базы
// её точно разрешают), последние 10 событий. Подчёркивание в имени — Vercel не делает из файла маршрут.

const DB = process.env.FIREBASE_DB_URL;
const KEY = process.env.FIREBASE_API_KEY;
const MAX = 10;

export async function logPush(deviceId, event) {
  if (!DB || !deviceId) return;
  const url = `${DB}/pushSubscriptions/${deviceId}/log.json?auth=${KEY}`;
  try {
    const r = await fetch(url);
    const cur = r.ok ? await r.json() : null;
    const list = Array.isArray(cur) ? cur : [];
    list.unshift({ ts: Date.now(), ...event });
    await fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(list.slice(0, MAX))
    });
  } catch (e) {
    // журнал вспомогательный — его сбой не должен ломать отправку
    console.warn('[pushlog]', e.message);
  }
}

export async function readPushLog(deviceId) {
  const r = await fetch(`${DB}/pushSubscriptions/${deviceId}/log.json?auth=${KEY}`);
  if (!r.ok) return [];
  const d = await r.json();
  return Array.isArray(d) ? d : [];
}
