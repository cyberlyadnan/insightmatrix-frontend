"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  User,
  ArrowRight,
  BarChart3,
  Stethoscope,
  PhoneCall,
  Code,
  Layers,
  Globe,
  Database,
  Landmark,
  BookOpen,
  FileText,
  CalendarCheck,
  ChevronDown,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { ImxLogo } from "@/components/brand";
import { ROUTES, isAuthRoute } from "@/constants";
import { useAuthStore } from "@/store/authStore";

interface CategoryItem {
  title: string;
  description: string;
  href: string;
  icon: React.ElementType;
}

const SERVICE_MENU_CATEGORIES: CategoryItem[] = [
  {
    title: "Data Collection & Sample",
    description: "Global CAWI, B2B, B2C, Healthcare & Custom Recruitment",
    href: "/services/online-data-collection",
    icon: Database,
  },
  {
    title: "Market Research & Insights",
    description: "Brand tracking, concept testing, pricing, U&A & segmentation",
    href: "/services/quantitative-market-research",
    icon: BarChart3,
  },
  {
    title: "Healthcare & Life Sciences",
    description: "Physicians, specialists, pharmacists, patients & caregivers",
    href: "/services/healthcare-market-research",
    icon: Stethoscope,
  },
  {
    title: "B2B Decision-Makers",
    description: "Executives, IT leaders, finance, HR & enterprise buyers",
    href: "/services/b2b-market-research",
    icon: Landmark,
  },
  {
    title: "Qualitative & CATI Fieldwork",
    description: "IDIs, FGDs, qualitative recruitment & telephone interviewing",
    href: "/services/qualitative-market-research",
    icon: PhoneCall,
  },
  {
    title: "Survey Programming & Data",
    description: "Scripting, hosting, data cleaning, coding & validation",
    href: "/services/survey-programming",
    icon: Code,
  },
];

