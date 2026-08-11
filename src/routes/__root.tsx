import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="grid min-h-screen place-items-center bg-background px-4">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-6 grid h-14 w-14 place-items-center rounded-2xl gradient-brand shadow-lg shadow-violet-500/30">
          <span className="font-display text-xl font-bold text-white">404</span>
        </div>
        <h2 className="font-display text-2xl font-semibold">Route not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you requested is outside this SOC console.
        </p>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex items-center justify-center rounded-xl gradient-brand px-4 py-2 text-sm font-medium text-white shadow-lg shadow-violet-500/30"
        >
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div className="grid min-h-screen place-items-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-xl font-semibold">
          Console failed to load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          A telemetry channel raised an exception.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="rounded-xl gradient-brand px-4 py-2 text-sm font-medium text-white"
          >
            Retry
          </button>
          <a
            href="/"
            className="rounded-xl border border-border bg-card px-4 py-2 text-sm font-medium"
          >
            Sign in
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    head: () => ({
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { title: "Sentinel One · Secure Smart Access Management" },
        {
          name: "description",
          content:
            "Enterprise Cyber Security Operations Center for IoT-enabled RFID access control, live monitoring, threat analytics, and centralized administration.",
        },
        {
          property: "og:title",
          content: "Sentinel One · Secure Smart Access Management",
        },
        {
          property: "og:description",
          content:
            "Enterprise SOC console for RFID access control, threat visualization, and audit.",
        },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
          crossOrigin: "anonymous",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Manrope:wght@500;600;700;800&display=swap",
        },
        { rel: "stylesheet", href: appCss },
        { rel: "icon", href: "Sentinelone.ico", type: "image/x-icon" },
      ],
    }),
    shellComponent: RootShell,
    component: RootComponent,
    notFoundComponent: NotFoundComponent,
    errorComponent: ErrorComponent,
  },
);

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
      <Outlet />
    </QueryClientProvider>
  );
}
