import JSZip from "jszip";

export interface ParsedChapter {
  id: string;
  title: string;
  text: string;
}

export interface ParsedManuscript {
  title: string;
  author: string;
  chapters: ParsedChapter[];
}

function stripHtmlToParagraphs(html: string): { heading: string | null; text: string } {
  if (typeof DOMParser !== "undefined") {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const headingEl = doc.querySelector("h1, h2, h3, title");
    const heading = headingEl?.textContent?.trim() || null;
    doc.querySelectorAll("script, style").forEach((node) => node.remove());
    const blocks = Array.from(doc.querySelectorAll("p, h1, h2, h3, h4, li, blockquote"));
    if (blocks.length > 0) {
      const lines = blocks
        .map((el) => el.textContent?.replace(/\s+/g, " ").trim() ?? "")
        .filter((line) => line.length > 0);
      return { heading, text: lines.join("\n\n") };
    }
    const bodyText = doc.body?.textContent?.replace(/\s+/g, " ").trim() ?? "";
    return { heading, text: bodyText };
  }

  const withoutScripts = html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ");
  const titleMatch = withoutScripts.match(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/i);
  const heading = titleMatch ? titleMatch[1].replace(/<[^>]+>/g, "").trim() : null;
  const text = withoutScripts
    .replace(/<\/(p|div|h[1-6]|li|blockquote)>/gi, "\n\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return { heading, text };
}

function resolveRelativePath(baseDir: string, rel: string): string {
  const combined = baseDir ? `${baseDir}/${rel}` : rel;
  const parts: string[] = [];
  for (const part of combined.split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") {
      parts.pop();
    } else {
      parts.push(part);
    }
  }
  return parts.join("/");
}

/**
 * Parse an EPUB archive entirely in browser memory using JSZip.
 * Reads META-INF/container.xml -> OPF manifest + spine -> ordered XHTML chapters.
 */
export async function parseEpubBuffer(
  buffer: ArrayBuffer | Uint8Array,
  fallbackTitle = "Untitled EPUB",
): Promise<ParsedManuscript> {
  const zip = await JSZip.loadAsync(buffer);
  const containerXml = await zip.file("META-INF/container.xml")?.async("string");
  if (!containerXml) {
    throw new Error("Invalid EPUB: missing META-INF/container.xml");
  }

  const rootPathMatch = containerXml.match(/full-path\s*=\s*["']([^"']+)["']/i);
  if (!rootPathMatch) {
    throw new Error("Invalid EPUB: missing rootfile full-path in container.xml");
  }

  const opfPath = rootPathMatch[1];
  const opfDir = opfPath.includes("/") ? opfPath.slice(0, opfPath.lastIndexOf("/")) : "";
  const opfXml = await zip.file(opfPath)?.async("string");
  if (!opfXml) {
    throw new Error(`Invalid EPUB: OPF file not found at ${opfPath}`);
  }

  const titleMatch = opfXml.match(/<dc:title[^>]*>([\s\S]*?)<\/dc:title>/i);
  const authorMatch = opfXml.match(/<dc:creator[^>]*>([\s\S]*?)<\/dc:creator>/i);
  const title = titleMatch ? titleMatch[1].replace(/<[^>]+>/g, "").trim() : fallbackTitle;
  const author = authorMatch ? authorMatch[1].replace(/<[^>]+>/g, "").trim() : "Unknown Author";

  // Parse manifest items (id -> href, media-type)
  const manifest = new Map<string, { href: string; mediaType: string }>();
  const itemRegex = /<item\s+([^>]+?)\/?\s*>/gi;
  let itemMatch: RegExpExecArray | null;
  while ((itemMatch = itemRegex.exec(opfXml)) !== null) {
    const attrs = itemMatch[1];
    const id = attrs.match(/\bid\s*=\s*["']([^"']+)["']/i)?.[1];
    const href = attrs.match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1];
    const mediaType = attrs.match(/\bmedia-type\s*=\s*["']([^"']+)["']/i)?.[1] ?? "";
    if (id && href) {
      manifest.set(id, { href: decodeURIComponent(href), mediaType });
    }
  }

  // Parse spine itemrefs in reading order
  const spineIds: string[] = [];
  const spineMatch = opfXml.match(/<spine[^>]*>([\s\S]*?)<\/spine>/i);
  if (spineMatch) {
    const refRegex = /<itemref\s+([^>]+?)\/?\s*>/gi;
    let refMatch: RegExpExecArray | null;
    while ((refMatch = refRegex.exec(spineMatch[1])) !== null) {
      const idref = refMatch[1].match(/\bidref\s*=\s*["']([^"']+)["']/i)?.[1];
      if (idref) spineIds.push(idref);
    }
  }

  const chapters: ParsedChapter[] = [];
  let chapterIdx = 1;

  for (const idref of spineIds) {
    const item = manifest.get(idref);
    if (!item) continue;
    if (
      item.mediaType &&
      !item.mediaType.includes("html") &&
      !item.mediaType.includes("xml")
    ) {
      continue;
    }

    const fullPath = resolveRelativePath(opfDir, item.href);
    const content = await zip.file(fullPath)?.async("string");
    if (!content) continue;

    const extracted = stripHtmlToParagraphs(content);
    if (extracted.text.length < 15) continue;

    chapters.push({
      id: `ch-${chapterIdx}`,
      title: extracted.heading || `Chapter ${chapterIdx}`,
      text: extracted.text,
    });
    chapterIdx += 1;
  }

  if (chapters.length === 0) {
    throw new Error("EPUB parsed, but no readable text chapters were found in spine.");
  }

  return { title, author, chapters };
}

