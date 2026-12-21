import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/site/PageHeader";
import { Section } from "@/components/site/Section";
import { ApplyDialog, type ApplyJob } from "@/components/site/ApplyDialog";
import { useMemo, useState } from "react";

export const Route = createFileRoute("/careers")({
  head: () => ({
    meta: [
      { title: "Careers | Veritas Global Advisory" },
      { name: "description", content: "Open roles at Veritas Global Advisory in research, risk advisory, policy, consulting, communications and operations." },
      { property: "og:title", content: "Careers | Veritas Global Advisory" },
      { property: "og:description", content: "Open roles at Veritas Global Advisory in research, risk advisory, policy, consulting, communications and operations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "Careers | Veritas Global Advisory" },
      { name: "twitter:description", content: "Open roles at Veritas Global Advisory in research, risk advisory, policy, consulting, communications and operations." },
    ],
  }),
  component: CareersPage,
});

const jobs: ApplyJob[] = [
  { title: "Research Associate", dept: "Research", region: "Europe" },
  { title: "Country Analyst", dept: "Research", region: "Africa" },
  { title: "Political Risk Analyst", dept: "Risk Advisory", region: "Asia-Pacific" },
  { title: "Governance Consultant", dept: "Public Policy", region: "Middle East" },
  { title: "International Business Consultant", dept: "Consulting", region: "Americas" },
  { title: "Communications Officer", dept: "Communications", region: "Europe" },
  { title: "Journalist", dept: "Communications", region: "Americas" },
  { title: "Project Coordinator", dept: "Operations", region: "Europe" },
  { title: "Data Analyst", dept: "Research", region: "Asia-Pacific" },
  { title: "Human Rights Researcher", dept: "Human Rights", region: "Africa" },
];
const departments = ["All Departments", ...Array.from(new Set(jobs.map(j => j.dept)))];
const regions = ["All Regions", ...Array.from(new Set(jobs.map(j => j.region)))];

function CareersPage() {
  const [q, setQ] = useState("");
  const [dept, setDept] = useState("All Departments");
  const [reg, setReg] = useState("All Regions");
  const [active, setActive] = useState<ApplyJob | null>(null);

  const filtered = useMemo(() => jobs.filter(j =>
    (dept === "All Departments" || j.dept === dept) &&
    (reg === "All Regions" || j.region === reg) &&
    (q === "" || j.title.toLowerCase().includes(q.toLowerCase()))
  ), [q, dept, reg]);

  return (
    <>
      <PageHeader
        eyebrow="Careers"
        title="Open roles."
        intro="Choose a role and apply with your CV. Applications go to the careers team."
      />
      <section className="py-10 md:py-14">
        <div className="container-x">
          <div className="grid gap-4 border-b border-ink pb-8 md:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <label htmlFor="careers-search" className="field-label">Search roles</label>
              <input id="careers-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="For example: analyst" className="field" />
            </div>
            <div>
              <label htmlFor="careers-dept" className="field-label">Department</label>
              <select id="careers-dept" value={dept} onChange={(e) => setDept(e.target.value)} className="field">
                {departments.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="careers-region" className="field-label">Region</label>
              <select id="careers-region" value={reg} onChange={(e) => setReg(e.target.value)} className="field">
                {regions.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
          </div>

          <ul className="border-b border-rule">
            {filtered.map((j) => (
              <li key={j.title} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-6 border-t border-rule py-5 first:border-0">
                <div className="min-w-0">
                  <h2 className="font-serif text-[1.5rem] font-medium leading-snug">{j.title}</h2>
                  <p className="dateline mt-1">{j.dept} <span aria-hidden="true">/</span> {j.region}</p>
                </div>
                <button onClick={() => setActive(j)} className="btn-ghost shrink-0 !px-5 !py-2.5">Apply</button>
              </li>
            ))}
          </ul>
          {filtered.length === 0 && <p className="py-16 text-center text-ink-soft">No roles match these filters.</p>}
        </div>
      </section>
      <ApplyDialog job={active} onClose={() => setActive(null)} />
    </>
  );
}
