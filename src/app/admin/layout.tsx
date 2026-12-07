"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AdminRoleGate } from "@/components/auth/admin-role-gate";
import { ImxLogo } from "@/components/brand";
import { UniversalSearch } from "@/components/crm/universal-search";
import { useLogout } from "@/hooks/use-logout";
import { useAuthStore } from "@/store/authStore";
import { useUIStore } from "@/store";
import {
  LayoutDashboard,
  MessageSquare,
  Settings,
  LogOut,
  Bell,
  Menu,
  X,
  User,
  ListChecks,
  Building2,
  Store,
  ClipboardList,
  Receipt,
  BookOpen,
  Activity,
  Share2,
  Users,
  Shield,
  Layers,
  Mail,
  Zap,
  Globe,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

function isSidebarActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

type SidebarItem = {
  name: string;
  icon: React.ComponentType<{ size?: number; className?: string; strokeWidth?: number }>;
  href: string;
  badge?: string;
  badgeColor?: string;
};

type SidebarSection = {
  title: string;
  items: SidebarItem[];
};

const sidebarSections: SidebarSection[] = [
  {
    title: "Core & CMS",
    items: [
      { name: "Dashboard", icon: LayoutDashboard, href: "/admin" },
      {
        name: "Services",
        icon: Layers,
        href: "/admin/services",
        badge: "CMS",
        badgeColor: "bg-blue-500/20 text-blue-300 border-blue-500/30",
      },
    ],
  },
  {
    title: "Operations",
    items: [
      { name: "Surveys", icon: ClipboardList, href: "/admin/surveys" },
      { name: "Survey Providers", icon: Building2, href: "/admin/companies" },
      {
        name: "SurveySherpa",
        icon: Zap,
        href: "/admin/surveysherpa",
        badge: "API",
        badgeColor: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
      },
      {
        name: "GoWebSurveys",
        icon: Globe,
        href: "/admin/gowebsurveys",
        badge: "API",
        badgeColor: "bg-blue-500/20 text-blue-300 border-blue-500/30",
      },
      { name: "Vendors", icon: Store, href: "/admin/vendors" },
      { name: "Vendor Allocations", icon: Share2, href: "/admin/vendor-allocations" },
    ],
  },
  {
    title: "Panel & Data",
    items: [
      { name: "Panel Users", icon: User, href: "/admin/users" },
      { name: "Team & Admins", icon: Users, href: "/admin/team" },
      { name: "Survey Respondents", icon: Users, href: "/admin/survey-respondents" },
      { name: "Respondent Analytics", icon: Activity, href: "/admin/respondent-analytics" },
      { name: "Export Center", icon: Share2, href: "/admin/respondent-exports" },
      { name: "Prescreening", icon: ListChecks, href: "/admin/prescreen" },
      { name: "Panel Book", icon: BookOpen, href: "/admin/panel-book" },
    ],
  },
  {
    title: "System & Billing",
    items: [
      { name: "Company Payments", icon: Receipt, href: "/admin/company-payments" },
      { name: "Queries", icon: MessageSquare, href: "/admin/queries" },
      { name: "Security Logs", icon: Shield, href: "/admin/security-logs" },
      { name: "Email Delivery", icon: Mail, href: "/admin/email" },
      { name: "Settings", icon: Settings, href: "/admin/settings" },
    ],
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const isSidebarOpen = useUIStore((s) => s.adminSidebarExpanded);
  const setAdminSidebarExpanded = useUIStore((s) => s.setAdminSidebarExpanded);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();

  return (
    <AdminRoleGate>
      <div className="h-screen bg-gray-50 flex overflow-hidden">
        {/* Desktop Sidebar */}
        <aside
          className={`hidden lg:flex flex-col bg-[#080F1D] text-slate-200 transition-all duration-300 border-r border-slate-800/80 shadow-2xl min-h-0 relative select-none ${
            isSidebarOpen ? "w-64" : "w-20"
          }`}
        >
          {/* Subtle Ambient Radial Glow */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-brand-primary/15 via-blue-600/5 to-transparent blur-xl" />

          {/* Sidebar Top Header */}
          <div className="p-4 flex items-center justify-between min-h-[4.75rem] border-b border-slate-800/80 bg-[#0A1325]/80 backdrop-blur-md relative z-10">
            {isSidebarOpen ? (
              <>
                <ImxLogo href="/admin" size="sm" surface="dark" />
                <span className="inline-flex items-center gap-1.5 text-[9px] font-black tracking-widest text-emerald-400 bg-emerald-950/80 border border-emerald-500/30 px-2 py-0.5 rounded-full uppercase shadow-2xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Console
                </span>
              </>
            ) : (
              <ImxLogo href="/admin" size="xs" surface="dark" className="mx-auto" />
            )}
          </div>

          {/* Navigation Menu */}
          <nav className="flex-1 min-h-0 overflow-y-auto px-3 py-4 space-y-4 relative z-10 scrollbar-thin scrollbar-thumb-slate-800">
            {sidebarSections.map((section, sIdx) => (
              <div key={section.title} className="space-y-1">
                {isSidebarOpen ? (
                  <div className="px-3 pt-2 pb-1 flex items-center justify-between text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 select-none">
                    <span>{section.title}</span>
                  </div>
                ) : (
                  sIdx > 0 && <div className="my-2 mx-auto w-6 h-px bg-slate-800/80" />
                )}

                {section.items.map((link) => {
                  const isActive = isSidebarActive(pathname, link.href);
                  const Icon = link.icon;

                  if (!isSidebarOpen) {
                    return (
                      <Link
                        key={link.name}
                        href={link.href}
                        title={link.name}
                        className={`flex items-center justify-center w-11 h-11 mx-auto rounded-xl transition-all duration-200 group relative ${
                          isActive
                            ? "bg-gradient-to-br from-brand-primary to-indigo-600 text-white shadow-lg shadow-brand-primary/30 border border-white/20"
                            : "text-slate-400 hover:text-white hover:bg-slate-800/60 border border-transparent hover:border-slate-700/50"
                        }`}
                      >
                        {isActive && (
                          <span className="absolute -left-1.5 top-1/2 -translate-y-1/2 w-1.5 h-4 bg-brand-light rounded-r-full shadow-sm" />
                        )}
                        <Icon
                          size={19}
                          className={
                            isActive
                              ? "text-white"
                              : "text-slate-400 group-hover:text-blue-400 group-hover:scale-110 transition-transform duration-200"
                          }
                        />
                      </Link>
                    );
                  }

                  return (
                    <Link
                      key={link.name}
                      href={link.href}
                      className={`flex items-center justify-between px-3.5 py-2 rounded-xl transition-all duration-200 group relative ${
                        isActive
                          ? "bg-gradient-to-r from-brand-primary via-[#0d59f2] to-[#1e6bf7] text-white font-extrabold shadow-lg shadow-brand-primary/25 border border-white/15"
                          : "text-slate-400 hover:text-white hover:bg-slate-800/60 border border-transparent hover:border-slate-700/50 hover:translate-x-0.5"
                      }`}
                    >
                      {isActive && (
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-white rounded-r-full shadow-sm shadow-white/60" />
                      )}
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon
                          size={17}
                          className={`shrink-0 ${
                            isActive
                              ? "text-white"
                              : "text-slate-400 group-hover:text-sky-400 group-hover:scale-110 transition-transform duration-200"
                          }`}
                        />
                        <span className="text-xs font-bold tracking-tight truncate">
                          {link.name}
                        </span>
                      </div>
                      {link.badge && (
                        <span
                          className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md border shadow-2xs ${
                            isActive
                              ? "bg-white/20 text-white border-white/30"
                              : link.badgeColor || "bg-slate-800 text-slate-300 border-slate-700"
                          }`}
                        >
                          {link.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>

          {/* User Profile & Logout Bottom Footer */}
          <div className="p-3 border-t border-slate-800/80 bg-[#070D18]/90 backdrop-blur-md relative z-10">
            {isSidebarOpen ? (
              <div className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-900/90 border border-slate-800/80">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-primary to-indigo-600 flex items-center justify-center text-white font-black text-xs shadow-md shadow-brand-primary/25 shrink-0">
                  {user?.fullName?.charAt(0) || "A"}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-black text-white truncate">
                    {user?.fullName || "Administrator"}
                  </div>
                  <div className="text-[9px] font-extrabold text-brand-light uppercase tracking-wider truncate">
                    {user?.role || "super admin"}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => logout.mutate()}
                  disabled={logout.isPending}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors shrink-0"
                  title="Logout"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <div
                  className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-primary to-indigo-600 flex items-center justify-center text-white font-black text-xs shadow-md shadow-brand-primary/25"
                  title={user?.fullName || "Administrator"}
                >
                  {user?.fullName?.charAt(0) || "A"}
                </div>
                <button
                  type="button"
                  onClick={() => logout.mutate()}
                  disabled={logout.isPending}
                  className="p-2 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                  title="Logout"
                >
                  <LogOut size={16} />
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* Mobile Sidebar Overlay */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMobileMenuOpen(false)}
                className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 lg:hidden"
              />
              <motion.aside
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                className="fixed top-0 left-0 bottom-0 w-72 bg-[#080F1D] text-slate-200 z-[60] p-5 lg:hidden flex flex-col min-h-0 border-r border-slate-800/80 shadow-2xl"
              >
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800/80">
                  <ImxLogo href="/admin" size="sm" surface="dark" />
                  <button
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60"
                  >
                    <X size={20} />
                  </button>
                </div>
                <nav className="flex-1 min-h-0 overflow-y-auto space-y-4 pr-1 scrollbar-thin">
                  {sidebarSections.map((section) => (
                    <div key={section.title} className="space-y-1">
                      <div className="px-3 pt-2 pb-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                        {section.title}
                      </div>
                      {section.items.map((link) => {
                        const isActive = isSidebarActive(pathname, link.href);
                        const Icon = link.icon;
                        return (
                          <Link
                            key={link.name}
                            href={link.href}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl transition-all ${
                              isActive
                                ? "bg-gradient-to-r from-brand-primary to-blue-600 text-white font-extrabold shadow-lg shadow-brand-primary/25"
                                : "text-slate-400 hover:text-white hover:bg-slate-800/60"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <Icon size={18} />
                              <span className="text-sm font-bold">{link.name}</span>
                            </div>
                            {link.badge && (
                              <span
                                className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md border ${
                                  link.badgeColor || "bg-slate-800 text-slate-300 border-slate-700"
                                }`}
                              >
                                {link.badge}
                              </span>
                            )}
                          </Link>
                        );
                      })}
                    </div>
                  ))}
                </nav>
                <div className="pt-4 mt-4 border-t border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => logout.mutate()}
                    disabled={logout.isPending}
                    className="flex items-center gap-3 px-4 py-2.5 w-full text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors text-xs font-black uppercase tracking-wider"
                  >
                    <LogOut size={16} />
                    <span>Logout</span>
                  </button>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden w-full">
          <header className="h-20 bg-white border-b border-gray-100 px-4 sm:px-6 lg:px-10 flex items-center justify-between sticky top-0 z-30 w-full">
            <div className="flex items-center gap-4 lg:gap-8 flex-1">
              <button
                onClick={() => {
                  if (window.innerWidth < 1024) {
                    setIsMobileMenuOpen(true);
                  } else {
                    setAdminSidebarExpanded(!isSidebarOpen);
                  }
                }}
                className="flex w-10 h-10 rounded-xl bg-gray-50 items-center justify-center text-gray-400 hover:text-brand-primary transition-colors"
              >
                <Menu size={20} />
              </button>

              <ImxLogo href="/admin" size="sm" surface="light" />
              <UniversalSearch className="hidden md:block" />
            </div>

            <div className="flex items-center gap-4">
              <button className="relative w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-400 hover:text-brand-primary transition-colors">
                <Bell size={20} />
                <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-brand-primary rounded-full border-2 border-white" />
              </button>
              <div className="h-10 w-px bg-gray-100 mx-2 hidden sm:block" />
              <div className="flex items-center gap-3 pl-2">
                <div className="text-right hidden sm:block">
                  <div className="text-sm font-black text-gray-900 leading-none mb-1">
                    {user?.fullName ?? "Administrator"}
                  </div>
                  <div className="text-[10px] font-black text-brand-primary uppercase tracking-widest">
                    {user?.role ?? "admin"}
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-brand-primary overflow-hidden">
                  <User size={20} />
                </div>
              </div>
            </div>
          </header>

          <div className="p-6 lg:p-10 flex-1 overflow-y-auto text-gray-900 [color-scheme:light]">
            {children}
          </div>
        </main>
      </div>
    </AdminRoleGate>
  );
}