/**
 * Parse Markdown or plain text manuscripts into chapters using headings or "Chapter" markers.
 */
export function parsePlainTextOrMarkdown(
  rawText: string,
  filename = "manuscript.txt",
): ParsedManuscript {
  const baseName = filename.replace(/\.(md|markdown|txt)$/i, "");
  const normalized = rawText.replace(/\r\n/g, "\n").trim();
  if (!normalized) {
    throw new Error("Manuscript text is empty.");
  }

  const lines = normalized.split("\n");
  let bookTitle = baseName || "Custom Manuscript";
  const chapters: ParsedChapter[] = [];
  let currentTitle = "Chapter 1";
  let buffer: string[] = [];

  const headingPattern = /^(?:#{1,3}\s+(.+)|(?:CHAPTER|CAP[ÍI]TULO|PROLOGUE|EPILOGUE)\s+[IVXLC\d]+.*)$/i;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (i === 0 && line.startsWith("# ")) {
      bookTitle = line.slice(2).trim();
      continue;
    }

    const match = line.match(headingPattern);
    if (match) {
      const content = buffer.join("\n").trim();
      if (content.length > 0) {
        chapters.push({
          id: `ch-${chapters.length + 1}`,
          title: currentTitle,
          text: content,
        });
        buffer = [];
      }
      currentTitle = (match[1] ?? line).trim();
    } else {
      buffer.push(lines[i]);
    }
  }

  const tail = buffer.join("\n").trim();
  if (tail.length > 0) {
    chapters.push({
      id: `ch-${chapters.length + 1}`,
      title: currentTitle,
      text: tail,
    });
  }

  return {
    title: bookTitle,
    author: "Studio Manuscript",
    chapters,
  };
}

export async function parseEbookInput(input: {
  name: string;
  arrayBuffer?: () => Promise<ArrayBuffer>;
  text?: () => Promise<string>;
  rawText?: string;
  buffer?: ArrayBuffer | Uint8Array;
}): Promise<ParsedManuscript> {
  if (/\.epub$/i.test(input.name)) {
    const buf = input.buffer ?? (await input.arrayBuffer?.());
    if (!buf) throw new Error("Missing binary data for EPUB file.");
    return parseEpubBuffer(buf, input.name.replace(/\.epub$/i, ""));
  }

  if (/\.pdf$/i.test(input.name)) {
    const buf = input.buffer ?? (await input.arrayBuffer?.());
    if (!buf) throw new Error("Missing binary data for PDF file.");
    return parsePdfBuffer(buf, input.name.replace(/\.pdf$/i, ""));
  }

  const text = input.rawText ?? (await input.text?.()) ?? "";
  return parsePlainTextOrMarkdown(text, input.name);
}

/**
 * Parse a PDF document entirely in browser memory using pdfjs-dist,
 * reconstructing visual lines so chapter headings split cleanly.
 */
export async function parsePdfBuffer(
  buffer: ArrayBuffer | Uint8Array,
  fallbackTitle = "Untitled PDF",
): Promise<ParsedManuscript> {
  const pdfjsLib = await import("pdfjs-dist");
  if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/build/pdf.worker.min.mjs",
      import.meta.url,
    ).toString();
  }

  const data = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const loadingTask = pdfjsLib.getDocument({ data });
  const doc = await loadingTask.promise;

  const pageTexts: string[] = [];
  for (let pageNum = 1; pageNum <= doc.numPages; pageNum += 1) {
    const page = await doc.getPage(pageNum);
    const textContent = await page.getTextContent();
    const lines: string[] = [];
    let currentLine = "";
    let lastY: number | null = null;

    for (const item of textContent.items) {
      if (!("str" in item)) continue;
      const y = Array.isArray(item.transform) ? Math.round(item.transform[5]) : null;
      if (lastY !== null && y !== null && Math.abs(y - lastY) > 3) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = item.str;
      } else {
        currentLine = currentLine ? `${currentLine} ${item.str}` : item.str;
      }
      lastY = y;
      if ("hasEOL" in item && item.hasEOL) {
        if (currentLine.trim()) lines.push(currentLine.trim());
        currentLine = "";
        lastY = null;
      }
    }
    if (currentLine.trim()) lines.push(currentLine.trim());
    if (lines.length > 0) {
      pageTexts.push(lines.join("\n"));
    }
  }

  const combined = pageTexts.join("\n\n").trim();
  if (!combined) {
    throw new Error("PDF parsed, but no selectable text was found (it may be scanned images).");
  }

  return parsePlainTextOrMarkdown(combined, `${fallbackTitle}.txt`);
}