const EXPLORE_LINKS: CategoryItem[] = [
  {
    title: "All Research Services",
    description: "Browse complete service directory",
    href: "/services",
    icon: Layers,
  },
  {
    title: "Global Research Coverage",
    description: "Supported regions & multi-country execution",
    href: "/global-coverage",
    icon: Globe,
  },
  {
    title: "Research Insights",
    description: "Articles, methodologies & case studies",
    href: "/research",
    icon: FileText,
  },
  {
    title: "Global Panel Book",
    description: "Audience capabilities & specifications",
    href: "/panel-book",
    icon: BookOpen,
  },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);

  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const isHomePage = pathname === "/";
  const isSignedIn = Boolean(user);

  const accountHref =
    user?.role === "admin" || user?.role === "survey_manager"
      ? ROUTES.admin.root
      : ROUTES.dashboard.root;

  const isAuthPage = isAuthRoute(pathname);
  const isAdminPage = pathname.startsWith("/admin");
  const isDashboardPage = pathname.startsWith("/dashboard");
  const isSurveyStartPage = pathname.startsWith("/survey/start");
  const isSurveyCallbackPage = pathname.startsWith("/survey/callback");
  const isVendorPage = pathname.startsWith("/vendor");

  useEffect(() => {
    if (isAuthPage) return;

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isAuthPage, pathname]);

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    setServicesOpen(false);
    setIsOpen(false);
  }, [pathname]);
  /* eslint-enable react-hooks/set-state-in-effect */

  if (isSurveyStartPage || isSurveyCallbackPage) return null;
  if (isAuthPage || isAdminPage || isDashboardPage || isVendorPage) return null;

  const openServicesMenu = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    setServicesOpen(true);
  };

  const closeServicesMenu = () => {
    if (hoverTimeoutRef.current) clearTimeout(hoverTimeoutRef.current);
    hoverTimeoutRef.current = setTimeout(() => {
      setServicesOpen(false);
    }, 180);
  };

  const isLightSurface = isScrolled || !isHomePage;

  const linkClasses = (href: string) => {
    const active = pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
    if (active) {
      return "px-4 py-2 rounded-full font-bold text-sm bg-brand-primary text-white shadow-md shadow-brand-primary/25 transition-all";
    }
    return isLightSurface
      ? "px-4 py-2 rounded-full font-bold text-sm text-gray-800 hover:text-brand-primary hover:bg-brand-subtle transition-all"
      : "px-4 py-2 rounded-full font-bold text-sm text-white/90 hover:text-white hover:bg-white/10 transition-all";
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled
            ? "bg-white/95 backdrop-blur-md shadow-md text-gray-900 py-3.5"
            : isHomePage
              ? "bg-transparent text-white py-4"
              : "bg-white/95 backdrop-blur-md shadow-sm text-gray-900 py-3.5"
        }`}
        onMouseLeave={closeServicesMenu}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-12 gap-3">
            {/* Brand Logo */}
            <div className="flex-shrink-0 flex items-center">
              <ImxLogo href="/" size="md" priority surface={isLightSurface ? "light" : "dark"} />
            </div>

            {/* Minimal Primary Navigation: Services, Industries, About, Contact */}
            <nav className="hidden lg:flex items-center space-x-1 relative">
              <div className="relative" onMouseEnter={openServicesMenu}>
                <Link
                  href="/services"
                  className={`${linkClasses("/services")} inline-flex items-center gap-1`}
                >
                  <span>Services</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      servicesOpen ? "rotate-180" : ""
                    }`}
                  />
                </Link>
              </div>

              <Link href="/industries" className={linkClasses("/industries")}>
                Industries
              </Link>

              <Link href="/about" className={linkClasses("/about")}>
                About
              </Link>

              <Link href="/contact" className={linkClasses("/contact")}>
                Contact
              </Link>
            </nav>

            {/* Right Action Buttons: Request Feasibility + Portal */}
            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                href="/request-feasibility"
                className="inline-flex items-center gap-1.5 px-3.5 sm:px-5 py-2 rounded-full font-black text-xs sm:text-sm text-white bg-brand-primary hover:bg-brand-hover shadow-md shadow-brand-primary/30 transition-all hover:scale-[1.02] active:scale-95 whitespace-nowrap"
              >
                <span>Request Feasibility</span>
                <ArrowRight className="w-3.5 h-3.5 hidden sm:inline" />
              </Link>

              <div className="hidden md:flex items-center">
                {isSignedIn ? (
                  <Link
                    href={accountHref}
                    className={`px-4 py-2 rounded-full font-bold text-xs sm:text-sm transition-all flex items-center gap-1.5 ${
                      isLightSurface
                        ? "border border-gray-200 text-gray-800 hover:bg-gray-50"
                        : "border border-white/20 text-white bg-white/10 hover:bg-white/20"
                    }`}
                  >
                    <User size={15} />
                    <span>Account</span>
                  </Link>
                ) : (
                  <Link
                    href={ROUTES.login}
                    className={`px-4 py-2 rounded-full font-bold text-xs sm:text-sm transition-all ${
                      isLightSurface
                        ? "border border-gray-200 text-gray-800 hover:bg-gray-50"
                        : "border border-white/20 text-white bg-white/10 hover:bg-white/20"
                    }`}
                  >
                    Log in
                  </Link>
                )}
              </div>

              {/* Mobile Hamburger */}
              <div className="lg:hidden flex items-center">
                <button
                  type="button"
                  aria-label="Open navigation menu"
                  onClick={() => setIsOpen(true)}
                  className={`p-2 rounded-xl focus:outline-none ${
                    isLightSurface
                      ? "text-gray-900 hover:bg-gray-100"
                      : "text-white hover:bg-white/10"
                  }`}
                >
                  <Menu className="w-6 h-6" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Services Mega-Dropdown */}
        <AnimatePresence>
          {servicesOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              onMouseEnter={openServicesMenu}
              onMouseLeave={closeServicesMenu}
              className="hidden lg:block absolute top-full left-0 right-0 bg-white border-t border-gray-100 shadow-2xl z-40 text-gray-900"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-12 gap-8">
                  <div className="col-span-8 border-r border-gray-100 pr-8">
                    <h4 className="text-xs font-extrabold text-brand-primary tracking-wider uppercase mb-4">
                      Research & Data Collection Services
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      {SERVICE_MENU_CATEGORIES.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.title}
                            href={item.href}
                            className="flex items-start gap-3 p-3 rounded-2xl hover:bg-brand-subtle/70 group transition-colors"
                          >
                            <div className="w-9 h-9 rounded-xl bg-brand-subtle text-brand-primary group-hover:bg-brand-primary group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                              <Icon className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="text-sm font-bold text-gray-900 group-hover:text-brand-primary">
                                {item.title}
                              </div>
                              <div className="text-xs text-gray-500 mt-0.5 leading-snug">
                                {item.description}
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </div>

                  <div className="col-span-4 space-y-4">
                    <h4 className="text-xs font-extrabold text-brand-primary tracking-wider uppercase mb-3">
                      Explore Capabilities
                    </h4>
                    <div className="space-y-2">
                      {EXPLORE_LINKS.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.title}
                            href={item.href}
                            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-brand-subtle/70 group transition-colors"
                          >
                            <div className="w-8 h-8 rounded-lg bg-gray-100 text-gray-700 group-hover:bg-brand-primary group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                              <Icon className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="text-sm font-bold text-gray-900 group-hover:text-brand-primary">
                                {item.title}
                              </div>
                              <div className="text-[11px] text-gray-500">{item.description}</div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>

                    <Link
                      href="/request-feasibility"
                      className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-brand-dark to-brand-accent1 text-white group"
                    >
                      <div className="flex items-center gap-2.5">
                        <CalendarCheck className="w-4 h-4 text-brand-light" />
                        <span className="text-xs font-black">Request Project Feasibility</span>
                      </div>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] lg:hidden"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="fixed top-0 right-0 bottom-0 w-[85%] max-w-sm bg-white z-[101] shadow-2xl lg:hidden flex flex-col"
            >
              <div className="p-5 flex items-center justify-between border-b border-gray-100 bg-gray-50/50">
                <ImxLogo href="/" size="sm" surface="light" />
                <button
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={() => setIsOpen(false)}
                  className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-5 custom-scrollbar">
                <div className="space-y-1 border-b border-gray-100 pb-4">
                  {[
                    { label: "Services", href: "/services" },
                    { label: "Industries", href: "/industries" },
                    { label: "Global Research Coverage", href: "/global-coverage" },
                    { label: "Research Insights", href: "/research" },
                    { label: "About InsightMatrix", href: "/about" },
                    { label: "Contact", href: "/contact" },
                  ].map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className="block py-2.5 px-3 rounded-xl text-base font-bold text-gray-800 hover:bg-brand-subtle hover:text-brand-primary transition-colors"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>

                <div className="pt-1 space-y-3">
                  <Link
                    href="/request-feasibility"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl bg-brand-primary text-white font-black text-sm shadow-xl shadow-brand-primary/20"
                  >
                    <span>Request Project Feasibility</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  {isSignedIn ? (
                    <Link
                      href={accountHref}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center justify-center w-full py-3 rounded-2xl border-2 border-gray-200 text-gray-900 font-bold text-sm hover:bg-gray-50"
                    >
                      Account
                    </Link>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      <Link
                        href={ROUTES.login}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center justify-center py-3 rounded-2xl border-2 border-gray-200 text-gray-900 font-bold text-sm hover:bg-gray-50"
                      >
                        Log in
                      </Link>
                      <Link
                        href={ROUTES.register}
                        onClick={() => setIsOpen(false)}
                        className="flex items-center justify-center py-3 rounded-2xl border-2 border-brand-primary/30 text-brand-primary font-bold text-sm hover:bg-brand-subtle"
                      >
                        Sign up
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-4 border-t border-gray-100 bg-gray-50 text-center">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  &copy; {new Date().getFullYear()} InsightMatrix Research Private Limited
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
