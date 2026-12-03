"use client";

import { useCallback, useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type Profile = {
  id: number;
  name: string;
  email: string;
  organization_id: number;
  organization_name: string;
  role: string;
};

async function fetchProfile(accessToken: string): Promise<Profile> {
  const response = await fetch(`${API}/api/auth/me`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error("Unable to load your profile");
  }

  return response.json();
}

export default function Home() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [token, setToken] = useState("");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const loadProfile = useCallback(async (accessToken: string) => {
    const data = await fetchProfile(accessToken);
    setProfile(data);
    setToken(accessToken);
  }, []);

  useEffect(() => {
    const savedToken = localStorage.getItem("exportflow_token");
    let active = true;

    if (savedToken) {
      fetchProfile(savedToken)
        .then((data) => {
          if (active) {
            setProfile(data);
            setToken(savedToken);
          }
        })
        .catch(() => {
          localStorage.removeItem("exportflow_token");
        });
    }

    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const endpoint =
        mode === "register" ? "/api/auth/register" : "/api/auth/login";

      const body =
        mode === "register"
          ? { name, company_name: company, email, password }
          : { email, password };

      const response = await fetch(`${API}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Something went wrong");
      }

      localStorage.setItem("exportflow_token", data.access_token);
      await loadProfile(data.access_token);
      setMessage("Welcome to ExportFlow AI!");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Request failed",
      );
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem("exportflow_token");
    setToken("");
    setProfile(null);
    setPassword("");
    setMessage("");
  }

  if (profile && token) {
    return (
      <div className="min-h-screen bg-slate-50 md:flex">
        <aside className="w-full bg-[#10243A] p-6 text-white md:min-h-screen md:w-64">
          <h1 className="text-2xl font-bold">
            ExportFlow<span className="text-teal-400"> AI</span>
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Export management platform
          </p>

          <nav className="mt-10 space-y-3 text-sm">
            {[
              "Dashboard",
              "Buyers",
              "Products",
              "Export Orders",
              "Shipments",
              "Documents",
              "Finance",
              "Compliance",
              "AI Assistant",
            ].map((item) => (
              <div
                key={item}
                className={`rounded-lg px-4 py-3 ${
                  item === "Dashboard"
                    ? "bg-teal-600 text-white"
                    : "text-slate-300 hover:bg-slate-700"
                }`}
              >
                {item}
              </div>
            ))}
          </nav>

          <button
            onClick={logout}
            className="mt-10 rounded-lg border border-slate-600 px-4 py-2 text-sm"
          >
            Sign out
          </button>
        </aside>

        <main className="flex-1 p-6 md:p-10">
          <header className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm text-slate-500">
                ExportFlow AI / Dashboard
              </p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                Welcome, {profile.name}
              </h2>
              <p className="mt-1 text-slate-500">
                {profile.organization_name}
              </p>
            </div>

            <div className="rounded-xl bg-white px-4 py-3 shadow-sm">
              <p className="text-xs text-slate-500">Account role</p>
              <p className="font-semibold text-slate-800">{profile.role}</p>
            </div>
          </header>

          <section className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ["Total Export Orders", "0", "Start managing orders"],
              ["Active Shipments", "0", "Track your shipments"],
              ["Pending Payments", "₹0", "Monitor receivables"],
              ["Total Buyers", "0", "Build buyer relationships"],
            ].map(([title, value, description]) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <p className="text-sm text-slate-500">{title}</p>
                <p className="mt-3 text-3xl font-bold text-[#10243A]">
                  {value}
                </p>
                <p className="mt-2 text-xs text-teal-700">{description}</p>
              </div>
            ))}
          </section>

          <section className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="text-lg font-bold text-slate-900">
                Getting started
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Your export management workspace is ready.
              </p>
              <div className="mt-6 space-y-4 text-sm text-slate-700">
                <p>01. Add your first international buyer</p>
                <p>02. Create your product catalogue</p>
                <p>03. Register your first export order</p>
                <p>04. Manage your shipment documents</p>
              </div>
            </div>

            <div className="rounded-2xl bg-[#10243A] p-6 text-white">
              <p className="text-sm font-semibold text-teal-300">
                EXPORTFLOW AI
              </p>
              <h3 className="mt-4 text-2xl font-bold">
                Smarter export operations start here.
              </h3>
              <p className="mt-3 text-sm leading-6 text-slate-300">
                Manage international buyers, export orders, documents and
                shipments from one platform.
              </p>
              <div className="mt-6 inline-block rounded-lg bg-teal-500 px-4 py-2 text-sm font-semibold">
                Your workspace is active
              </div>
            </div>
          </section>
        </main>
      </div>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-5 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-2">
        <section className="flex flex-col justify-between bg-[#10243A] p-10 text-white">
          <div>
            <h1 className="text-3xl font-bold">
              ExportFlow<span className="text-teal-400"> AI</span>
            </h1>
            <p className="mt-2 text-sm text-slate-400">
              AI-powered Export Management Platform
            </p>
          </div>

          <div className="my-12">
            <p className="text-sm font-semibold uppercase tracking-widest text-teal-400">
              Simplify global trade
            </p>
            <h2 className="mt-5 text-4xl font-bold leading-tight">
              Your entire export business, in one place.
            </h2>
            <p className="mt-5 leading-7 text-slate-300">
              Manage international buyers, export orders, documentation,
              shipments and payments with intelligent automation.
            </p>
          </div>

          <p className="text-xs text-slate-400">
            © 2026 ExportFlow AI. All rights reserved.
          </p>
        </section>

        <section className="p-8 md:p-12">
          <h2 className="text-2xl font-bold text-slate-900">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {mode === "login"
              ? "Sign in to your export workspace."
              : "Register your company to get started."}
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {mode === "register" && (
              <>
                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Your name
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-teal-500"
                    placeholder="Enter your name"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Company name
                  </label>
                  <input
                    required
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-teal-500"
                    placeholder="Your export company"
                  />
                </div>
              </>
            )}

            <div>
              <label className="text-sm font-medium text-slate-700">
                Email address
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-teal-500"
                placeholder="you@company.com"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-slate-700">
                Password
              </label>
              <input
                required
                type="password"
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none focus:border-teal-500"
                placeholder="Minimum 8 characters"
              />
            </div>

            {message && (
              <p className="rounded-lg bg-slate-100 p-3 text-sm text-slate-700">
                {message}
              </p>
            )}

            <button
              disabled={loading}
              className="w-full rounded-xl bg-teal-600 py-3 font-semibold text-white transition hover:bg-teal-700 disabled:opacity-50"
            >
              {loading
                ? "Please wait..."
                : mode === "login"
                  ? "Sign in"
                  : "Create company account"}
            </button>
          </form>

          <p className="mt-7 text-center text-sm text-slate-600">
            {mode === "login"
              ? "New to ExportFlow AI?"
              : "Already have an account?"}
            <button
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setMessage("");
              }}
              className="ml-2 font-semibold text-teal-700"
            >
              {mode === "login" ? "Create account" : "Sign in"}
            </button>
          </p>
        </section>
      </div>
    </main>
  );
}
