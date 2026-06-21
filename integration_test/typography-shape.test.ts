import { describe, test, expect } from "bun:test";
import { extractBrandAssets, extractTypography } from "../src";
import * as cheerio from "cheerio";

const VALID_FONT_SOURCES = ["google-fonts", "typekit", "self-hosted", "system"];

describe("extractTypography — shape validation on live sites", () => {
  // Extract once and share across tests
  let data: Awaited<ReturnType<typeof extractBrandAssets>> extends { ok: true; data: infer D } ? D : never;

  test("extract from vercel.com for typography tests", async () => {
    const result = await extractBrandAssets("https://vercel.com");
    expect(result.ok).toBe(true);
    if (!result.ok) throw new Error("Extraction failed");
    data = result.data;
  }, 30000);

  test("typography field exists and has the expected shape", () => {
    expect(data.typography).toBeDefined();
    expect(Array.isArray(data.typography.fonts)).toBe(true);
    expect(typeof data.typography.styles).toBe("object");
  });

  test("FontAsset shape — family, source are valid, weights are numeric, url is valid", () => {
    for (const font of data.typography.fonts) {
      expect(typeof font.family).toBe("string");
      expect(font.family.length).toBeGreaterThan(0);
      expect(VALID_FONT_SOURCES).toContain(font.source);

      if (font.weights !== undefined) {
        expect(Array.isArray(font.weights)).toBe(true);
        for (const w of font.weights) {
          expect(typeof w).toBe("number");
          expect(w).toBeGreaterThan(0);
          expect(w).toBeLessThanOrEqual(1000);
        }
      }

      if (font.url !== undefined) {
        expect(typeof font.url).toBe("string");
        expect(
          font.url.startsWith("http://") ||
          font.url.startsWith("https://") ||
          font.url.startsWith("data:") ||
          font.url.startsWith("/")
        ).toBe(true);
      }
    }
  });

  test("HeadingStyle / BodyShape — fields are valid types when present", () => {
    const { h1, h2, body } = data.typography.styles;

    for (const style of [h1, h2, body]) {
      if (!style) continue;
      if (style.fontFamily !== undefined) {
        expect(typeof style.fontFamily).toBe("string");
        expect(style.fontFamily.length).toBeGreaterThan(0);
      }
      if (style.fontSize !== undefined) {
        expect(typeof style.fontSize).toBe("string");
        expect(style.fontSize.length).toBeGreaterThan(0);
      }
      if (style.fontWeight !== undefined) {
        expect(typeof style.fontWeight).toBe("number");
        expect(style.fontWeight).toBeGreaterThan(0);
      }
    }
  });
});

describe("extractTypography — generic family names are filtered", () => {
  test("does not include 'sans-serif', 'serif', 'monospace', etc. as custom fonts", async () => {
    const html = `
      <html><head>
        <style>
          @font-face { font-family: 'Inter'; src: url('/i.woff2'); font-weight: 400; }
          @font-face { font-family: 'Roboto'; src: url('/r.woff2'); font-weight: 400; }
        </style>
      </head><body></body></html>
    `;
    const $ = cheerio.load(html);
    const result = await extractTypography($, html, "https://example.com");
    const families = result.fonts.map((f) => f.family.toLowerCase());
    // Only Inter and Roboto should appear; sans-serif/serif should not
    expect(families).toContain("inter");
    expect(families).toContain("roboto");
    expect(families).not.toContain("sans-serif");
    expect(families).not.toContain("serif");
    expect(families).not.toContain("monospace");
  });
});

describe("extractTypography — case-insensitive family dedup", () => {
  test("merges 'Inter' and 'inter' into a single entry, accumulating weights", async () => {
    const html = `
      <html><head>
        <style>
          @font-face { font-family: 'Inter'; src: url('/i-400.woff2'); font-weight: 400; }
          @font-face { font-family: 'inter'; src: url('/i-700.woff2'); font-weight: 700; }
        </style>
      </head><body></body></html>
    `;
    const $ = cheerio.load(html);
    const result = await extractTypography($, html, "https://example.com");
    expect(result.fonts.length).toBe(1);
    expect(result.fonts[0].weights).toEqual([400, 700]);
  });
});

