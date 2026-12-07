// src/utils/waktuSholat.js
// Logika hitung mundur: sholat berikutnya, sholat yang sedang berlangsung,
// dan zona waktu lokasi (WIB / WITA / WIT).

// MyQuran memakai key huruf kecil, Aladhan memakai nama bahasa Inggris
const SHOLAT_WAJIB = [
  { name: "Subuh", keys: ["subuh", "Fajr"] },
  { name: "Dzuhur", keys: ["dzuhur", "Dhuhr"] },
  { name: "Ashar", keys: ["ashar", "Asr"] },
  { name: "Maghrib", keys: ["maghrib", "Maghrib"] },
  { name: "Isya", keys: ["isya", "Isha"] },
];

const DETIK_SEHARI = 24 * 60 * 60;

const ambilJam = (jadwal, keys) => keys.map((key) => jadwal?.[key]).find(Boolean);

// "04:08" atau "04:08 (WIB)" -> detik sejak tengah malam
export const jamKeDetik = (jam) => {
  const cocok = /(\d{1,2}):(\d{2})/.exec(jam ?? "");
  return cocok ? Number(cocok[1]) * 3600 + Number(cocok[2]) * 60 : null;
};

// Detik sejak tengah malam menurut jam di lokasi jadwal, bukan jam perangkat.
// Penting saat pengguna di Jawa (WIB) melihat jadwal kota di Papua (WIT).
export const detikSekarang = (now, timeZone) => {
  let parts;
  try {
    parts = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hourCycle: "h23",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).formatToParts(now);
  } catch {
    // Zona waktu tidak dikenal: pakai jam perangkat
    return now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  }
  const ambil = (type) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return (ambil("hour") % 24) * 3600 + ambil("minute") * 60 + ambil("second");
};

/**
 * Status waktu sholat pada saat `now`.
 * - berikut: sholat wajib berikutnya + sisa detik menuju waktunya
 * - berlangsung: nama sholat yang waktunya sedang berjalan, atau null
 *   (misalnya antara terbit matahari dan Dzuhur)
 */
export const statusSholat = (jadwal, timeZone, now) => {
  const daftar = SHOLAT_WAJIB.map(({ name, keys }) => {
    const time = ambilJam(jadwal, keys);
    return { name, time, detik: jamKeDetik(time) };
  }).filter((s) => s.detik !== null);

  if (daftar.length === 0) return null;

  const sekarang = detikSekarang(now, timeZone);

  // Setelah Isya, sholat berikutnya adalah Subuh besok. Jadwal besok belum diambil,
  // jadi dipakai jam Subuh hari ini (selisihnya hanya sekitar 1 menit).
  let berikut = daftar.find((s) => s.detik > sekarang);
  const besok = !berikut;
  if (besok) berikut = { ...daftar[0], detik: daftar[0].detik + DETIK_SEHARI };

  // Sebelum Subuh, waktu Isya semalam masih berlaku
  let berlangsung = daftar.filter((s) => s.detik <= sekarang).at(-1) ?? daftar.at(-1);
  // Waktu Subuh berakhir saat matahari terbit
  const terbit = jamKeDetik(ambilJam(jadwal, ["terbit", "Sunrise"]));
  if (berlangsung.name === "Subuh" && terbit !== null && sekarang >= terbit) berlangsung = null;

  return {
    berikut: { name: berikut.name, time: berikut.time, sisaDetik: berikut.detik - sekarang, besok },
    berlangsung: berlangsung?.name ?? null,
  };
};

// 5025 -> "01:23:45"
export const formatHitungMundur = (detik) => {
  const d = Math.max(0, detik);
  const dua = (n) => String(n).padStart(2, "0");
  return `${dua(Math.floor(d / 3600))}:${dua(Math.floor((d % 3600) / 60))}:${dua(d % 60)}`;
};

// API MyQuran hanya memberi nama provinsi ("PAPUA", "SULAWESI SELATAN", ...)
export const zonaWaktuDariDaerah = (daerah = "") => {
  const d = daerah.toUpperCase();
  if (/PAPUA|MALUKU/.test(d)) return "Asia/Jayapura";
  if (/SULAWESI|GORONTALO|BALI|NUSA TENGGARA|KALIMANTAN (SELATAN|TIMUR|UTARA)/.test(d)) return "Asia/Makassar";
  return "Asia/Jakarta";
};

const LABEL_ZONA = {
  "Asia/Jakarta": "WIB",
  "Asia/Pontianak": "WIB",
  "Asia/Makassar": "WITA",
  "Asia/Jayapura": "WIT",
};

export const labelZonaWaktu = (timeZone) => LABEL_ZONA[timeZone] ?? "";

// "Asia/Kuala_Lumpur" -> "Kuala Lumpur"
export const namaDariZonaWaktu = (timeZone = "") =>
  timeZone.includes("/") ? timeZone.split("/").at(-1).replaceAll("_", " ") : timeZone;

// Lokasi terakhir yang dipakai di halaman Jadwal Sholat, agar Home bisa ikut menampilkan countdown
const KUNCI_LOKASI = "easy-pray-lokasi";

export const simpanLokasi = (lokasi) => {
  try {
    localStorage.setItem(KUNCI_LOKASI, JSON.stringify(lokasi));
  } catch {
    // localStorage penuh atau diblokir browser: abaikan
  }
};

export const bacaLokasi = () => {
  try {
    return JSON.parse(localStorage.getItem(KUNCI_LOKASI));
  } catch {
    return null;
  }
};
