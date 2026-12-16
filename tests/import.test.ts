import JSZip from "jszip";
import { describe, expect, it } from "vitest";

import {
  convertFile,
  docxToHtml,
  extensionOf,
  ImportError,
  markdownToHtml,
  textToHtml,
  titleFromFilename,
} from "@/lib/import";

const buffer = (text: string) => Buffer.from(text, "utf8");

/** Builds a minimal valid .docx in memory (a zip with three XML parts). */
async function makeDocx(paragraphXml: string): Promise<Buffer> {
  const xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const zip = new JSZip();
  zip.file(
    "[Content_Types].xml",
    `${xml}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
      "</Types>",
  );
  zip.file(
    "_rels/.rels",
    `${xml}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
      "</Relationships>",
  );
  zip.file(
    "word/document.xml",
    `${xml}<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${paragraphXml}</w:body></w:document>`,
  );
  return zip.generateAsync({ type: "nodebuffer" });
}

describe(".txt", () => {
  it("turns each line into a paragraph", () => {
    expect(textToHtml("First line\nSecond line")).toBe("<p>First line</p><p>Second line</p>");
  });

  it("handles Windows line endings and skips blank lines", () => {
    expect(textToHtml("One\r\n\r\nTwo\r\n")).toBe("<p>One</p><p>Two</p>");
  });

  it("escapes HTML so text is never treated as markup", () => {
    expect(textToHtml("<script>alert(1)</script> & more")).toBe(
      "<p>&lt;script&gt;alert(1)&lt;/script&gt; &amp; more</p>",
    );
  });
});

describe(".md", () => {
  it("converts headings and lists", () => {
    const html = markdownToHtml("# Plan\n\n- one\n- two\n\nSome **bold** text.");
    expect(html).toMatch(/<h1[^>]*>Plan<\/h1>/);
    expect(html).toContain("<li>one</li>");
    expect(html).toContain("<li>two</li>");
    expect(html).toContain("<strong>bold</strong>");
  });

  it("shows raw HTML as text instead of passing it through", () => {
    const html = markdownToHtml("<script>alert(1)</script>\n\nHello <img src=x onerror=alert(1)>");
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img");
    expect(html).toContain("&lt;script&gt;");
  });
});

describe(".docx", () => {
  it("converts paragraphs and bold text", async () => {
    const docx = await makeDocx(
      '<w:p><w:r><w:t>Hello world</w:t></w:r></w:p>' +
        '<w:p><w:r><w:rPr><w:b/></w:rPr><w:t>Important</w:t></w:r></w:p>',
    );
    const html = await docxToHtml(docx);
    expect(html).toContain("<p>Hello world</p>");
    expect(html).toContain("<strong>Important</strong>");
  });

  it("rejects a file that isn't a real .docx", async () => {
    await expect(docxToHtml(buffer("this is not a zip file"))).rejects.toBeInstanceOf(ImportError);
  });
});

describe("convertFile", () => {
  it("uses the file name (without extension) as the title", async () => {
    const result = await convertFile("Meeting notes.txt", buffer("Agenda"));
    expect(result).toEqual({ title: "Meeting notes", html: "<p>Agenda</p>" });
  });

  it("picks the converter from the extension, case-insensitively", async () => {
    const result = await convertFile("README.MD", buffer("# Hi"));
    expect(result.html).toMatch(/<h1[^>]*>Hi<\/h1>/);
  });

  it("converts .docx files end to end", async () => {
    const docx = await makeDocx("<w:p><w:r><w:t>From Word</w:t></w:r></w:p>");
    expect(await convertFile("report.docx", docx)).toEqual({ title: "report", html: "<p>From Word</p>" });
  });

  it("throws for unsupported file types", async () => {
    await expect(convertFile("photo.png", buffer("x"))).rejects.toThrow(/Unsupported file type/);
    await expect(convertFile("noextension", buffer("x"))).rejects.toBeInstanceOf(ImportError);
  });

  it("rejects empty files", async () => {
    await expect(convertFile("empty.txt", Buffer.alloc(0))).rejects.toThrow("This file is empty.");
  });

  it("rejects files with no text in them", async () => {
    await expect(convertFile("blank.txt", buffer("\n \n\t\n"))).rejects.toThrow(/no text/);
  });

  it("rejects files over 2 MB", async () => {
    const big = Buffer.alloc(2 * 1024 * 1024 + 1, "a");
    await expect(convertFile("big.txt", big)).rejects.toThrow(/too large/);
  });

  it("rejects text whose converted content would exceed the 500 KB document limit", async () => {
    const long = Buffer.alloc(600 * 1024, "a"); // under 2 MB, over 500 KB
    await expect(convertFile("long.txt", long)).rejects.toThrow(/500 KB/);
  });
});

describe("file name helpers", () => {
  it("extensionOf", () => {
    expect(extensionOf("a.b.MD")).toBe(".md");
    expect(extensionOf("noext")).toBe("");
  });

  it("titleFromFilename", () => {
    expect(titleFromFilename("Q1 plan.final.md")).toBe("Q1 plan.final");
    expect(titleFromFilename("C:\\docs\\notes.txt")).toBe("notes");
    expect(titleFromFilename(".txt")).toBe(".txt"); // dotfile: keep the name
    expect(titleFromFilename("   .md")).not.toBe("");
    expect(titleFromFilename("x".repeat(300) + ".txt")).toHaveLength(200);
  });
});
