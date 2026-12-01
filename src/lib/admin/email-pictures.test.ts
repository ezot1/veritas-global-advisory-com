import { describe, expect, it } from "vitest";
import { emailPictures, safeEmailPictureUrl } from "./email-pictures";
import { htmlMailPictures, inlineMailPicture } from "./mailbox-picture-parts";

describe("email pictures", () => {
  it("recognizes image links with query strings and deduplicates them", () => {
    expect(emailPictures("Photo: https://example.org/photo.jpg?size=600\nhttps://example.org/photo.jpg?size=600")).toEqual([
      { src: "https://example.org/photo.jpg?size=600", alt: "Email picture" },
    ]);
  });
  it("supports explicitly named pictures without an extension", () => {
    expect(emailPictures("![Team photo](https://example.org/media/123)")).toEqual([
      { src: "https://example.org/media/123", alt: "Team photo" },
    ]);
  });
  it("does not treat ordinary links or HTML as pictures", () => {
    expect(emailPictures('<img src="https://example.org/tracker"> https://example.org/report.pdf')).toEqual([]);
  });
  it("blocks executable, insecure, credentialed and local-network image sources", () => {
    for (const url of ["javascript:alert(1)", "data:image/svg+xml,test", "http://example.org/a.png", "https://user:pass@example.org/a.png", "https://localhost/a.png", "https://127.0.0.1/a.png", "https://10.0.0.1/a.png", "https://172.16.0.1/a.png", "https://192.168.0.1/a.png", "https://[::1]/a.png"]) {
      expect(safeEmailPictureUrl(url)).toBeUndefined();
    }
  });
  it("extracts HTML pictures without rendering scripts or tracking pixels", () => {
    expect(htmlMailPictures('<script><img src="https://example.org/evil"></script><img width="1" src="https://example.org/pixel"><img src="https://example.org/photo?a=1&amp;b=2" alt="The team">')).toEqual([
      { src: "https://example.org/photo?a=1&b=2", alt: "The team" },
    ]);
  });
  it("supports inline raster pictures but rejects SVG and invalid base64", () => {
    expect(inlineMailPicture({ mimeType: "image/png", filename: "team.png" }, "aGVsbG8=")).toEqual({ src: "data:image/png;base64,aGVsbG8=", alt: "team.png" });
    expect(inlineMailPicture({ mimeType: "image/svg+xml" }, "aGVsbG8=")).toBeUndefined();
    expect(inlineMailPicture({ mimeType: "image/png" }, "???")).toBeUndefined();
  });
});