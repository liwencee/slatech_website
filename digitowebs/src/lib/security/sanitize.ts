// HTML sanitization for rich text content
import sanitize from "sanitize-html";

// Strict allowlist sanitizer. Anything not listed here is dropped: tags such
// as <script>, <style>, <iframe>, <object>, <embed>, <form>, <input>, <svg>,
// <img> and <body>, every event-handler attribute (quoted or not), `style`,
// and any link whose scheme is not http(s), mailto or tel (so no `javascript:`
// or `data:` URLs). Widen the allowlist deliberately if you need more markup.
const SANITIZE_OPTIONS: sanitize.IOptions = {
  allowedTags: [
    "a",
    "b",
    "blockquote",
    "br",
    "code",
    "em",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "hr",
    "i",
    "li",
    "ol",
    "p",
    "pre",
    "s",
    "small",
    "span",
    "strong",
    "sub",
    "sup",
    "u",
    "ul",
  ],
  // No `target`: it would allow window.opener (tabnabbing) without a `rel`.
  allowedAttributes: {
    a: ["href", "name"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowProtocolRelative: false,
  // Drop disallowed tags but keep their text; script/style/textarea/option
  // contents are always discarded by sanitize-html.
  disallowedTagsMode: "discard",
};

export function sanitizeHtml(dirty: string): string {
  return sanitize(dirty, SANITIZE_OPTIONS);
}

// Sanitize text input (strip all HTML)
export function sanitizeText(input: string): string {
  return input.replace(/<[^>]*>/g, "").trim();
}

// Escape a plain-text value for safe interpolation into HTML (text nodes
// and quoted attributes alike, e.g. `<a href="mailto:${escapeHtml(email)}">`).
// Use this for any user-supplied value placed into HTML email templates.
export function escapeHtml(input: unknown): string {
  return String(input ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
