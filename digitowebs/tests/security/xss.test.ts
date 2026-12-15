import { describe, it, expect } from "vitest";
import { sanitizeHtml, sanitizeText } from "@/lib/security/sanitize";

const XSS_PAYLOADS = [
  '<script>alert("xss")</script>',
  '<img src=x onerror=alert("xss")>',
  '<svg onload=alert("xss")>',
  '<a href="javascript:alert(1)">click</a>',
  '<iframe src="data:text/html,<script>alert(1)</script>"></iframe>',
  '<input onfocus=alert(1) autofocus>',
  '<body onload=alert(1)>',
  '<object data="data:text/html,<script>alert(1)</script>">',
  '<embed src="data:text/html,<script>alert(1)</script>">',
  '<form action="javascript:alert(1)"><button>submit</button></form>',
];

describe("XSS Prevention - sanitizeHtml", () => {
  for (const payload of XSS_PAYLOADS) {
    it(`should sanitize: ${payload.substring(0, 50)}...`, () => {
      const clean = sanitizeHtml(payload);
      expect(clean).not.toContain("<script");
      expect(clean).not.toContain("onerror=");
      expect(clean).not.toContain("onload=");
      expect(clean).not.toContain("onfocus=");
      expect(clean).not.toContain("javascript:");
      expect(clean).not.toContain("<iframe");
      expect(clean).not.toContain("<object");
      expect(clean).not.toContain("<embed");
      expect(clean).not.toContain("<form");
      expect(clean).not.toContain("<input");
    });
  }

  it("should preserve safe HTML", () => {
    const safe = '<p>Hello <strong>world</strong></p>';
    expect(sanitizeHtml(safe)).toBe(safe);
  });

  it("should preserve links without javascript protocol", () => {
    const safe = '<a href="https://example.com">link</a>';
    expect(sanitizeHtml(safe)).toBe(safe);
  });
});

// Obfuscated payloads: checked structurally by parsing the sanitized output,
// since substring checks miss encoded or split variants.
const OBFUSCATED_PAYLOADS = [
  "<p onclick=alert(1)>x</p>",
  "<a href=javascript:alert(1)>x</a>",
  '<a href="JaVaScRiPt:alert(1)">x</a>',
  '<a href="java&#x09;script:alert(1)">x</a>',
  '<a href="&#106;avascript:alert(1)">x</a>',
  '<a href="data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==">x</a>',
  "<scr<script>ipt>alert(1)</scr</script>ipt>",
  "<img src=x onerror=alert(1)//",
  '<p style="background:url(javascript:alert(1))">x</p>',
  "<style>*{background:url(javascript:alert(1))}</style>",
  '<math><mi xlink:href="javascript:alert(1)">x</mi></math>',
];

const FORBIDDEN_ELEMENTS = [
  "SCRIPT",
  "STYLE",
  "IMG",
  "SVG",
  "MATH",
  "IFRAME",
  "OBJECT",
  "EMBED",
  "FORM",
  "INPUT",
  "BODY",
];

describe("XSS Prevention - sanitizeHtml (obfuscated payloads)", () => {
  for (const payload of OBFUSCATED_PAYLOADS) {
    it(`should neutralise: ${payload.substring(0, 50)}...`, () => {
      const root = document.createElement("div");
      root.innerHTML = sanitizeHtml(payload);

      for (const el of Array.from(root.querySelectorAll("*"))) {
        expect(FORBIDDEN_ELEMENTS).not.toContain(el.tagName.toUpperCase());
        for (const attr of Array.from(el.attributes)) {
          const name = attr.name.toLowerCase();
          expect(name.startsWith("on")).toBe(false);
          expect(name).not.toBe("style");
          if (name.endsWith("href")) {
            // Strip control chars/whitespace the way browsers do before
            // resolving the scheme, then require an allowed scheme.
            const href = attr.value.replace(/[\u0000- ]/g, "").toLowerCase();
            expect(href).toMatch(/^(https?:|mailto:|tel:|#|\/|$)/);
          }
        }
      }
    });
  }
});

describe("XSS Prevention - sanitizeText", () => {
  it("should strip all HTML tags", () => {
    expect(sanitizeText('<p>Hello <b>world</b></p>')).toBe("Hello world");
  });

  it("should strip script tags", () => {
    expect(sanitizeText('<script>alert("xss")</script>')).toBe('alert("xss")');
  });

  it("should trim whitespace", () => {
    expect(sanitizeText("  hello  ")).toBe("hello");
  });
});
