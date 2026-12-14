"use client";
import { useEffect, useState } from "react";

/** Mengembalikan Date.now() yang diperbarui tiap `ms` milidetik (untuk status online/offline). */
export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}