describe("extractTypography — Google Fonts URL classification", () => {
  test("@font-face with fonts.gstatic.com src is classified as google-fonts", async () => {
    const html = `
      <html><head>
        <style>
          @font-face {
            font-family: 'Roboto';
            src: url(https://fonts.gstatic.com/s/roboto/v30/abc.woff2) format('woff2');
            font-weight: 400;
          }
        </style>
      </head><body></body></html>
    `;
    const $ = cheerio.load(html);
    const result = await extractTypography($, html, "https://example.com");
    expect(result.fonts.length).toBe(1);
    expect(result.fonts[0].source).toBe("google-fonts");
    expect(result.fonts[0].family).toBe("Roboto");
  });

  test("@font-face with use.typekit.net src is classified as typekit", async () => {
    const html = `
      <html><head>
        <style>
          @font-face {
            font-family: 'Proxima Nova';
            src: url(https://use.typekit.net/abc/1234.woff2) format('woff2');
            font-weight: 400;
          }
        </style>
      </head><body></body></html>
    `;
    const $ = cheerio.load(html);
    const result = await extractTypography($, html, "https://example.com");
    expect(result.fonts.length).toBe(1);
    expect(result.fonts[0].source).toBe("typekit");
  });

  test("@font-face with arbitrary self-hosted URL is classified as self-hosted", async () => {
    const html = `
      <html><head>
        <style>
          @font-face {
            font-family: 'MyFont';
            src: url(/fonts/myfont.woff2) format('woff2');
            font-weight: 400;
          }
        </style>
      </head><body></body></html>
    `;
    const $ = cheerio.load(html);
    const result = await extractTypography($, html, "https://example.com");
    expect(result.fonts.length).toBe(1);
    expect(result.fonts[0].source).toBe("self-hosted");
  });

  test("@font-face with no src url is classified as system", async () => {
    const html = `
      <html><head>
        <style>
          @font-face {
            font-family: 'LocalFont';
            src: local('LocalFont');
            font-weight: 400;
          }
        </style>
      </head><body></body></html>
    `;
    const $ = cheerio.load(html);
    const result = await extractTypography($, html, "https://example.com");
    expect(result.fonts.length).toBe(1);
    expect(result.fonts[0].source).toBe("system");
  });
});

describe("extractTypography — heading and body style extraction", () => {
  test("extracts h1 font-family, font-size, font-weight from CSS rule", async () => {
    const html = `
      <html><head>
        <style>
          h1 { font-family: 'Inter', sans-serif; font-size: 48px; font-weight: 700; }
        </style>
      </head><body><h1>Title</h1></body></html>
    `;
    const $ = cheerio.load(html);
    const result = await extractTypography($, html, "https://example.com");
    expect(result.styles.h1).toBeDefined();
    expect(result.styles.h1!.fontFamily).toBe("Inter");
    expect(result.styles.h1!.fontSize).toBe("48px");
    expect(result.styles.h1!.fontWeight).toBe(700);
  });

  test("extracts body font-family from a body rule", async () => {
    const html = `
      <html><head>
        <style>
          body { font-family: 'Lato', sans-serif; font-size: 16px; }
        </style>
      </head><body></body></html>
    `;
    const $ = cheerio.load(html);
    const result = await extractTypography($, html, "https://example.com");
    expect(result.styles.body).toBeDefined();
    expect(result.styles.body!.fontFamily).toBe("Lato");
    expect(result.styles.body!.fontSize).toBe("16px");
  });

  test("inline style attribute on h1 overrides the CSS rule", async () => {
    const html = `
      <html><head>
        <style>
          h1 { font-family: 'Inter', sans-serif; font-size: 48px; font-weight: 700; }
        </style>
      </head><body><h1 style="font-family: 'Overridden'; font-size: 24px; font-weight: 400;">Title</h1></body></html>
    `;
    const $ = cheerio.load(html);
    const result = await extractTypography($, html, "https://example.com");
    expect(result.styles.h1!.fontFamily).toBe("Overridden");
    expect(result.styles.h1!.fontSize).toBe("24px");
    expect(result.styles.h1!.fontWeight).toBe(400);
  });

  test("returns empty styles when no matching rules exist", async () => {
    const html = `<html><head></head><body><h1>Title</h1></body></html>`;
    const $ = cheerio.load(html);
    const result = await extractTypography($, html, "https://example.com");
    expect(result.styles.h1).toBeUndefined();
    expect(result.styles.h2).toBeUndefined();
    expect(result.styles.body).toBeUndefined();
    expect(result.fonts).toEqual([]);
  });
});

describe("extractTypography — comments and braces handled correctly", () => {
  test("ignores @font-face rules inside CSS comments", async () => {
    const html = `
      <html><head>
        <style>
          /* @font-face { font-family: 'Commented'; src: url(/c.woff2); font-weight: 400; } */
          @font-face { font-family: 'RealFont'; src: url(/r.woff2); font-weight: 400; }
        </style>
      </head><body></body></html>
    `;
    const $ = cheerio.load(html);
    const result = await extractTypography($, html, "https://example.com");
    expect(result.fonts.length).toBe(1);
    expect(result.fonts[0].family).toBe("RealFont");
  });
});
