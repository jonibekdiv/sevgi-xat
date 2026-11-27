import { json, checkPassword, sanitize, readConfig, writeConfig, DEFAULTS } from './_lib.js';

// GET /api/config — sayt uchun ochiq sozlamalar
export async function GET() {
  try {
    return json(await readConfig());
  } catch (e) {
    console.error('config read failed', e);
    return json({ ...DEFAULTS, fallback: true });
  }
}

// POST /api/config — faqat admin (x-admin-password sarlavhasi bilan)
export async function POST(request) {
  if (!checkPassword(request.headers.get('x-admin-password'))) return json({ error: "Parol noto'g'ri" }, 401);
  let body;
  try { body = await request.json(); } catch { return json({ error: "Noto'g'ri so'rov" }, 400); }
  try {
    const saved = await writeConfig(sanitize(body));
    return json({ ok: true, config: saved });
  } catch (e) {
    console.error('config write failed', e);
    return json({ error: "Saqlab bo'lmadi, qayta urinib ko'ring" }, 500);
  }
}
