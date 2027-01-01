/** Turn stored blocks into Markdown. Lossy on purpose: enough to take a page elsewhere. */

type Block = Record<string, unknown>;

function asBlock(value: unknown): Block | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Block;
}

function inline(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value.map(inline).join("");
  if (!value || typeof value !== "object") return "";
  const record = value as Block;
  if (typeof record.text === "string") return record.text;
  if ("content" in record) return inline(record.content);
  return "";
}

function propsOf(block: Block): Block {
  return asBlock(block.props) ?? {};
}

function childrenOf(block: Block): unknown[] {
  return Array.isArray(block.children) ? block.children : [];
}

function lineFor(block: Block): string | null {
  const props = propsOf(block);
  const text = inline(block.content).replace(/\s+/g, " ").trim();
  if (block.type === "heading") {
    const level = typeof props.level === "number" ? Math.min(3, Math.max(1, props.level)) : 2;
    return `${"#".repeat(level)} ${text}`.trim();
  }
  if (block.type === "bulletListItem" || block.type === "toggleListItem") return `- ${text}`.trim();
  if (block.type === "numberedListItem") return `1. ${text}`.trim();
  if (block.type === "checkListItem") return `- [${props.checked === true ? "x" : " "}] ${text}`.trim();
  if (block.type === "quote") return text ? `> ${text}` : null;
  if (block.type === "codeBlock") {
    const language = typeof props.language === "string" ? props.language : "";
    return `\`\`\`${language}\n${inline(block.content).replace(/\s+$/, "")}\n\`\`\``;
  }
  if (block.type === "divider") return "---";
  if (block.type === "subpage") {
    const title = typeof props.title === "string" && props.title.trim() ? props.title.trim() : text || "Subpage";
    return `- ${title}`;
  }
  if (!text) return null;
  return text;
}

function renderBlocks(blocks: unknown[], indent: string): string[] {
  const lines: string[] = [];
  for (const item of blocks) {
    const block = asBlock(item);
    if (!block) continue;
    const line = lineFor(block);
    if (line) {
      lines.push(
        line
          .split("\n")
          .map((part) => (indent ? `${indent}${part}` : part))
          .join("\n"),
      );
    }
    const nested = childrenOf(block);
    if (nested.length) lines.push(...renderBlocks(nested, `${indent}  `));
  }
  return lines;
}

export function blocksToMarkdown(title: string, blocks: unknown[]): string {
  const body = renderBlocks(blocks, "").join("\n\n").trim();
  const heading = title.trim() || "Untitled";
  return body ? `# ${heading}\n\n${body}\n` : `# ${heading}\n`;
}

export function markdownFileName(title: string): string {
  const cleaned = title
    .replace(/[^\w\s-]+/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 80);
  return `${cleaned || "page"}.md`;
}
