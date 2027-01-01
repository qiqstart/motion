import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { blocksToMarkdown, markdownFileName } from "./markdown.ts";
import { parseShareToken } from "./pages.ts";

describe("blocksToMarkdown", () => {
  it("writes a title and the common blocks", () => {
    const markdown = blocksToMarkdown("Field notes", [
      { type: "heading", props: { level: 2 }, content: "Observe" },
      { type: "paragraph", content: [{ type: "text", text: "Cold morning" }] },
      { type: "bulletListItem", content: "Water" },
      { type: "checkListItem", props: { checked: true }, content: "Pack" },
      { type: "quote", content: "Keep it short" },
      { type: "codeBlock", props: { language: "text" }, content: "type /" },
      { type: "subpage", props: { title: "Gear" }, content: "none" },
    ]);
    assert.match(markdown, /^# Field notes\n/);
    assert.match(markdown, /## Observe/);
    assert.match(markdown, /Cold morning/);
    assert.match(markdown, /- Water/);
    assert.match(markdown, /- \[x\] Pack/);
    assert.match(markdown, /> Keep it short/);
    assert.match(markdown, /```text\ntype \//);
    assert.match(markdown, /- Gear/);
  });

  it("names a file from the title", () => {
    assert.equal(markdownFileName("Field notes!"), "Field-notes.md");
    assert.equal(markdownFileName("   "), "page.md");
  });
});

describe("parseShareToken", () => {
  it("accepts a long url-safe token and rejects junk", () => {
    assert.equal(parseShareToken("abcDEF123_-xyzXYZ"), "abcDEF123_-xyzXYZ");
    assert.equal(parseShareToken("short"), null);
    assert.equal(parseShareToken("has space in the token"), null);
    assert.equal(parseShareToken(null), null);
  });
});
