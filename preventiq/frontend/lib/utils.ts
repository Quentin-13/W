import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getRiskColor(level: string | null | undefined): string {
  switch (level) {
    case "high":
      return "text-red-600 bg-red-50";
    case "moderate":
      return "text-amber-600 bg-amber-50";
    case "low":
      return "text-green-600 bg-green-50";
    default:
      return "text-gray-600 bg-gray-50";
  }
}

export function getRiskBadgeVariant(level: string | null | undefined): "destructive" | "warning" | "success" | "secondary" {
  switch (level) {
    case "high":
      return "destructive";
    case "moderate":
      return "warning";
    case "low":
      return "success";
    default:
      return "secondary";
  }
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function getTrendIcon(trend: string | null | undefined): string {
  switch (trend) {
    case "increasing":
      return "↗";
    case "decreasing":
      return "↘";
    case "stable":
      return "→";
    default:
      return "—";
  }
}
