import { handleUpload } from '@vercel/blob/client';
import { json, checkPassword } from './_lib.js';

// POST /api/upload — musiqa faylini to'g'ridan-to'g'ri Blob'ga yuklash uchun token beradi
export async function POST(request) {
  let body;
  try { body = await request.json(); } catch { return json({ error: "Noto'g'ri so'rov" }, 400); }
  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        if (!checkPassword(clientPayload)) throw new Error("Parol noto'g'ri");
        if (!pathname.startsWith('music/')) throw new Error("Noto'g'ri fayl yo'li");
        return {
          allowedContentTypes: ['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/x-m4a', 'audio/aac', 'audio/ogg', 'audio/wav', 'audio/x-wav', 'audio/webm', 'audio/flac'],
          maximumSizeInBytes: 25 * 1024 * 1024,
          addRandomSuffix: true
        };
      },
      onUploadCompleted: async () => {}
    });
    return json(result);
  } catch (e) {
    return json({ error: e.message || 'Yuklashda xato' }, 400);
  }
}
