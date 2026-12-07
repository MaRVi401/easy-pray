// src/api/sholat.js
import { namaDariZonaWaktu, zonaWaktuDariDaerah } from "../utils/waktuSholat";

// API Aladhan bagus untuk konversi Latitude/Longitude ke Jadwal
export const getSholatByCoords = async (lat, lng) => {
  try {
    const date = new Date().getTime() / 1000;
    const response = await fetch(`https://api.aladhan.com/v1/timings/${date}?latitude=${lat}&longitude=${lng}&method=11`); // Method 11 = Kemenag RI
    const result = await response.json();
    return {
      timings: result.data.timings,
      location: result.data.meta.timezone,
      date: result.data.date.readable
    };
  } catch (error) {
    console.error("Error fetching sholat by coords:", error);
    return null;
  }
};

// API MyQuran bagus untuk pencarian kota di Indonesia
export const searchCity = async (query) => {
  try {
    const response = await fetch(`https://api.myquran.com/v2/sholat/kota/cari/${query}`);
    const result = await response.json();
    return result.data; // Mengembalikan daftar kota
  } catch {
    return [];
  }
};

export const getSholatByCityId = async (id) => {
  try {
    const date = new Date();
    const y = date.getFullYear();
    const m = date.getMonth() + 1;
    const d = date.getDate();
    const response = await fetch(`https://api.myquran.com/v2/sholat/jadwal/${id}/${y}/${m}/${d}`);
    const result = await response.json();
    return result.data;
  } catch {
    return null;
  }
};

/**
 * Jadwal hari ini untuk sebuah lokasi, dalam bentuk yang sama untuk kedua API:
 * { jadwal, lokasi, timeZone }
 * lokasi: { type: "coords", lat, lng } dari GPS, atau { type: "city", id } dari pencarian kota
 */
export const getJadwalByLokasi = async (lokasi) => {
  if (lokasi?.type === "coords") {
    const data = await getSholatByCoords(lokasi.lat, lokasi.lng);
    return data && { jadwal: data.timings, lokasi: namaDariZonaWaktu(data.location), timeZone: data.location };
  }
  if (lokasi?.type === "city") {
    const data = await getSholatByCityId(lokasi.id);
    return data && { jadwal: data.jadwal, lokasi: data.lokasi, timeZone: zonaWaktuDariDaerah(data.daerah) };
  }
  return null;
};