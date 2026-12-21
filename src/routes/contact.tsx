import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/site/PageHeader";
import { Section } from "@/components/site/Section";
import { useRef, useState } from "react";
import { submitForm, uploadAttachment } from "@/lib/forms/submit";
import {
  INQUIRY_TYPES,
  PREFERRED_CONTACT_METHODS,
  SERVICES,
  departmentForInquiryType,
} from "@/lib/email/config";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact | Veritas Global Advisory" },
      { name: "description", content: "Send an inquiry to Veritas Global Advisory or email the general, business, research, careers or media team. Headquarters in Miami, Florida." },
      { property: "og:title", content: "Contact | Veritas Global Advisory" },
      { property: "og:description", content: "Send an inquiry to Veritas Global Advisory or email the general, business, research, careers or media team. Headquarters in Miami, Florida." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "Contact | Veritas Global Advisory" },
      { name: "twitter:description", content: "Send an inquiry to Veritas Global Advisory or email the general, business, research, careers or media team. Headquarters in Miami, Florida." },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          name: "Veritas Global Advisory",
          url: "https://veritasglobaladvisory.org",
          email: "info@veritasglobaladvisory.org",
          address: {
            "@type": "PostalAddress",
            streetAddress: "1450 Brickell Avenue, Suite 2400",
            addressLocality: "Miami",
            addressRegion: "FL",
            postalCode: "33131",
            addressCountry: "US",
          },
        }),
      },
    ],
  }),
  component: ContactPage,
});

const emails = [
  ["General", "info@veritasglobaladvisory.org"],
  ["Business", "business@veritasglobaladvisory.org"],
  ["Research", "research@veritasglobaladvisory.org"],
  ["Careers", "careers@veritasglobaladvisory.org"],
  ["Media", "media@veritasglobaladvisory.org"],
];

