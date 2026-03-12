import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatEngineering(value: number): string {
  if (value === 0) return "0";
  const abs = Math.abs(value);
  if (abs >= 1e9) return (value / 1e9).toPrecision(4).replace(/\.0+$/, "") + "G";
  if (abs >= 1e6) return (value / 1e6).toPrecision(4).replace(/\.0+$/, "") + "M";
  if (abs >= 1e3) return (value / 1e3).toPrecision(4).replace(/\.0+$/, "") + "k";
  if (abs < 1e-9) return (value * 1e12).toPrecision(4).replace(/\.0+$/, "") + "p";
  if (abs < 1e-6) return (value * 1e9).toPrecision(4).replace(/\.0+$/, "") + "n";
  if (abs < 1e-3) return (value * 1e6).toPrecision(4).replace(/\.0+$/, "") + "µ";
  if (abs < 1) return (value * 1e3).toPrecision(4).replace(/\.0+$/, "") + "m";
  return value.toPrecision(4).replace(/\.0+$/, "");
}
