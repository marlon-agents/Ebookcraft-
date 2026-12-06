import JSZip from "jszip";
import { describe, expect, it } from "vitest";
import { parseEbookInput, parseEpubBuffer, parsePlainTextOrMarkdown } from "../ebookParser";

describe("ebookParser", () => {
  it("parses a valid EPUB zip archive via container.xml -> OPF spine", async () => {
    const zip = new JSZip();
    zip.file(
      "META-INF/container.xml",
      `<?xml version="1.0"?>
      <container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
        <rootfiles>
          <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
        </rootfiles>
      </container>`,
    );
    zip.file(
      "OEBPS/content.opf",
      `<?xml version="1.0" encoding="utf-8"?>
      <package xmlns="http://www.idpf.org/2007/opf" version="3.0">
        <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
          <dc:title>Test Anthology</dc:title>
          <dc:creator>Ada Lovelace</dc:creator>
        </metadata>
        <manifest>
          <item id="ch1" href="text/ch1.xhtml" media-type="application/xhtml+xml"/>
          <item id="ch2" href="text/ch2.xhtml" media-type="application/xhtml+xml"/>
        </manifest>
        <spine>
          <itemref idref="ch1"/>
          <itemref idref="ch2"/>
        </spine>
      </package>`,
    );
    zip.file(
      "OEBPS/text/ch1.xhtml",
      `<html><body><h1>Chapter One: Signals</h1><p>The analytical engine weaves algebraic patterns just as the Jacquard loom weaves flowers.</p></body></html>`,
    );
    zip.file(
      "OEBPS/text/ch2.xhtml",
      `<html><body><h1>Chapter Two: Harmonies</h1><p>Suppose the fundamental relations of pitched sounds in harmony are susceptible of expression.</p></body></html>`,
    );

    const epubBuffer = await zip.generateAsync({ type: "arraybuffer" });
    const parsed = await parseEpubBuffer(epubBuffer);

    expect(parsed.title).toBe("Test Anthology");
    expect(parsed.author).toBe("Ada Lovelace");
    expect(parsed.chapters).toHaveLength(2);
    expect(parsed.chapters[0].title).toBe("Chapter One: Signals");
    expect(parsed.chapters[0].text).toContain("Jacquard loom");
    expect(parsed.chapters[1].title).toBe("Chapter Two: Harmonies");
  });

  it("splits Markdown manuscripts into title and chapters", () => {
    const md = `# Starlight Harbor\n\n## Arrival\n\nThe lantern swung above the dark pier.\n\n## Departure\n\nMorning fog drifted out to sea.`;
    const parsed = parsePlainTextOrMarkdown(md, "harbor.md");

    expect(parsed.title).toBe("Starlight Harbor");
    expect(parsed.chapters).toHaveLength(2);
    expect(parsed.chapters[0].title).toBe("Arrival");
    expect(parsed.chapters[1].title).toBe("Departure");
  });

  it("splits Portuguese Roman-numeral chapters and skips empty TOC entries", async () => {
    const extractedPdfText = [
      "Sumário",
      "Capítulo I",
      "Capítulo II",
      "Capítulo I",
      "Uma vez, quando eu tinha seis anos, vi uma imagem magnífica.",
      "Capítulo II",
      "Então eu vivi a minha vida sozinho no deserto.",
    ].join("\n");

    const parsed = parsePlainTextOrMarkdown(extractedPdfText, "livro.txt");
    expect(parsed.chapters.map((c) => c.title)).toEqual([
      "Chapter 1",
      "Capítulo I",
      "Capítulo II",
    ]);
    expect(parsed.chapters[1].text).toContain("seis anos");
    expect(parsed.chapters[2].text).toContain("deserto");

    await expect(parseEbookInput({ name: "empty.pdf" })).rejects.toThrow(
      "Missing binary data for PDF file.",
    );
  });
});