function ContactPage() {
  const [sent, setSent] = useState(false);
  const [reference, setReference] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inquiryType, setInquiryType] = useState<string>(INQUIRY_TYPES[0]);

  const fileRef = useRef<HTMLInputElement | null>(null);
  const [resume, setResume] = useState<File | null>(null);

  const isMedia = inquiryType === "Media";

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);

    const email = String(fd.get("email") || "").trim();
    const name = String(fd.get("name") || "").trim();
    const subject = String(fd.get("subject") || "").trim();
    const message = String(fd.get("message") || "").trim();
    if (!name || !subject || !message) {
      setError("Please complete all required fields.");
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!fd.get("consent")) {
      setError("Please confirm you consent to us handling your details.");
      return;
    }

    setSending(true);
    const department = departmentForInquiryType(inquiryType);
    const deadline = String(fd.get("deadline") || "").trim();
    try {
      let resumeInfo: { path: string; name: string } | null = null;
      if (resume) resumeInfo = await uploadAttachment(resume, "contact");
      const result = await submitForm({
        formType: isMedia ? "media" : "contact",
        department,
        inquiryType,
        service: String(fd.get("service") || ""),
        phone: String(fd.get("phone") || ""),
        country: String(fd.get("country") || ""),
        organization: String(fd.get("org") || ""),
        preferredContactMethod: String(fd.get("preferred") || "Email"),
        priority: isMedia && deadline ? "high" : "normal",
        consent: true,
        website: String(fd.get("website") || ""),
        formTitle: `${inquiryType} - ${subject}`.slice(0, 160),
        formSubtitle: "A visitor submitted the contact form on veritasglobaladvisory.org.",
        replyTo: email,
        resumePath: resumeInfo?.path,
        resumeName: resumeInfo?.name,
        fields: [
          { label: "Full name", value: name },
          { label: "Organization", value: String(fd.get("org") || "") },
          { label: "Email", value: email },
          { label: "Phone", value: String(fd.get("phone") || "") },
          { label: "Country", value: String(fd.get("country") || "") },
          { label: "Inquiry type", value: inquiryType },
          { label: "Service of interest", value: String(fd.get("service") || "") },
          ...(isMedia
            ? [
                { label: "Publication", value: String(fd.get("publication") || "") },
                { label: "Topic", value: String(fd.get("topic") || "") },
                { label: "Deadline", value: deadline },
              ]
            : []),
          { label: "Subject", value: subject },
          { label: "Message", value: message },
          { label: "Preferred contact method", value: String(fd.get("preferred") || "Email") },
        ],
      });
      setReference(result.reference);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send. Please email us directly.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Send an inquiry."
        intro="Use the form for commissions, media requests and general questions. You can also write to a team directly."
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] lg:gap-16">
          <aside>
            <h2 className="eyebrow mb-3">Headquarters</h2>
            <p className="font-serif text-[1.2rem] leading-relaxed">
              Veritas Global Advisory<br />
              1450 Brickell Avenue, Suite 2400<br />
              Miami, Florida 33131, USA
            </p>
            <div className="mt-10 space-y-4">
              <h2 className="eyebrow">Email a team</h2>
              <ul className="space-y-3">
                {emails.map(([k, v]) => (
                  <li key={k} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3 border-t border-rule pt-3">
                    <span className="text-sm text-muted-foreground">{k}</span>
                    <a href={`mailto:${v}`} className="break-all text-[15px] hover:text-oxblood">{v}</a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          <form onSubmit={handleSubmit} className="grid gap-6 self-start border-t border-ink pt-8 sm:grid-cols-2">
            <Field label="Full name" name="name" required autoComplete="name" />
            <Field label="Organization" name="org" autoComplete="organization" />
            <Field label="Email" name="email" type="email" required autoComplete="email" />
            <Field label="Phone" name="phone" type="tel" autoComplete="tel" />
            <Field label="Country" name="country" autoComplete="country-name" />
            <div>
              <label htmlFor="contact-preferred" className="field-label">
                Preferred contact method
              </label>
              <select id="contact-preferred" name="preferred" defaultValue="Email"
                className="field">
                {PREFERRED_CONTACT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="contact-inquiry-type" className="field-label">
                Inquiry type <span className="text-oxblood">*</span>
              </label>
              <select id="contact-inquiry-type" name="inquiryType" required value={inquiryType}
                onChange={(e) => setInquiryType(e.target.value)}
                className="field">
                {INQUIRY_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="contact-service" className="field-label">
                Service of interest
              </label>
              <select id="contact-service" name="service" defaultValue=""
                className="field">
                <option value="">Not specified</option>
                {SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            {isMedia && (
              <>
                <Field label="Publication" name="publication" />
                <Field label="Topic" name="topic" />
                <Field label="Deadline" name="deadline" type="date" className="sm:col-span-2" />
              </>
            )}
            <Field label="Subject" name="subject" required className="sm:col-span-2" />
            <div className="sm:col-span-2">
              <label htmlFor="contact-message" className="field-label">Message</label>
              <textarea id="contact-message" name="message" rows={6} required maxLength={5000} className="field" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="contact-resume" className="field-label">Attachment <span className="font-normal text-ink-soft">(optional · PDF, Word, Excel, PNG or JPG, max 10 MB)</span></label>
              <input
                id="contact-resume"
                ref={fileRef}
                type="file"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                onChange={(e) => setResume(e.target.files?.[0] ?? null)}
                className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:border-0 file:bg-ink file:text-paper file:text-xs file:cursor-pointer"
              />
              {resume && <div className="mt-2 text-xs text-muted-foreground">Selected: {resume.name}</div>}
            </div>

            {/* Anti-spam honeypot: hidden from people, ignored by the server when filled */}
            <div aria-hidden="true" className="hidden">
              <label htmlFor="contact-website">Website</label>
              <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <div className="sm:col-span-2 flex items-start gap-3">
              <input id="contact-consent" name="consent" type="checkbox" required
                className="mt-1 h-4 w-4 accent-[var(--oxblood)]" />
              <label htmlFor="contact-consent" className="text-sm text-muted-foreground leading-relaxed">
                I consent to Veritas Global Advisory storing and using the details above to respond to my
                inquiry. <span className="text-oxblood">*</span>
              </label>
            </div>

            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-4 pt-2">
              <div aria-live="polite" className="min-w-0">
                {sent ? (
                  <p className="text-ink font-medium">
                    Thank you. Your inquiry has been received{reference ? <> under reference <strong>{reference}</strong></> : null}. A confirmation is on its way to your inbox.
                  </p>
                ) : error ? (
                  <p role="alert" className="text-sm text-destructive">{error}</p>
                ) : (
                  <span className="text-xs text-muted-foreground">The relevant Veritas team will review your inquiry.</span>
                )}
              </div>
              <button type="submit" disabled={sending || sent} className="btn-primary disabled:opacity-60">
                {sending ? "Sending…" : sent ? "Sent" : "Send inquiry"}
              </button>
            </div>
          </form>
        </div>
      </Section>
    </>
  );
}

function Field({ label, name, type = "text", required, className = "", autoComplete }: { label: string; name: string; type?: string; required?: boolean; className?: string; autoComplete?: string }) {
  const id = `contact-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">{label}{required && <span className="text-oxblood"> *</span>}</label>
      <input id={id} name={name} type={type} required={required} maxLength={500} autoComplete={autoComplete} className="field" />
    </div>
  );
}
