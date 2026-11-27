# Sevgi xat 💌

Zarrachalardan yasalgan animatsion "xat" sayti: konvert → aylanma galaktika → ism → atirgul.

Ism: **Shahlo**.

## Tugmalar
- **QR** — saytning QR kodi
- Sichqonchani (telefonda barmoqni) yurgizsangiz atirgul aylanadi
- **ASCII** — zarrachalarni belgilar ko'rinishiga o'tkazadi
- **♥ Ovoz** — fon musiqasi (WebAudio, tashqi fayl yo'q)

## Admin panel
`/admin` — parol bilan kiriladi (parol Vercel'dagi `ADMIN_PASSWORD` muhit o'zgaruvchisida).
U yerdan o'zgartirsa bo'ladi:
- qizning ismi va imzo (kimdan)
- shirin so'zlar ro'yxati
- QR kod havolasi va ustidagi yozuv (+ PNG yuklab olish)
- musiqa: standart / fayl yuklash / havola / musiqasiz

Sozlamalar va musiqa fayllari Vercel Blob'da saqlanadi (`BLOB_READ_WRITE_TOKEN`).
