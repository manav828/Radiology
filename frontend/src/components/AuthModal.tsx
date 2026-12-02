import React, { useEffect, useState } from "react";
import { Lock, ShieldCheck, X } from "lucide-react";
import { useStudio } from "../context/StudioContext";
import { ApiError, api } from "../services/api";

export const AuthModal: React.FC = () => {
  const { authModalOpen, setAuthModalOpen, login, systemStatus, backendReachable } = useStudio();
  const [username, setUsername] = useState("radiologist");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [devAccounts, setDevAccounts] = useState<
    Array<{ username: string; role: string; label: string }>
  >([]);

  useEffect(() => {
    if (!authModalOpen) return;
    setError(null);
    api
      .getDevAccounts()
      .then((res) => {
        if (res.enabled) setDevAccounts(res.accounts);
        else setDevAccounts([]);
      })
      .catch(() => setDevAccounts([]));
  }, [authModalOpen]);

  useEffect(() => {
    if (!authModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAuthModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [authModalOpen, setAuthModalOpen]);

  if (!authModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(username, password);
    } catch (err) {
      if (err instanceof ApiError) setError(err.detail);
      else setError("Unable to reach authentication server.");
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (uname: string, pwd: string) => {
    setUsername(uname);
    setPassword(pwd);
    setError(null);
    setLoading(true);
    try {
      await login(uname, pwd);
    } catch (err) {
      if (err instanceof ApiError) setError(err.detail);
      else setError("Unable to reach authentication server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#11222D]/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-[#DCE4EA] bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-[#DCE4EA] px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-[#EAF4F4] text-[#0E6F73]">
              <Lock className="h-5 w-5" />
            </span>
            <div>
              <h2 id="auth-modal-title" className="text-base font-semibold text-[#11222D]">
                Clinician Sign-In
              </h2>
              <p className="text-xs text-[#70828F]">
                Authenticate for encrypted library persistence & AI drafting
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            aria-label="Close sign-in modal"
            className="grid h-8 w-8 place-items-center rounded-lg text-[#70828F] hover:bg-[#F5F7F9]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5">
          {!backendReachable && (
            <div className="rounded-lg border border-[#DCE4EA] bg-[#F8FAFB] px-3.5 py-3 text-xs leading-relaxed text-[#485B68]">
              <p className="font-semibold text-[#11222D]">Standalone Presentation Mode</p>
              <p className="mt-1">
                No backend server is connected to this host. All modality workspaces, local template
                uploads (.docx), editing, and Word/PDF exports work directly in your browser. Run{" "}
                <code className="rounded bg-white px-1 py-0.5 font-mono text-[11px]">.\start.ps1</code>{" "}
                locally when you want database login and server features.
              </p>
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-[#FECDCA] bg-[#FEF3F2] px-3.5 py-2.5 text-xs text-[#B42318]">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="login-username" className="block text-xs font-semibold text-[#11222D]">
              Username
            </label>
            <input
              id="login-username"
              type="text"
              required
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#C2CFD8] bg-white px-3.5 py-2.5 text-sm text-[#11222D]"
              placeholder="e.g. radiologist"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-[#11222D]">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-[#C2CFD8] bg-white px-3.5 py-2.5 text-sm text-[#11222D]"
              placeholder="Enter workstation password"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !backendReachable}
            className="min-h-[42px] w-full rounded-lg bg-[#0E6F73] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#0A585C] disabled:opacity-50"
          >
            {loading ? "Authenticating…" : "Sign In"}
          </button>

          {systemStatus?.environment === "development" && devAccounts.length > 0 && (
            <div className="rounded-lg border border-[#DCE4EA] bg-[#F8FAFB] p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#0E6F73]">
                <ShieldCheck className="h-3.5 w-3.5" />
                Local Development Accounts
              </div>
              <p className="mt-1 text-xs text-[#70828F]">
                Single-click sign-in enabled only while environment=development.
              </p>
              <div className="mt-2.5 grid gap-2">
                {devAccounts.map((acc) => (
                  <button
                    key={acc.username}
                    type="button"
                    disabled={loading}
                    onClick={() =>
                      void quickLogin(
                        acc.username,
                        acc.username === "admin" ? "Admin@1234" : "Doctor@1234"
                      )
                    }
                    className="flex items-center justify-between rounded-lg border border-[#DCE4EA] bg-white px-3 py-2 text-left text-xs font-medium text-[#11222D] transition-colors hover:border-[#0E6F73] hover:bg-[#EAF4F4]/50"
                  >
                    <span>{acc.label}</span>
                    <span className="font-mono text-[11px] text-[#0E6F73]">{acc.role}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
