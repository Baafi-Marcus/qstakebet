import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function normalizeMarketName(name: string): string {
  if (!name) return "";

  // Handle snake_case and camelCase
  const normalized = name
    .replace(/([A-Z])/g, ' $1') // Split camelCase
    .replace(/_/g, ' ')         // Replace underscores with spaces
    .trim();

  // Convert to Title Case
  return normalized
    .split(/\s+/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

export function getStageBadgeStyles(stage: string): string {
  const s = stage?.toLowerCase() || "";
  if (s.includes("prelim") || s.includes("qualifier")) {
    return "bg-blue-500/10 text-blue-400 border border-blue-500/20";
  }
  if (s.includes("one-eighth") || s.includes("1/8") || s.includes("eighth")) {
    return "bg-teal-500/10 text-teal-400 border border-teal-500/20";
  }
  if (s.includes("quarter")) {
    return "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 shadow-[0_0_10px_rgba(234,179,8,0.05)]";
  }
  if (s.includes("semi")) {
    return "bg-orange-500/10 text-orange-400 border border-orange-500/20 shadow-[0_0_10px_rgba(249,115,22,0.05)]";
  }
  if (s.includes("final") || s.includes("grand")) {
    return "bg-purple-500/10 text-purple-400 border border-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.1)] animate-pulse";
  }
  if (s.includes("regional") || s.includes("zone")) {
    return "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20";
  }
  return "bg-slate-500/10 text-slate-400 border border-slate-500/20";
}

/**
 * Maps a selection label to a friendly display string in betslip/tickets:
 * 1 -> Home team name (or "Home")
 * 2 -> Away team name (or "Away")
 * X -> "Draw (X)"
 */
export function getSelectionDisplay(
  label: string,
  marketName: string,
  matchLabel?: string
): { label: string; subLabel?: string } {
  const normMarket = (marketName || "").toLowerCase().trim();
  const isMatchWinner =
    normMarket === "match winner" ||
    normMarket === "1x2" ||
    normMarket === "full time result" ||
    normMarket === "win";

  const rawLabel = (label || "").trim();

  if (isMatchWinner) {
    const teams = matchLabel ? matchLabel.split(/\s+vs\.?\s+|\s+-\s+/i) : [];
    const homeTeam = teams[0]?.trim();
    const awayTeam = teams[1]?.trim();

    if (rawLabel === "1") {
      return {
        label: homeTeam ? `${homeTeam} (1)` : "Home (1)",
        subLabel: "Home"
      };
    }
    if (rawLabel === "2") {
      return {
        label: awayTeam ? `${awayTeam} (2)` : "Away (2)",
        subLabel: "Away"
      };
    }
    if (rawLabel.toUpperCase() === "X") {
      return {
        label: "Draw (X)",
        subLabel: "Draw"
      };
    }
  }

  return { label: rawLabel };
}

