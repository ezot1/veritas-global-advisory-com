export type EmailPicture = { src: string; alt: string };

/** Only remote web images; never turn mail text into executable HTML. */
export function safeEmailPictureUrl(value: string): string | undefined {
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    if (url.protocol !== "https:" || url.username || url.password) return undefined;
    if (!host.includes(".") || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal") || host.includes(":")) return undefined;
    // Do not let an email load images from the reader's local network.
    if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
      const [first, second] = host.split(".").map(Number);
      if (first === 0 || first === 10 || first === 127 || first === 169 && second === 254 || first === 172 && second !== undefined && second >= 16 && second <= 31 || first === 192 && second === 168 || first !== undefined && first >= 224) return undefined;
    }
    return url.href;
  } catch {
    return undefined;
  }
}

export function emailPictures(text: string): EmailPicture[] {
  const pictures = new Map<string, EmailPicture>();
  const add = (value: string, alt: string) => {
    const src = safeEmailPictureUrl(value);
    if (src && !pictures.has(src)) pictures.set(src, { src, alt: alt.trim() || "Email picture" });
  };
  // Explicit image references can use image services without a file extension.
  for (const match of text.matchAll(/!\[([^\]\n]*)\]\((https:\/\/[^\s)]+)\)/gi)) {
    if (match[2]) add(match[2], match[1] ?? "");
  }
  for (const match of text.matchAll(/https:\/\/[^\s<>"'\]]+/gi)) {
    const value = match[0].replace(/[),.;!?]+$/, "");
    try {
      if (/\.(?:png|jpe?g|gif|webp|avif|bmp)$/i.test(new URL(value).pathname)) add(value, "Email picture");
    } catch { /* Leave unrecognized URLs as plain text. */ }
  }
  return Array.from(pictures.values());
}