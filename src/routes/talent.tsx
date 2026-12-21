import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/site/PageHeader";
import { Section } from "@/components/site/Section";
import { useState } from "react";
import { submitForm, uploadResume } from "@/lib/forms/submit";

export const Route = createFileRoute("/talent")({
  head: () => ({
    meta: [
      { title: "Talent network | Veritas Global Advisory" },
      { name: "description", content: "Apply to the Veritas Global Advisory talent network, a register of researchers, analysts and practitioners available for project work." },
      { property: "og:title", content: "Talent network | Veritas Global Advisory" },
      { property: "og:description", content: "Apply to the Veritas register of researchers, analysts and practitioners available for project work." },
      { property: "og:url", content: "https://veritasglobaladvisory.org/talent" },
    ],
    links: [{ rel: "canonical", href: "https://veritasglobaladvisory.org/talent" }],
  }),
  component: TalentPage,
});

const categories = [
  "International Students", "Researchers", "Policy Analysts", "Journalists",
  "Economists", "Social Workers", "Human Rights Specialists", "Security Analysts",
  "Religious Affairs Researchers", "Development Practitioners", "Legal Experts", "Business Consultants",
];

function TalentPage() {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resume, setResume] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSending(true);
    const fd = new FormData(e.currentTarget);
    try {
      let resumeInfo: { path: string; name: string } | null = null;
      if (resume) resumeInfo = await uploadResume(resume, "talent");
      await submitForm({
        formType: "talent",
        formTitle: "New Global Talent Network application",
        formSubtitle: "A specialist submitted the talent network form.",
        replyTo: String(fd.get("email") || ""),
        resumePath: resumeInfo?.path,
        resumeName: resumeInfo?.name,
        fields: [
          { label: "Full name", value: String(fd.get("name") || "") },
          { label: "Country", value: String(fd.get("country") || "") },
          { label: "Email", value: String(fd.get("email") || "") },
          { label: "LinkedIn", value: String(fd.get("linkedin") || "") },
          { label: "Area of expertise", value: String(fd.get("expertise") || "") },
          { label: "Years of experience", value: String(fd.get("years") || "") },
          { label: "Languages spoken", value: String(fd.get("languages") || "") },
          { label: "Professional biography", value: String(fd.get("bio") || "") },
        ],
      });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Talent network"
        title="Apply to work with us on projects."
        intro="The network is a register of specialists we can call on for research and advisory work. Send your profile and CV, and the talent team will review it."
      />

      <Section eyebrow="Who can apply" title="Fields we draw on.">
        <ul className="grid gap-x-10 border-b border-rule font-serif text-[1.2rem] sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <li key={c} className="border-t border-rule py-2.5">{c}</li>
          ))}
        </ul>
      </Section>

      <Section eyebrow="Application" title="Send your profile." className="border-t border-rule">
        <form onSubmit={handleSubmit} className="grid max-w-3xl gap-6 sm:grid-cols-2">
          <Field label="Full Name" name="name" required />
          <Field label="Country" name="country" required />
          <Field label="Email" name="email" type="email" required />
          <Field label="LinkedIn Profile" name="linkedin" type="url" />
          <Field label="Area of Expertise" name="expertise" required />
          <Field label="Years of Experience" name="years" type="number" />
          <Field label="Languages Spoken" name="languages" className="sm:col-span-2" />
          <div className="sm:col-span-2">
            <label htmlFor="talent-bio" className="field-label">Professional Biography</label>
            <textarea id="talent-bio" name="bio" rows={5} maxLength={5000} className="field" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="talent-cv" className="field-label">CV / Resume (PDF or Word, max 10 MB)</label>
            <input
              id="talent-cv"
              type="file"
              accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={(e) => setResume(e.target.files?.[0] ?? null)}
              className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:border-0 file:bg-ink file:text-paper file:text-xs file:cursor-pointer"
            />
            {resume && <div className="mt-2 text-xs text-muted-foreground">Selected: {resume.name}</div>}
          </div>
          <div className="sm:col-span-2 flex items-center justify-between gap-4 pt-4">
            {sent
              ? <p className="text-ink font-medium">Thank you. Your application has been received.</p>
              : error
                ? <p className="text-sm text-destructive">{error}</p>
                : <span className="text-xs text-muted-foreground">The talent team reviews every application.</span>}
            <button type="submit" disabled={sending || sent} className="btn-primary disabled:opacity-60">
              {sending ? "Submitting…" : sent ? "Sent" : "Submit application"}
            </button>
          </div>
        </form>
      </Section>
    </>
  );
}

function Field({ label, name, type = "text", required, className = "" }: { label: string; name: string; type?: string; required?: boolean; className?: string }) {
  const id = `talent-${name}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">{label}{required && <span className="text-oxblood"> *</span>}</label>
      <input id={id} name={name} type={type} required={required} className="field" />
    </div>
  );
}
