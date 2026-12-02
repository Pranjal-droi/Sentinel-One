import {
  createFileRoute,
  useNavigate,
  useRouter,
} from "@tanstack/react-router";
import { useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  ShieldCheck,
  Eye,
  EyeOff,
  Loader2,
  Fingerprint,
  Lock,
  Mail,
  ArrowRight,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sign in · Sentinel One SOC" },
      {
        name: "description",
        content:
          "Secure access to the Sentinel One Cyber Security Operations Center.",
      },
      { property: "og:title", content: "Sign in · Sentinel One SOC" },
      {
        property: "og:description",
        content:
          "Secure access to the Sentinel One Cyber Security Operations Center.",
      },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("");
    setLoading(true);

    try {
      const { error } =
        await getSupabaseBrowserClient().auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (error) {
        setErrorMessage(
          error.message === "Invalid login credentials"
            ? "Invalid email or password. Please try again."
            : error.message,
        );
        return;
      }

      await router.invalidate();
      await navigate({ to: "/dashboard" });
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to sign in. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative grid min-h-screen overflow-hidden bg-background text-foreground lg:grid-cols-2">
      {/* Animated cyber background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 grid-bg opacity-40" />
        <div className="absolute -left-40 top-1/4 h-96 w-96 rounded-full bg-violet-600/20 blur-[120px]" />
        <div className="absolute -right-40 bottom-0 h-96 w-96 rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-500/50 to-transparent" />
      </div>

      {/* Left · Brand */}
      <div className="relative z-10 hidden flex-col justify-between p-12 lg:flex">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl gradient-brand shadow-lg shadow-violet-500/40">
            <ShieldCheck className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="font-display text-lg font-semibold tracking-tight">
              Sentinel One
            </div>
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
              Secure Access Management
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 text-[11px] uppercase tracking-widest text-muted-foreground backdrop-blur">
            <span className="h-1.5 w-1.5 animate-[pulse-dot_1.6s_ease-in-out_infinite] rounded-full bg-emerald-400" />
            SOC · Live · v2.6.1
          </div>
          <h1 className="max-w-lg font-display text-5xl font-semibold leading-[1.05] tracking-tight">
            The <span className="text-gradient-brand">command center</span> for
            physical access security.
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            Monitor RFID authentication across every ESP32 reader in real time.
            Detect anomalies, correlate threats, and enforce zero-trust policies
            from a single enterprise console.
          </p>
          <div className="grid max-w-md grid-cols-3 gap-3">
            {[
              { k: "24/7", v: "SOC uptime" },
              { k: "< 250ms", v: "Auth latency" },
              { k: "AES-256", v: "Encryption" },
            ].map((s) => (
              <div
                key={s.k}
                className="rounded-xl border border-border bg-card/40 p-3 backdrop-blur"
              >
                <div className="font-display text-lg font-semibold">{s.k}</div>
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                  {s.v}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="text-xs text-muted-foreground">
          © 2026 Sentinel One Systems · SOC 2 Type II · ISO 27001
        </div>
      </div>

      {/* Right · Form */}
      <div className="relative z-10 flex items-center justify-center p-6 lg:p-12">
        <form
          onSubmit={submit}
          className="w-full max-w-md rounded-3xl border border-border bg-card/70 p-8 shadow-2xl shadow-violet-950/40 backdrop-blur-2xl"
        >
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="grid h-10 w-10 place-items-center rounded-xl gradient-brand">
              <ShieldCheck className="h-5 w-5 text-white" />
            </div>
            <div className="font-display text-lg font-semibold">
              Sentinel One
            </div>
          </div>

          <div className="mb-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-widest text-violet-300">
              <Fingerprint className="h-3 w-3" /> Administrator Access
            </div>
            <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight">
              Sign in to SOC
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Authenticate to access the command console.
            </p>
          </div>

          <div className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Email
              </span>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-background/60 pl-10 pr-3 text-sm outline-none transition-colors focus:border-violet-500/60"
                />
              </div>
            </label>

            <label className="block">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Password
                </span>
                <button
                  type="button"
                  className="text-xs text-violet-300 hover:text-violet-200"
                >
                  Forgot?
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type={show ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-background/60 pl-10 pr-10 text-sm outline-none transition-colors focus:border-violet-500/60"
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {show ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </label>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-4 w-4 rounded border-border bg-background accent-violet-500"
              />
              Keep me signed in on this device
            </label>

            <button
              type="submit"
              disabled={loading}
              className="group flex h-11 w-full items-center justify-center gap-2 rounded-xl gradient-brand text-sm font-semibold text-white shadow-lg shadow-violet-500/30 transition-transform hover:-translate-y-0.5 disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Authenticating…
                </>
              ) : (
                <>
                  Sign in securely{" "}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>

            {errorMessage ? (
              <p role="alert" className="text-sm text-rose-400">
                {errorMessage}
              </p>
            ) : null}

            <div className="flex items-center gap-2 pt-2 text-[11px] text-muted-foreground">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Protected by MFA · session bound to device fingerprint
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
