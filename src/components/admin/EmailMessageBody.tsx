import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ImageOff, Eye, EyeOff, ExternalLink, Download, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { emailPictures, type EmailPicture } from "@/lib/admin/email-pictures";
import { getEmailPictures } from "@/lib/admin/email-pictures.functions";

function Picture({ picture }: { picture: EmailPicture }) {
  const [failed, setFailed] = useState(false);
  const inline = picture.src.startsWith("data:");
  return (
    <figure className="min-w-0 border border-border rounded-sm overflow-hidden bg-muted/20">
      {failed ? (
        <div className="flex items-center gap-2 p-4 text-muted-foreground text-xs" role="status">
          <ImageOff className="size-4 shrink-0" aria-hidden="true" />Picture unavailable
        </div>
      ) : (
        <img src={picture.src} alt={picture.alt} loading="lazy" decoding="async" referrerPolicy="no-referrer"
          className="block w-full h-64 sm:h-80 object-contain" onError={() => setFailed(true)} />
      )}
      <figcaption className="flex items-center justify-between gap-3 border-t border-border px-3 py-2 text-xs text-muted-foreground">
        <span className="min-w-0 truncate">{picture.alt}</span>
        <Button asChild variant="ghost" size="icon" className="size-7 shrink-0">
          {inline ? (
            <a href={picture.src} download={picture.alt} aria-label={`Download ${picture.alt}`} title="Download picture"><Download /></a>
          ) : (
            <a href={picture.src} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" aria-label={`Open ${picture.alt}`} title="Open picture"><ExternalLink /></a>
          )}
        </Button>
      </figcaption>
    </figure>
  );
}

/** Keep original escaped correspondence, with previews for supported picture links. */
export function EmailMessageBody({ text, messageId, submissionId }: { text: string; messageId?: string; submissionId?: string }) {
  const [showPictures, setShowPictures] = useState(true);
  const [visible, setVisible] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const loadPictures = useServerFn(getEmailPictures);
  useEffect(() => {
    const element = container.current;
    if (!element || !(messageId || submissionId)) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) { setVisible(true); observer.disconnect(); }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [messageId, submissionId]);
  const mailbox = useQuery({
    queryKey: ["email-pictures", messageId ?? "none", submissionId ?? "none"],
    queryFn: () => {
      if (messageId) return loadPictures({ data: { messageId } });
      if (submissionId) return loadPictures({ data: { submissionId } });
      throw new Error("No email selected.");
    },
    enabled: Boolean(messageId || submissionId) && visible && showPictures,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
  const pictures = Array.from(new Map([...emailPictures(text), ...(mailbox.data?.pictures ?? [])].map(picture => [picture.src, picture])).values());
  const paragraphs = text.replace(/\r\n?/g, "\n").split(/\n[\t ]*\n+/).filter((part) => part.trim());
  return (
    <div ref={container} className="min-w-0 space-y-4 text-sm leading-7 text-foreground [overflow-wrap:anywhere]">
      {paragraphs.map((paragraph, index) => (
        <p key={index} className="whitespace-pre-wrap">{paragraph}</p>
      ))}
      {mailbox.isFetching && <div className="text-xs text-muted-foreground" role="status">Loading pictures…</div>}
      {mailbox.isError && <div className="flex items-center gap-2 text-xs text-muted-foreground" role="status">
        Pictures could not be loaded.
        <Button variant="ghost" size="icon" className="size-7" title="Retry pictures" aria-label="Retry pictures" onClick={() => void mailbox.refetch()}><RefreshCw /></Button>
      </div>}
      {pictures.length > 0 && (
        <section aria-label="Email pictures" className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-muted-foreground">Pictures · {pictures.length}</span>
            <Button variant="ghost" size="sm" aria-pressed={showPictures} onClick={() => setShowPictures(!showPictures)}>
              {showPictures ? <EyeOff /> : <Eye />}{showPictures ? "Hide pictures" : "Show pictures"}
            </Button>
          </div>
          {showPictures && <div className="grid grid-cols-1 gap-3">{pictures.map((picture) => <Picture key={picture.src} picture={picture} />)}</div>}
        </section>
      )}
      {mailbox.data?.unavailable && <div className="text-xs text-muted-foreground" role="status">Some pictures are unavailable for preview.</div>}
    </div>
  );
}