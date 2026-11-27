import { list, put, del } from '@vercel/blob';
import { timingSafeEqual } from 'node:crypto';

export const DEFAULTS = {
  name: 'Shahlo',
  signature: 'Jasur',
  messages: [
    'Sen guldan ham chiroylisan 🌹',
    "Tabassuming — dunyodagi eng go'zal manzara",
    "Ko'zlaringda butun bir koinot bor ✨",
    'Sen kulganingda hatto yulduzlar ham rashk qiladi',
    "Har bir kuning baxt va quvonchga to'la bo'lsin",
    'Sen borligingdan bu dunyo yanada yorqinroq',
    'Seni uchratganim — hayotimdagi eng katta baxt',
    "Sen — mening eng go'zal gulimsan ❤"
  ],
  qr: { url: '', title: '' },          // url bo'sh bo'lsa — sayt manzili; title bo'sh bo'lsa — "<ism> uchun"
  music: { type: 'builtin', url: '', name: '' }
};

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
  });
}

export function checkPassword(given) {
  const real = process.env.ADMIN_PASSWORD || '';
  if (!real || typeof given !== 'string') return false;
  const a = Buffer.from(given), b = Buffer.from(real);
  return a.length === b.length && timingSafeEqual(a, b);
}

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const isHttp = u => { try { const x = new URL(u); return x.protocol === 'https:' || x.protocol === 'http:'; } catch { return false; } };

export function sanitize(input = {}) {
  const c = {};
  c.name = str(input.name, 30) || DEFAULTS.name;
  c.signature = str(input.signature, 30);
  const msgs = Array.isArray(input.messages) ? input.messages : DEFAULTS.messages;
  c.messages = msgs.map(m => str(m, 160)).filter(Boolean).slice(0, 20);
  const qr = input.qr || {};
  c.qr = { url: isHttp(qr.url) ? str(qr.url, 500) : '', title: str(qr.title, 40) };
  const mu = input.music || {};
  const type = ['builtin', 'file', 'url', 'none'].includes(mu.type) ? mu.type : 'builtin';
  const url = isHttp(mu.url) ? str(mu.url, 1000) : '';
  c.music = (type === 'file' || type === 'url') && url
    ? { type, url, name: str(mu.name, 120) }
    : { type: type === 'none' ? 'none' : 'builtin', url: '', name: '' };
  return c;
}

export async function readConfig() {
  const { blobs } = await list({ prefix: 'config/', limit: 50 });
  if (!blobs.length) return { ...DEFAULTS };
  blobs.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
  const r = await fetch(blobs[0].url, { cache: 'no-store' });
  if (!r.ok) return { ...DEFAULTS };
  return sanitize(await r.json());
}

export async function writeConfig(cfg) {
  const saved = { ...cfg, updatedAt: new Date().toISOString() };
  await put(`config/config-${Date.now()}.json`, JSON.stringify(saved), {
    access: 'public', contentType: 'application/json', addRandomSuffix: true, cacheControlMaxAge: 60
  });
  // eski sozlamalar va endi ishlatilmayotgan musiqa fayllarini tozalash
  const { blobs } = await list({ prefix: 'config/', limit: 100 });
  blobs.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
  const oldCfg = blobs.slice(5).map(b => b.url);
  const { blobs: music } = await list({ prefix: 'music/', limit: 100 });
  const keep = saved.music.type === 'file' ? saved.music.url : '';
  const oldMusic = music.filter(b => b.url !== keep && Date.now() - new Date(b.uploadedAt) > 10 * 60 * 1000).map(b => b.url);
  const toDelete = [...oldCfg, ...oldMusic];
  if (toDelete.length) await del(toDelete).catch(() => {});
  return saved;
}
