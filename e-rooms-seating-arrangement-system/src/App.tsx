import React, { useState, useEffect } from "react";
import { Layers, Shield, User, GraduationCap, Lock, ArrowRight, BookOpen, Sparkles, CheckCircle } from "lucide-react";
import AdminPortal from "./components/AdminPortal";
import StudentPortal from "./components/StudentPortal";
import FacultyPortal from "./components/FacultyPortal";
import { User as UserType } from "./types";

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserType | null>(() => {
    const saved = localStorage.getItem("erooms_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [role, setRole] = useState<"ADMIN" | "FACULTY" | "STUDENT">("ADMIN");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Sync state to localStorage for session persistence across hot reloads
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("erooms_user", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("erooms_user");
    }
  }, [currentUser]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const payload =
        role === "ADMIN"
          ? { role, username, password }
          : { role, identifier };

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        setCurrentUser(data.user);
      } else {
        setError(data.error || "Authentication failed. Please verify credentials.");
      }
    } catch (err: any) {
      setError("Unable to connect to E-Rooms Server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setUsername("");
    setPassword("");
    setIdentifier("");
    setError(null);
  };

  // Redirect if logged in
  if (currentUser) {
    if (currentUser.role === "ADMIN") {
      return <AdminPortal onLogout={handleLogout} />;
    }
    if (currentUser.role === "STUDENT") {
      return <StudentPortal user={currentUser} onLogout={handleLogout} />;
    }
    if (currentUser.role === "FACULTY") {
      return <FacultyPortal user={currentUser} onLogout={handleLogout} />;
    }
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col justify-between overflow-y-auto font-sans relative">
      {/* Background ambient glowing spheres */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full filter blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full filter blur-[120px] pointer-events-none"></div>

      {/* HEADER LOGO */}
      <header className="max-w-7xl mx-auto w-full px-6 py-6 flex items-center justify-between relative z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500/20 to-emerald-400/10 border border-emerald-500/30 flex items-center justify-center shadow-lg shadow-emerald-500/5">
            <Layers className="w-5.5 h-5.5 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-neutral-100">E-Rooms</h1>
            <p className="text-[10px] text-emerald-400 uppercase tracking-wider font-semibold">Smart Seating Management</p>
          </div>
        </div>
        <span className="text-xs text-neutral-500 font-mono">Academic Session: 2026</span>
      </header>

      {/* HERO SECTION & LOGIN FORM */}
      <main className="max-w-7xl mx-auto w-full px-6 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center py-8 relative z-10">
        {/* LEFT COLUMN: HERO INFORMATION */}
        <div className="lg:col-span-7 space-y-6 lg:pr-12 text-center lg:text-left">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-xs font-semibold text-emerald-400 tracking-wide uppercase">University Seating Solution</span>
          </div>

          <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-neutral-100 leading-tight">
            Smart Examination <br />
            <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
              Seating Allocation
            </span>
          </h2>

          <p className="text-neutral-400 text-base md:text-lg max-w-2xl mx-auto lg:mx-0 leading-relaxed">
            Eliminate manual spreadsheets. E-Rooms dynamically allocates seats, separates students of matching sections to prevent malpractice, optimizes room capacity, and outputs official printable room rosters instantly.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 max-w-lg mx-auto lg:mx-0">
            {[
              { label: "Interleaved Seating", desc: "Anti-malpractice separation" },
              { label: "Live Room Maps", desc: "Interactive seat swaps" },
              { label: "AI Optimization", desc: "Gemini capacity analytics" }
            ].map((f, i) => (
              <div key={i} className="p-4 rounded-xl bg-neutral-900/40 border border-neutral-800/80 text-left">
                <div className="w-5 h-5 rounded bg-emerald-500/15 flex items-center justify-center mb-2">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <h4 className="text-xs font-bold text-neutral-100">{f.label}</h4>
                <p className="text-[10px] text-neutral-400 mt-1">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN: LOGIN PORTLET */}
        <div className="lg:col-span-5 flex justify-center w-full">
          <div className="w-full max-w-md bg-neutral-900/60 backdrop-blur-xl border border-neutral-800 p-8 rounded-2xl shadow-2xl relative">
            <h3 className="text-xl font-bold text-neutral-100 mb-2">Secure Portal Access</h3>
            <p className="text-xs text-neutral-400 mb-6">Select your college role and sign in to get started.</p>

            {/* Role switch tabs */}
            <div className="grid grid-cols-3 gap-2 bg-neutral-950 p-1.5 rounded-xl border border-neutral-850/80 mb-6">
              {[
                { id: "ADMIN", label: "Admin", icon: Shield },
                { id: "FACULTY", label: "Faculty", icon: User },
                { id: "STUDENT", label: "Student", icon: GraduationCap }
              ].map((r) => {
                const Icon = r.icon;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setRole(r.id as any);
                      setError(null);
                    }}
                    className={`flex flex-col items-center justify-center py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                      role === r.id
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : "text-neutral-500 hover:text-neutral-300"
                    }`}
                  >
                    <Icon className="w-4 h-4 mb-1" />
                    <span>{r.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Forms depending on Role */}
            <form onSubmit={handleLogin} className="space-y-4">
              {role === "ADMIN" ? (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs text-neutral-400 font-semibold uppercase">Username</label>
                    <input
                      type="text"
                      required
                      placeholder="Enter username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full px-4 py-2.5 bg-neutral-950 border border-neutral-850 rounded-lg text-sm text-neutral-200 focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs text-neutral-400 font-semibold uppercase">Password</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 absolute right-3 top-3.5 text-neutral-500" />
                      <input
                        type="password"
                        required
                        placeholder="Enter password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-4 pr-10 py-2.5 bg-neutral-950 border border-neutral-850 rounded-lg text-sm text-neutral-200 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-xs text-neutral-400 font-semibold uppercase">
                    {role === "STUDENT" ? "Hall Ticket Number" : "Faculty Staff ID"}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={role === "STUDENT" ? "e.g., 23CS001" : "e.g., FAC001"}
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full px-4 py-2.5 bg-neutral-950 border border-neutral-850 rounded-lg text-sm text-neutral-200 focus:outline-none focus:border-emerald-500 uppercase font-mono"
                  />
                </div>
              )}

              {error && (
                <p className="text-xs text-red-400 font-medium leading-tight">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 mt-6 bg-emerald-500 hover:bg-emerald-600 disabled:bg-neutral-800 disabled:text-neutral-500 text-neutral-950 font-bold rounded-xl text-sm transition-all shadow-lg flex items-center justify-center space-x-2"
              >
                <span>{loading ? "Verifying..." : "Access Portal"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* TEST ACCOUNT PRESETS CHEAT SHEET */}
            <div className="mt-6 pt-6 border-t border-neutral-850 text-[11px] text-neutral-500">
              <span className="font-bold text-neutral-400">Demo Testing Guide:</span>
              <ul className="mt-1.5 space-y-1 list-disc pl-4 font-mono text-[10px]">
                <li><strong className="text-emerald-400">Admin:</strong> User: <span className="text-neutral-300">admin</span> / Pass: <span className="text-neutral-300">admin</span></li>
                <li><strong className="text-emerald-400">Student:</strong> Ticket: <span className="text-neutral-300">23CS001</span> (or 23CS002-23CS010)</li>
                <li><strong className="text-emerald-400">Faculty:</strong> Staff ID: <span className="text-neutral-300">FAC001</span> (or FAC002-FAC005)</li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-neutral-900 bg-neutral-950 py-6 relative z-10">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>© 2026 E-Rooms System. All rights reserved.</p>
          <div className="flex space-x-6">
            <span>Powered by Gemini AI Seating Optimisation</span>
            <span>•</span>
            <span>Secure University Ingress</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
