/**
 * Cleans common literal Markdown markers from plain-text product fields and splits
 * text into safe paragraph -> line arrays for React text-node rendering (no HTML parsing).
 */
export function formatPlainProductText(raw: string): string[][] {
  const normalized = raw.replace(/\r\n?/g, "\n").trim();
  if (!normalized) {
    return [];
  }

  return normalized
    .split(/\n\s*\n+/)
    .map((paragraph) =>
      paragraph
        .split("\n")
        .map((line) =>
          line
            .replace(/^\s{0,3}#{1,6}\s+/, "")
            .replace(/^\s{0,3}>\s?/, "")
            .replace(/^\s*[-*+]\s+/, "• ")
            .replace(/\[([^\]\n]+)\]\((https?:\/\/[^)\s]+)\)/g, "$1 ($2)")
            .replace(/\*\*(.+?)\*\*/g, "$1")
            .replace(/__(.+?)__/g, "$1")
            .replace(
              /(^|[\s(])\*([^*\n]+?)\*(?=$|[\s.,!?:;)])/g,
              "$1$2",
            )
            .replace(/`([^`\n]+?)`/g, "$1")
            .trim(),
        )
        .filter((line) => line.length > 0),
    )
    .filter((lines) => lines.length > 0);
}
