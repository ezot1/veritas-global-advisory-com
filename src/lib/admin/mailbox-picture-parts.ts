import { safeEmailPictureUrl, type EmailPicture } from "./email-pictures";

export type PicturePart = {
  mimeType?: string;
  filename?: string;
  body?: { data?: string; attachmentId?: string; size?: number };
  parts?: PicturePart[];
};

export const MAX_PICTURE_BYTES = 1024 * 1024;
export const MAX_PICTURES = 8;

export function flattenPictureParts(part: PicturePart | undefined): PicturePart[] {
  if (!part) return [];
  return [part, ...(part.parts ?? []).flatMap(flattenPictureParts)];
}

export function decodeMailPart(data: string): string {
  try {
    return new TextDecoder().decode(Uint8Array.from(atob(data.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)));
  } catch { return ""; }
}

export function inlineMailPicture(part: PicturePart, data: string): EmailPicture | undefined {
  if (!/^image\/(?:png|jpeg|gif|webp|avif|bmp)$/i.test(part.mimeType ?? "")) return undefined;
  if ((part.body?.size ?? 0) > MAX_PICTURE_BYTES || data.length > Math.ceil(MAX_PICTURE_BYTES / 3) * 4) return undefined;
  try {
    const base64 = data.replace(/-/g, "+").replace(/_/g, "/");
    if (!atob(base64).length) return undefined;
    return { src: `data:${part.mimeType?.toLowerCase()};base64,${base64}`, alt: part.filename || "Email picture" };
  } catch { return undefined; }
}

function attribute(tag: string, name: string): string {
  const match = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return (match?.[1] ?? match?.[2] ?? match?.[3] ?? "")
    .replace(/&amp;/gi, "&").replace(/&quot;/gi, '"').replace(/&#39;/g, "'")
    .replace(/&#(x[\da-f]+|\d+);/gi, (_, code: string) => {
      const value = code.toLowerCase().startsWith("x") ? parseInt(code.slice(1), 16) : Number(code);
      return value > 0 && value <= 0x10ffff ? String.fromCodePoint(value) : "";
    });
}

/** Extract image attributes only; never send email HTML to the browser. */
export function htmlMailPictures(html: string): EmailPicture[] {
  const pictures = new Map<string, EmailPicture>();
  const cleaned = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
  for (const match of cleaned.matchAll(/<img\b[^>]*>/gi)) {
    const tag = match[0];
    const width = attribute(tag, "width");
    const height = attribute(tag, "height");
    if (width && Number(width) <= 2 || height && Number(height) <= 2 || /(?:display\s*:\s*none|visibility\s*:\s*hidden)/i.test(attribute(tag, "style"))) continue;
    const src = safeEmailPictureUrl(attribute(tag, "src"));
    if (src) pictures.set(src, { src, alt: attribute(tag, "alt").trim() || "Email picture" });
  }
  return Array.from(pictures.values()).slice(0, MAX_PICTURES);
}