import { json, checkPassword } from './_lib.js';

// POST /api/login — parolni tekshirish
export async function POST(request) {
  let body = {};
  try { body = await request.json(); } catch {}
  await new Promise(r => setTimeout(r, 400)); // taxmin qilishni sekinlashtirish
  return checkPassword(body.password) ? json({ ok: true }) : json({ error: "Parol noto'g'ri" }, 401);
}
