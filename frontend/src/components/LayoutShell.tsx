import React, { useState } from "react";
import {
  ChevronRight,
  Database,
  FileCheck2,
  FolderCog,
  Home,
  Layers,
  LogIn,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Upload,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { MODALITY_BY_ID, MODALITIES, slugFromModality } from "../data/modalities";
import { useStudio } from "../context/StudioContext";
import { getSidebarCollapsed, setSidebarCollapsed } from "../utils/storage";
import { AuthModal } from "./AuthModal";
import { BrandMark, ModalityIcon } from "./ModalityIcon";

interface LayoutShellProps {
  pageTitle: string;
  children: React.ReactNode;
}

export const LayoutShell: React.FC<LayoutShellProps> = ({ pageTitle, children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    selectedModality,
    user,
    setAuthModalOpen,
    logout,
    backendReachable,
    systemStatus,
    currentToast,
  } = useStudio();

  const [collapsed, setCollapsed] = useState<boolean>(() => getSidebarCollapsed());
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    setSidebarCollapsed(next);
  };

  const go = (to: string) => {
    setMobileOpen(false);
    navigate(to);
  };

  const isActive = (path: string, exact = false) => {
    if (exact) return location.pathname === path;
    return location.pathname === path || location.pathname.startsWith(path + "/");
  };

  const isStorageTab = location.pathname === "/settings" && location.search.includes("tab=storage");
  const isGeneralSettings = location.pathname === "/settings" && !isStorageTab;

  const navItemClass = (active: boolean) =>
    `group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors ${
      active
        ? "bg-[#EAF4F4] text-[#0E6F73] font-semibold"
        : "text-[#485B68] hover:bg-[#F5F7F9] hover:text-[#11222D]"
    }`;

  const SidebarContent = (
    <div className="flex h-full flex-col bg-white">
      {/* Brand */}
      <div className="flex h-16 items-center justify-between border-b border-[#DCE4EA] px-3.5">
        <button
          type="button"
          onClick={() => go("/")}
          className="flex min-w-0 items-center gap-2.5 text-left"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#0E6F73] text-white shadow-xs">
            <BrandMark className="h-5 w-5" />
          </span>
          {!collapsed && (
            <span className="min-w-0">
              <strong className="block truncate text-sm font-bold tracking-tight text-[#11222D]">
                Report Studio
              </strong>
              <small className="block truncate text-[10px] font-semibold uppercase tracking-wider text-[#70828F]">
                Radiology Desk
              </small>
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden h-8 w-8 shrink-0 place-items-center rounded-lg text-[#70828F] hover:bg-[#F5F7F9] hover:text-[#11222D] lg:grid"
        >
          {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="grid h-8 w-8 place-items-center rounded-lg text-[#70828F] hover:bg-[#F5F7F9] lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation Sections */}
      <nav aria-label="Primary navigation" className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4">
        <div>
          {!collapsed && (
            <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[#70828F]">
              Workspace
            </p>
          )}
          <button
            type="button"
            onClick={() => go("/")}
            title="Home"
            className={navItemClass(location.pathname === "/")}
          >
            <Home className="h-[18px] w-[18px] shrink-0" />
            {!collapsed && <span>Home</span>}
          </button>
        </div>

        <div>
          {!collapsed && (
            <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[#70828F]">
              Modalities
            </p>
          )}
          <div className="space-y-1">
            {MODALITIES.map((m) => {
              const active =
                isActive(`/${m.slug}`) ||
                (selectedModality === m.id && location.pathname.startsWith(`/${m.slug}`));
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => go(`/${m.slug}`)}
                  title={m.name}
                  className={navItemClass(active)}
                >
                  <ModalityIcon modality={m.id} className="h-[18px] w-[18px] shrink-0" />
                  {!collapsed && (
                    <span className="flex flex-1 items-center justify-between">
                      <span>{m.name}</span>
                      {selectedModality === m.id && (
                        <span className="h-1.5 w-1.5 rounded-full bg-[#0E6F73]" title="Selected" />
                      )}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          {!collapsed && (
            <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[#70828F]">
              Templates & Library
            </p>
          )}
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => go("/normal-templates")}
              title="Normal Templates"
              className={navItemClass(
                isActive("/normal-templates", true) || location.pathname.endsWith("/normal")
              )}
            >
              <FileCheck2 className="h-[18px] w-[18px] shrink-0" />
              {!collapsed && <span>Normal Templates</span>}
            </button>
            <button
              type="button"
              onClick={() => go("/positive-presets")}
              title="Positive Presets"
              className={navItemClass(
                isActive("/positive-presets", true) || location.pathname.endsWith("/presets")
              )}
            >
              <Layers className="h-[18px] w-[18px] shrink-0" />
              {!collapsed && <span>Positive Presets</span>}
            </button>
            <button
              type="button"
              onClick={() => go("/library/upload")}
              title="Add / Upload Presets"
              className={navItemClass(isActive("/library/upload", true))}
            >
              <Upload className="h-[18px] w-[18px] shrink-0" />
              {!collapsed && <span>Add / Upload Presets</span>}
            </button>
            <button
              type="button"
              onClick={() => go("/library/manage")}
              title="Manage Templates"
              className={navItemClass(isActive("/library/manage", true))}
            >
              <FolderCog className="h-[18px] w-[18px] shrink-0" />
              {!collapsed && <span>Manage Templates</span>}
            </button>
          </div>
        </div>

        <div>
          {!collapsed && (
            <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[#70828F]">
              System
            </p>
          )}
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => go("/settings?tab=storage")}
              title="Storage"
              className={navItemClass(isStorageTab)}
            >
              <Database className="h-[18px] w-[18px] shrink-0" />
              {!collapsed && <span>Storage</span>}
            </button>
            <button
              type="button"
              onClick={() => go("/settings")}
              title="Settings"
              className={navItemClass(isGeneralSettings)}
            >
              <Settings className="h-[18px] w-[18px] shrink-0" />
              {!collapsed && <span>Settings</span>}
            </button>
          </div>
        </div>
      </nav>

      {/* Footer Connection Indicator */}
      <div className="border-t border-[#DCE4EA] p-3">
        {!collapsed ? (
          <div className="rounded-lg border border-[#DCE4EA] bg-[#F8FAFB] px-3 py-2.5 text-[11px]">
            <div className="flex items-center gap-2 font-semibold text-[#11222D]">
              <span
                className={`h-2 w-2 rounded-full ${
                  backendReachable && user
                    ? "bg-[#0F766E]"
                    : backendReachable
                      ? "bg-[#D97706]"
                      : "bg-[#70828F]"
                }`}
              />
              <span>
                {backendReachable && user
                  ? "Backend Authenticated"
                  : backendReachable
                    ? "Local Mode (Sign in)"
                    : "Local Browser Mode"}
              </span>
            </div>
            <p className="mt-1 text-[#70828F]">
              {systemStatus?.ai_configured
                ? `AI Ready (${systemStatus.ai_model})`
                : "AI Engine: Not configured"}
            </p>
          </div>
        ) : (
          <div
            className="flex justify-center"
            title={backendReachable ? "Backend reachable" : "Offline local mode"}
          >
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                backendReachable && user ? "bg-[#0F766E]" : "bg-[#D97706]"
              }`}
            />
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F7F9] text-[#11222D]">
      <div className="flex min-h-screen">
        {/* Desktop Collapsible Sidebar */}
        <aside
          className={`no-print hidden shrink-0 border-r border-[#DCE4EA] bg-white transition-[width] duration-200 lg:sticky lg:top-0 lg:block lg:h-screen ${
            collapsed ? "w-[74px]" : "w-[256px]"
          }`}
        >
          {SidebarContent}
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="no-print fixed inset-0 z-40 flex lg:hidden">
            <div
              className="fixed inset-0 bg-[#11222D]/40"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative z-10 h-full w-[264px] border-r border-[#DCE4EA] bg-white shadow-2xl">
              {SidebarContent}
            </aside>
          </div>
        )}

        {/* Main Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Bar */}
          <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#DCE4EA] bg-white/95 px-4 backdrop-blur-xs sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-[#DCE4EA] bg-white text-[#11222D] hover:bg-[#F5F7F9] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-xs sm:text-sm">
                <button
                  type="button"
                  onClick={() => go("/")}
                  className="font-medium text-[#70828F] hover:text-[#0E6F73]"
                >
                  Workspace
                </button>
                {selectedModality &&
                  location.pathname.startsWith(`/${slugFromModality(selectedModality)}`) &&
                  pageTitle !== MODALITY_BY_ID[selectedModality].name && (
                    <>
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#C2CFD8]" />
                      <button
                        type="button"
                        onClick={() => go(`/${slugFromModality(selectedModality)}`)}
                        className="truncate font-medium text-[#70828F] hover:text-[#0E6F73]"
                      >
                        {MODALITY_BY_ID[selectedModality].name}
                      </button>
                    </>
                  )}
                {location.pathname !== "/" && (
                  <>
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#C2CFD8]" />
                    <span className="truncate font-semibold text-[#11222D]">{pageTitle}</span>
                  </>
                )}
              </nav>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              {selectedModality && (
                <button
                  type="button"
                  onClick={() => go(`/${slugFromModality(selectedModality)}`)}
                  className="hidden items-center gap-1.5 rounded-full border border-[#DCE4EA] bg-[#EAF4F4]/60 px-3 py-1 text-xs font-semibold text-[#0E6F73] sm:inline-flex"
                  title="Remembered active modality"
                >
                  <span className="font-mono">{MODALITY_BY_ID[selectedModality].code}</span>
                  <span>{MODALITY_BY_ID[selectedModality].name}</span>
                </button>
              )}

              <span
                className="hidden items-center gap-1.5 rounded-full border border-[#DCE4EA] bg-[#F8FAFB] px-2.5 py-1 text-[11px] font-medium text-[#485B68] md:inline-flex"
                title={backendReachable ? "Connected to FastAPI backend" : "Offline local mode"}
              >
                {backendReachable ? (
                  <Wifi className="h-3.5 w-3.5 text-[#0F766E]" />
                ) : (
                  <WifiOff className="h-3.5 w-3.5 text-[#9A6312]" />
                )}
                <span>{backendReachable ? "Server Ready" : "Local Browser Mode"}</span>
              </span>

              {user ? (
                <div className="flex items-center gap-2">
                  <div className="hidden text-right sm:block">
                    <p className="text-xs font-semibold text-[#11222D]">{user.full_name}</p>
                    <p className="font-mono text-[10px] uppercase text-[#0E6F73]">{user.role}</p>
                  </div>
                  <button
                    type="button"
                    onClick={logout}
                    title="Sign out"
                    aria-label="Sign out"
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#DCE4EA] bg-white px-2.5 text-xs font-medium text-[#485B68] hover:bg-[#F5F7F9] hover:text-[#11222D]"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Sign Out</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#0E6F73] bg-[#EAF4F4] px-3 text-xs font-semibold text-[#0E6F73] transition-colors hover:bg-[#dceeed]"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>Clinician Sign-In</span>
                </button>
              )}
            </div>
          </header>

          {/* Main Workspace Canvas */}
          <main className="mx-auto w-full max-w-[1220px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </main>
        </div>
      </div>

      {/* Global Sign-In Modal */}
      <AuthModal />

      {/* Toast Notification */}
      {currentToast && (
        <div
          role="status"
          aria-live="polite"
          className={`no-print fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${
            currentToast.tone === "error"
              ? "border-[#FECDCA] bg-[#FEF3F2] text-[#B42318]"
              : currentToast.tone === "warn"
                ? "border-[#F1E2BE] bg-[#FFFBEB] text-[#9A6312]"
                : currentToast.tone === "success"
                  ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#0F766E]"
                  : "border-[#1E3B46] bg-[#11222D] text-white"
          }`}
        >
          <span>{currentToast.text}</span>
        </div>
      )}
    </div>
  );
};
