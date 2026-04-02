export function normalizeString(input: string | null | undefined): string {
  if (!input) return "";
  return input.trim().toLowerCase();
}

const TESLA_KEYWORDS = [
  "tesla",
  "supercharger",
  "supercharg",
  "tesla motors",
  "tesla inc",
  "tesla, inc",
];

export function looksLikeTesla(fields: (string | null | undefined)[]): boolean {
  for (const field of fields) {
    if (!field) continue;
    const lower = normalizeString(field);
    for (const keyword of TESLA_KEYWORDS) {
      if (lower.includes(keyword)) return true;
    }
  }
  return false;
}

export function mapChargerType(
  connectionTypes: string[],
  powerKw: number | null,
  isTesla: boolean
): "supercharger" | "destination" | "unknown" {
  if (!isTesla) return "unknown";

  if (powerKw !== null && powerKw >= 50) return "supercharger";

  for (const ct of connectionTypes) {
    const lower = normalizeString(ct);
    if (lower.includes("supercharger") || lower.includes("ccs") || lower.includes("combo")) {
      return "supercharger";
    }
    if (lower.includes("tesla destination") || lower.includes("nacs") || lower.includes("type 2")) {
      if (powerKw !== null && powerKw < 50) return "destination";
    }
  }

  if (powerKw !== null && powerKw <= 22) return "destination";

  return "unknown";
}
