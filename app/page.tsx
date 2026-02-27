"use client";

import Link from "next/link";
import { Shield, Lock, Fingerprint, Activity, ArrowRight } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <Shield className="w-8 h-8 text-primary" />
          <span className="text-xl font-bold tracking-tight">TrustLayer</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="px-5 py-2 text-sm font-medium text-muted hover:text-foreground rounded-lg transition-colors"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="px-5 py-2.5 text-sm font-semibold text-white bg-primary hover:bg-primary-hover rounded-lg shadow-lg shadow-primary/25 transition-all hover:shadow-primary/40 hover:-translate-y-0.5"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="max-w-7xl mx-auto px-8 pt-20 pb-32">
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-light text-primary text-sm font-medium mb-6">
            <Lock className="w-3.5 h-3.5" />
            Zero-Trust Security Platform
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight leading-tight mb-6">
            Authentication built on{" "}
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              zero-trust
            </span>{" "}
            principles
          </h1>
          <p className="text-lg text-muted max-w-2xl mx-auto mb-10 leading-relaxed">
            Continuous verification, context-aware access decisions, short-lived
            credentials, and complete auditability — all in a lightweight,
            self-hostable platform.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 px-7 py-3 text-white bg-primary hover:bg-primary-hover rounded-xl font-semibold shadow-lg shadow-primary/25 transition-all hover:shadow-primary/40 hover:-translate-y-0.5"
            >
              Start Building
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-7 py-3 border border-card-border rounded-xl font-semibold hover:bg-muted-bg transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-24">
          {[
            {
              icon: Lock,
              title: "Argon2id Hashing",
              desc: "Military-grade password hashing with timing-safe comparisons and brute-force resistance.",
              color: "text-primary",
              bg: "bg-primary-light",
            },
            {
              icon: Fingerprint,
              title: "Device Trust",
              desc: "Device fingerprinting, session binding, and automatic detection of new or risky devices.",
              color: "text-secondary",
              bg: "bg-blue-50 dark:bg-blue-950/30",
            },
            {
              icon: Activity,
              title: "Session Security",
              desc: "Short-lived JWTs, rotating refresh tokens, HTTP-only secure cookies, and session revocation.",
              color: "text-success",
              bg: "bg-green-50 dark:bg-green-950/30",
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="group p-6 rounded-2xl border border-card-border bg-card hover:shadow-xl hover:shadow-primary/5 transition-all hover:-translate-y-1"
            >
              <div
                className={`inline-flex p-3 rounded-xl ${feature.bg} mb-4`}
              >
                <feature.icon className={`w-6 h-6 ${feature.color}`} />
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted text-sm leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-card-border py-8 text-center text-sm text-muted">
        <p>TrustLayer — Zero-Trust Authentication Platform</p>
      </footer>
    </div>
  );
}
