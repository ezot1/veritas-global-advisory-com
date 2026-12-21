import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteHeader } from "../components/site/SiteHeader";
import { SiteFooter } from "../components/site/SiteFooter";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <div className="flex-1 grid place-items-center px-6 py-32">
        <div className="max-w-md text-center">
          <span className="eyebrow">Error 404</span>
          <h1 className="display-2 mt-5">Page not found</h1>
          <p className="mt-4 text-muted-foreground">
            This address does not match a page on the site. It may have moved.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/" className="btn-primary">Go to the homepage</Link>
            <Link to="/insights" className="btn-ghost">Browse research</Link>
          </div>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error instanceof Error ? error : new Error(String(error)), {
      boundary: "tanstack_root_error_component",
    });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <span className="eyebrow">Unexpected error</span>
        <h1 className="display-2 mt-5">This page didn't load</h1>
        <p className="mt-4 text-muted-foreground">Something went wrong. Try refreshing or head home.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button onClick={() => { router.invalidate(); reset(); }} className="btn-primary">Try again</button>
          <a href="/" className="btn-ghost">Go home</a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "google-site-verification", content: "3W66KALsx55-F4K1Xjh6gy7VDu-r7dmBik4_t-aXUmI" },
      { title: "Veritas Global Advisory | Research and advisory" },
      {
        name: "description",
        content:
          "Veritas Global Advisory is a consulting, research and advisory firm based in Miami. Read sourced briefings on politics, trade, security and governance.",
      },
      { name: "author", content: "Veritas Global Advisory" },
      { property: "og:title", content: "Veritas Global Advisory | Research and advisory" },
      { property: "og:description", content: "Sourced research briefings and advisory work on politics, trade, security and governance, from a firm based in Miami." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Veritas Global Advisory | Research and advisory" },
      { name: "twitter:description", content: "Sourced research briefings and advisory work on politics, trade, security and governance, from a firm based in Miami." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/3dfd51f1-c7bc-4b9c-8c93-1b81834a9127/id-preview-bed15bdc--18aef884-42a4-462a-8a37-0da9db485681.lovable.app-1781689847790.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/3dfd51f1-c7bc-4b9c-8c93-1b81834a9127/id-preview-bed15bdc--18aef884-42a4-462a-8a37-0da9db485681.lovable.app-1781689847790.png" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "apple-touch-icon", href: "/favicon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400&display=swap",
      },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Veritas Global Advisory",
          url: "https://veritasglobaladvisory.org",
          logo: "https://veritasglobaladvisory.org/favicon.png",
          description: "Consulting, research and advisory firm based in Miami, Florida.",
          sameAs: [],
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "Veritas Global Advisory",
          url: "https://veritasglobaladvisory.org",
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="flex-1">
          <Outlet />
        </main>
        <SiteFooter />
      </div>
    </QueryClientProvider>
  );
}
