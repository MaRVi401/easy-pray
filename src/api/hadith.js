// src/api/hadith.js
// Sumber: hadis-api-id (9 kitab, teks Arab + terjemahan Indonesia)
const BASE_URL = "https://hadis-api-id.vercel.app/hadith";

// Nama kitab dari API lama yang berbeda di API ini, agar tautan lama tetap jalan
const SLUG_LAMA = { "abu-daud": "abu-dawud" };

// Data diubah ke bentuk yang dipakai halaman: { id, name, available }
export const getHadithBooks = async () => {
  try {
    const response = await fetch(BASE_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const books = await response.json();
    return books.map((b) => ({ id: b.slug, name: b.name, available: b.total }));
  } catch (error) {
    console.error("Gagal ambil buku:", error);
    return [];
  }
};

// Satu halaman hadits: { id, name, available, hadiths: [{ number, arab, id }] }
export const getHadithList = async (id, page = 1, limit = 20) => {
  try {
    const slug = SLUG_LAMA[id.toLowerCase()] ?? id.toLowerCase();
    const response = await fetch(`${BASE_URL}/${slug}?page=${page}&limit=${limit}`);

    if (!response.ok) throw new Error("Hadits tidak ditemukan");

    const result = await response.json();
    return { id: result.slug, name: result.name, available: result.total, hadiths: result.items };
  } catch (error) {
    console.error("Fetch Error:", error);
    return null;
  }
};
