// api/push-log.js
// Временный: отдаёт устройству его журнал push (см. _pushlog.js).

import { verifyDevice } from './_verify.js';
import { readPushLog } from './_pushlog.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { deviceId, familyId } = req.body || {};
  if (!(await verifyDevice(deviceId, familyId))) {
    return res.status(403).json({ error: 'Unknown device' });
  }
  try {
    res.json({ log: await readPushLog(deviceId) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
