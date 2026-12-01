import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { decodeMailPart, flattenPictureParts, htmlMailPictures, inlineMailPicture, MAX_PICTURE_BYTES, MAX_PICTURES, type PicturePart } from "./mailbox-picture-parts";
import type { EmailPicture } from "./email-pictures";

/** Retrieve pictures only from a mail message already in the private inbox. */
export const getEmailPictures = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { messageId: string } | { submissionId: string }) => z.union([z.object({ messageId: z.string().uuid() }), z.object({ submissionId: z.string().uuid() })]).parse(input))
  .handler(async ({ data, context }): Promise<{ pictures: EmailPicture[]; unavailable: boolean }> => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (roleError || !isAdmin) throw new Error("Forbidden");
    const query = context.supabase.from("submission_messages").select("message_id");
    const { data: message, error } = "messageId" in data
      ? await query.eq("id", data.messageId).maybeSingle()
      : await query.eq("submission_id", data.submissionId).eq("direction", "inbound").like("message_id", "gmail:%").order("created_at", { ascending: true }).limit(1).maybeSingle();
    if (error) throw new Error("Could not read this email.");
    const gmailId = message?.message_id?.match(/^gmail:([a-f0-9]+)$/i)?.[1];
    if (!gmailId) return { pictures: [], unavailable: false };

    const lovableKey = process.env["LOVABLE_API_KEY"];
    const mailKey = process.env["GOOGLE_MAIL_API_KEY"];
    if (!lovableKey || !mailKey) throw new Error("The receiving mailbox is not connected.");
    const headers = { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": mailKey };
    const base = `https://connector-gateway.lovable.dev/google_mail/gmail/v1/users/me/messages/${gmailId}`;
    const response = await fetch(`${base}?format=full`, { headers });
    if (!response.ok) {
      const detail = await response.text();
      console.error(`Mailbox pictures failed [${response.status}]: ${detail}`);
      throw new Error(`Could not load email pictures [${response.status}]: ${detail}`);
    }
    const payload = (await response.json()) as { payload?: PicturePart };
    const parts = flattenPictureParts(payload.payload);
    const pictures = parts.filter(part => part.mimeType === "text/html" && part.body?.data)
      .flatMap(part => htmlMailPictures(decodeMailPart(part.body?.data ?? ""))).slice(0, MAX_PICTURES);
    let unavailable = false;
    for (const part of parts.filter(part => /^image\/(?:png|jpeg|gif|webp|avif|bmp)$/i.test(part.mimeType ?? ""))) {
      if (pictures.length >= MAX_PICTURES || (part.body?.size ?? 0) > MAX_PICTURE_BYTES) { unavailable = true; continue; }
      let content = part.body?.data;
      if (!content && part.body?.attachmentId) {
        const attachment = await fetch(`${base}/attachments/${encodeURIComponent(part.body.attachmentId)}`, { headers });
        if (!attachment.ok) {
          const detail = await attachment.text();
          console.error(`Mailbox attachment failed [${attachment.status}]: ${detail}`);
          throw new Error(`Could not load an email picture [${attachment.status}]: ${detail}`);
        }
        const body = await attachment.json() as { data?: string; size?: number };
        if ((body.size ?? 0) > MAX_PICTURE_BYTES) { unavailable = true; continue; }
        content = body.data;
      }
      const picture = content ? inlineMailPicture(part, content) : undefined;
      if (picture) pictures.push(picture);
      else unavailable = true;
    }
    return { pictures: Array.from(new Map(pictures.map(picture => [picture.src, picture])).values()), unavailable };
  });