import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { LanguageBar } from "./LanguageBar";
import { BrandLockup } from "./Logo";

const nav = [
  { to: "/insights", label: "Research" },
  { to: "/services", label: "Services" },
  { to: "/about", label: "About" },
  { to: "/leadership", label: "Leadership" },
  { to: "/talent", label: "Talent network" },
  { to: "/careers", label: "Careers" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function checkAdmin() {
      const { data } = await supabase.auth.getUser();
      const user = data.user;
      if (!user) {
        if (!cancelled) setIsAdmin(false);
        return;
      }
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .limit(1);
      if (!cancelled) setIsAdmin((roles?.length ?? 0) > 0);
    }

    checkAdmin();
    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      checkAdmin();
    });
    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  return (
    <header className="site-header sticky top-0 z-50 bg-background/95 backdrop-blur-sm">
      <div className="border-b border-rule">
        <div className="container-x flex h-9 items-center justify-between gap-4">
          <p className="dateline truncate">Research and advisory <span aria-hidden="true">/</span> Miami, Florida</p>
          <div className="flex items-center gap-4">
            {isAdmin && (
              <Link to="/admin" className="dateline underline underline-offset-4 hover:text-oxblood">
                Inbox
              </Link>
            )}
            <LanguageBar />
          </div>
        </div>
      </div>

      <div className="border-b border-ink">
        <div className="container-x flex h-[4.25rem] items-center justify-between gap-6">
          <BrandLockup onClick={() => setOpen(false)} />

          <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="nav-link text-[14px] font-medium text-ink"
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="-mr-2 px-2 py-2 text-[13px] font-medium uppercase tracking-[0.08em] text-ink lg:hidden"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Main" className="menu-panel border-b border-ink bg-background lg:hidden">
          <ul className="container-x py-2">
            {nav.map((n) => (
              <li key={n.to} className="border-b border-rule last:border-0">
                <Link
                  to={n.to}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline justify-between py-3.5 font-serif text-[1.35rem] leading-tight text-ink"
                  activeProps={{ className: "text-oxblood" }}
                >
                  {n.label}
                  <span aria-hidden="true" className="font-sans text-sm text-ink-soft">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
