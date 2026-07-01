import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(value: number, options: Intl.NumberFormatOptions = {}) {
  return new Intl.NumberFormat("en", {
    maximumFractionDigits: 2,
    ...options,
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatCurrency(value: number, maximumFractionDigits = 4) {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits,
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatPercent(value: number) {
  return `${formatNumber(value * 100, { maximumFractionDigits: 1 })}%`;
}

export function ms(seconds: number) {
  return `${formatNumber(seconds * 1000, { maximumFractionDigits: 0 })} ms`;
}

export function relativeTime(dateValue?: string) {
  if (!dateValue) return "No local runs yet";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return dateValue;
  const delta = Date.now() - date.getTime();
  const minutes = Math.round(delta / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}
