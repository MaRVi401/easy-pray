// src/hooks/useHitungMundurSholat.js
import { useEffect, useState } from "react";
import { statusSholat } from "../utils/waktuSholat";

// Status sholat (berikutnya & yang sedang berlangsung), diperbarui setiap detik
export function useHitungMundurSholat(jadwal, timeZone) {
  const [now, setNow] = useState(() => new Date());
  const adaJadwal = Boolean(jadwal);

  useEffect(() => {
    if (!adaJadwal) return;
    let id;
    const tick = () => {
      setNow(new Date());
      // Jadwalkan tepat di pergantian detik agar angka tidak melompat
      id = setTimeout(tick, 1000 - (Date.now() % 1000));
    };
    id = setTimeout(tick, 0); // segera perbarui begitu jadwal tersedia
    return () => clearTimeout(id);
  }, [adaJadwal]);

  return jadwal ? statusSholat(jadwal, timeZone, now) : null;
}
