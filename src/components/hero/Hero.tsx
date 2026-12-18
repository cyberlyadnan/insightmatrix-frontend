"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Compass,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { HOME_PAGE_DATA } from "@/constants/site-content";

interface StageMetrics {
  initW: number;
  initH: number;
  initDx: number;
  initDy: number;
  vw: number;
  vh: number;
}

const DEFAULT_METRICS: StageMetrics = {
  initW: 270,
  initH: 152,
  initDx: 0,
  initDy: 0,
  vw: 1440,
  vh: 900,
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const lerp = (start: number, end: number, t: number) => start + (end - start) * t;
const smoothstep = (t: number) => t * t * (3 - 2 * t);

/** Split hero headline so the closing question highlights with brand gradient */
function renderHeroHeadline(headline: string) {
  const accentPhrase = "to Research?";
  if (!headline.endsWith(accentPhrase)) {
    return headline;
  }
  const lead = headline.slice(0, headline.length - accentPhrase.length);
  return (
    <>
      {lead}
      <span className="bg-gradient-to-r from-brand-light via-sky-200 to-white bg-clip-text text-transparent">
        {accentPhrase}
      </span>
    </>
  );
}

export default function Hero() {
  const { hero } = HOME_PAGE_DATA;
  const heroStageRef = useRef<HTMLDivElement>(null);
  const stickyStageRef = useRef<HTMLDivElement>(null);
  const anchorSlotRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const metricsRef = useRef<StageMetrics>(DEFAULT_METRICS);

  const prefersReducedMotion = useReducedMotion();
  const [isPlaying, setIsPlaying] = useState(true);

  const { scrollYProgress } = useScroll({
    target: heroStageRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 26,
    mass: 0.35,
    restDelta: 0.0005,
  });

  // Pixel-exact FLIP MotionValues expanding directly from the small slot to 100vw x 100vh
  const boxW = useMotionValue(DEFAULT_METRICS.initW);
  const boxH = useMotionValue(DEFAULT_METRICS.initH);
  const boxX = useMotionValue(DEFAULT_METRICS.initDx);
  const boxY = useMotionValue(DEFAULT_METRICS.initDy);
  const boxRadius = useMotionValue(18);
  const boxPullbackScale = useMotionValue(1);
  const boxOpacity = useMotionValue(0);

  const applyVideoFrame = useCallback(
    (progress: number) => {
      const m = metricsRef.current;

      // Expand smoothly from compact centered slot (0.02) to edge-to-edge fullscreen (0.58)
      const tZoom = clamp((progress - 0.02) / 0.56, 0, 1);
      const eased = smoothstep(tZoom);

      boxW.set(lerp(m.initW, m.vw, eased));
      boxH.set(lerp(m.initH, m.vh, eased));
      boxX.set(lerp(m.initDx, 0, eased));
      boxY.set(lerp(m.initDy, 0, eased));

      // Gentle pullback from fullscreen (0.87 -> 1.0) right before Service Pathways rises
      if (progress > 0.87) {
        const tExit = smoothstep(clamp((progress - 0.87) / 0.13, 0, 1));
        boxPullbackScale.set(lerp(1, 0.96, tExit));
        boxRadius.set(lerp(0, 26, tExit));
      } else {
        boxPullbackScale.set(1);
        boxRadius.set(lerp(18, 0, clamp(tZoom * 1.15, 0, 1)));
      }
    },
    [boxH, boxPullbackScale, boxRadius, boxW, boxX, boxY]
  );

  const measureAnchorSlot = useCallback(() => {
    const stageEl = stickyStageRef.current;
    const slotEl = anchorSlotRef.current;
    if (!stageEl || !slotEl) return;

    const stageRect = stageEl.getBoundingClientRect();
    const slotRect = slotEl.getBoundingClientRect();

    metricsRef.current = {
      initW: slotRect.width,
      initH: slotRect.height,
      initDx: slotRect.left + slotRect.width / 2 - (stageRect.left + stageRect.width / 2),
      initDy: slotRect.top + slotRect.height / 2 - (stageRect.top + stageRect.height / 2),
      vw: stageRect.width,
      vh: stageRect.height,
    };

    applyVideoFrame(smoothProgress.get());
    boxOpacity.set(1);
  }, [applyVideoFrame, boxOpacity, smoothProgress]);

  useLayoutEffect(() => {
    if (prefersReducedMotion) return;
    measureAnchorSlot();

    const observer = new ResizeObserver(() => measureAnchorSlot());
    if (stickyStageRef.current) observer.observe(stickyStageRef.current);
    if (anchorSlotRef.current) observer.observe(anchorSlotRef.current);
    window.addEventListener("resize", measureAnchorSlot);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measureAnchorSlot);
    };
  }, [measureAnchorSlot, prefersReducedMotion]);

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    if (!prefersReducedMotion) {
      applyVideoFrame(latest);
    }
  });

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    const playPromise = vid.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        setIsPlaying(false);
      });
    }
  }, []);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      void vid.play();
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  // Surrounding hero text parts outward like curtains as the center video expands
  const topTextOpacity = useTransform(smoothProgress, [0, 0.24], [1, 0]);
  const topTextY = useTransform(smoothProgress, [0, 0.24], [0, -72]);
  const bottomTextOpacity = useTransform(smoothProgress, [0, 0.22], [1, 0]);
  const bottomTextY = useTransform(smoothProgress, [0, 0.22], [0, 72]);

  const leftSideOpacity = useTransform(smoothProgress, [0, 0.22], [1, 0]);
  const leftSideX = useTransform(smoothProgress, [0, 0.22], [0, -56]);
  const rightSideOpacity = useTransform(smoothProgress, [0, 0.22], [1, 0]);
  const rightSideX = useTransform(smoothProgress, [0, 0.22], [0, 56]);

  const ambientOpacity = useTransform(smoothProgress, [0.16, 0.48], [1, 0]);
  const frameGlowOpacity = useTransform(smoothProgress, [0.06, 0.45], [1, 0]);
  const innerVideoScale = useTransform(smoothProgress, [0, 0.58, 1], [1.05, 1.0, 1.04]);

  const copyPointerEvents = useTransform(smoothProgress, (v) => (v > 0.18 ? "none" : "auto"));
  const fullscreenHudOpacity = useTransform(smoothProgress, [0.46, 0.62, 0.9], [0, 1, 1]);
  const fullscreenHudPointerEvents = useTransform(smoothProgress, (v) =>
    v < 0.48 ? "none" : "auto"
  );

  return (
    <section aria-label="InsightMatrix Hero Showcase" className="relative bg-[#020817] text-white">
      {/* 1A. STICKY SCROLL-ZOOM CINEMA HERO STAGE */}
      {prefersReducedMotion ? (
        <div className="relative bg-gradient-to-b from-[#020817] via-brand-deep to-[#031233] pt-28 pb-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-black uppercase tracking-widest bg-white/[0.08] border border-white/20 text-brand-light mb-4">
              <Sparkles className="w-3.5 h-3.5 text-brand-light" />
              <span>{hero.badge}</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.06] mb-6">
              {renderHeroHeadline(hero.h1)}
            </h1>
            <div className="mx-auto w-[260px] sm:w-[320px] aspect-video rounded-2xl overflow-hidden border border-white/20 shadow-2xl bg-black mb-6">
              <video
                ref={videoRef}
                src="/videos/insightmatrix-showcase.mp4"
                poster="/videos/insightmatrix-showcase-poster.jpg"
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
                aria-label="InsightMatrix market research and global data collection showcase video"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto mb-7 leading-relaxed font-medium">
              {hero.subHeading}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link
                href={hero.primaryCta.href}
                className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 text-sm font-black rounded-full text-white bg-brand-primary hover:bg-brand-hover shadow-xl shadow-brand-primary/30 transition-all"
              >
                <span>{hero.primaryCta.label}</span>
                <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
              <Link
                href={hero.secondaryCta.href}
                className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 text-sm font-bold rounded-full text-white bg-white/10 border border-white/25 hover:bg-white/20 transition-all"
              >
                <span>{hero.secondaryCta.label}</span>
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div ref={heroStageRef} className="relative h-[220vh] md:h-[245vh]">
          <div
            ref={stickyStageRef}
            className="sticky top-0 h-screen w-full overflow-hidden flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 pt-16 sm:pt-20 pb-6"
          >
            {/* Atmospheric Studio Backdrop */}
            <motion.div
              style={{ opacity: ambientOpacity }}
              className="pointer-events-none absolute inset-0"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-[#020817] via-brand-deep to-[#041438]" />
              <div
                className="absolute inset-0 opacity-65"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(94,184,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(94,184,255,0.045) 1px, transparent 1px)",
                  backgroundSize: "56px 56px",
                  maskImage:
                    "radial-gradient(ellipse 80% 70% at 50% 45%, black 35%, transparent 100%)",
                }}
              />
              <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[380px] rounded-full bg-brand-primary/20 blur-[150px]" />
              <div className="absolute bottom-[-8%] right-[12%] w-[500px] h-[320px] rounded-full bg-brand-accent2/15 blur-[140px]" />
            </motion.div>

            {/* HERO EDITORIAL STACK (Centered cleanly with Compact Video Slot in the middle) */}
            <div className="relative z-20 w-full max-w-5xl mx-auto flex flex-col items-center text-center gap-4 sm:gap-5 lg:gap-6">
              {/* TOP TEXT GROUP: Badge + Hero H1 */}
              <motion.div
                style={{
                  opacity: topTextOpacity,
                  y: topTextY,
                  pointerEvents: copyPointerEvents,
                }}
                className="flex flex-col items-center will-change-transform"
              >
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-black uppercase tracking-widest bg-white/[0.08] backdrop-blur-md border border-white/20 text-brand-light mb-3 sm:mb-3.5 shadow-lg">
                  <Sparkles className="w-3.5 h-3.5 text-brand-light" />
                  <span>{hero.badge}</span>
                </div>

                <h1 className="text-3xl sm:text-5xl lg:text-[3.5rem] font-black text-white tracking-tight leading-[1.06] drop-shadow-sm">
                  {renderHeroHeadline(hero.h1)}
                </h1>
              </motion.div>

              {/* MIDDLE LOCKUP: Flanking Editorial Phrases + Compact Video Anchor Slot */}
              <div className="w-full flex items-center justify-center gap-5 sm:gap-8 lg:gap-12 py-1">
                {/* Left Flanking Editorial Text */}
                <motion.div
                  style={{ opacity: leftSideOpacity, x: leftSideX }}
                  className="hidden md:flex flex-col items-end text-right flex-1 max-w-[200px] will-change-transform"
                >
                  <span className="text-[11px] font-black uppercase tracking-[0.22em] text-brand-light/90 mb-1">
                    Global Reach
                  </span>
                  <span className="text-sm font-bold text-slate-200 leading-snug">
                    India &amp; International Markets
                  </span>
                </motion.div>

                {/* Exact Layout Reservation Slot for Expanding Video Card */}
                <div
                  ref={anchorSlotRef}
                  aria-hidden="true"
                  className="w-[220px] sm:w-[260px] lg:w-[280px] aspect-video shrink-0 pointer-events-none"
                />

                {/* Right Flanking Editorial Text */}
                <motion.div
                  style={{ opacity: rightSideOpacity, x: rightSideX }}
                  className="hidden md:flex flex-col items-start text-left flex-1 max-w-[200px] will-change-transform"
                >
                  <span className="text-[11px] font-black uppercase tracking-[0.22em] text-brand-light/90 mb-1">
                    Precision Sample
                  </span>
                  <span className="text-sm font-bold text-slate-200 leading-snug">
                    B2B · B2C · Healthcare
                  </span>
                </motion.div>
              </div>

              {/* BOTTOM TEXT GROUP: Subheading + Dual CTAs + Scroll Cue */}
              <motion.div
                style={{
                  opacity: bottomTextOpacity,
                  y: bottomTextY,
                  pointerEvents: copyPointerEvents,
                }}
                className="flex flex-col items-center will-change-transform"
              >
                <p className="text-xs sm:text-sm md:text-base text-slate-300/95 max-w-2xl mx-auto mb-5 leading-relaxed font-medium">
                  {hero.subHeading}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3 mb-4">
                  <Link
                    href={hero.primaryCta.href}
                    className="inline-flex items-center justify-center px-6 py-3 text-xs sm:text-sm font-black rounded-full text-white bg-brand-primary hover:bg-brand-hover shadow-[0_12px_36px_-6px_rgba(11,79,217,0.7)] transition-all hover:scale-[1.02] active:scale-95"
                  >
                    <span>{hero.primaryCta.label}</span>
                    <ArrowRight className="ml-1.5 w-4 h-4" />
                  </Link>

                  <Link
                    href={hero.secondaryCta.href}
                    className="inline-flex items-center justify-center px-6 py-3 text-xs sm:text-sm font-bold rounded-full text-white bg-white/[0.09] border border-white/25 hover:bg-white/[0.16] backdrop-blur-md transition-all active:scale-95"
                  >
                    <span>{hero.secondaryCta.label}</span>
                  </Link>
                </div>

                <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-light animate-pulse" />
                  <span>Scroll to expand reel</span>
                  <ArrowDown className="w-3 h-3 text-brand-light animate-bounce" />
                </div>
              </motion.div>
            </div>

            {/* PIXEL-EXACT EXPANDING VIDEO STAGE (Flex-centered, tracks exact slot -> 100vw x 100vh) */}
            <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
              <motion.div
                style={{
                  width: boxW,
                  height: boxH,
                  x: boxX,
                  y: boxY,
                  scale: boxPullbackScale,
                  borderRadius: boxRadius,
                  opacity: boxOpacity,
                }}
                onClick={togglePlay}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    togglePlay();
                  }
                }}
                aria-label={isPlaying ? "Pause showcase video" : "Play showcase video"}
                className="pointer-events-auto relative overflow-hidden bg-black cursor-pointer shadow-[0_24px_80px_-15px_rgba(11,79,217,0.5)] will-change-transform group"
              >
                <motion.video
                  ref={videoRef}
                  style={{ scale: innerVideoScale }}
                  src="/videos/insightmatrix-showcase.mp4"
                  poster="/videos/insightmatrix-showcase-poster.jpg"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="auto"
                  aria-label="InsightMatrix market research and global data collection showcase video"
                  className="w-full h-full object-cover will-change-transform"
                />

                {/* Subtle Top Navbar Legibility Scrim */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/25" />

                {/* Framed Glass Rim (Softly dissolves as video reaches fullscreen) */}
                <motion.div
                  style={{ opacity: frameGlowOpacity }}
                  className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/30 shadow-[inset_0_0_32px_rgba(23,146,255,0.2)]"
                />
              </motion.div>
            </div>

            {/* VIEWPORT-LOCKED FULLSCREEN CONTROLS (Fixed unscaled UI size on bottom-right) */}
            <motion.div
              style={{
                opacity: fullscreenHudOpacity,
                pointerEvents: fullscreenHudPointerEvents,
              }}
              className="absolute bottom-5 right-5 sm:bottom-8 sm:right-8 z-30 flex items-center gap-2.5"
            >
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "Pause showcase video" : "Play showcase video"}
                className="h-10 px-4 rounded-full bg-black/55 hover:bg-black/75 border border-white/25 backdrop-blur-md text-xs font-bold text-white inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-lg"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{isPlaying ? "Pause" : "Play"}</span>
              </button>

              <Link
                href={hero.primaryCta.href}
                className="h-10 px-5 rounded-full bg-brand-primary hover:bg-brand-hover text-white text-xs font-black inline-flex items-center gap-1.5 shadow-xl shadow-brand-primary/35 border border-white/15 transition-all whitespace-nowrap"
              >
                <span>Request Feasibility</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </motion.div>
          </div>
        </div>
      )}

      {/* 1B. SERVICE PATHWAYS + PROJECT ENQUIRY CURTAIN */}
      <div className="relative z-20 -mt-8 sm:-mt-12 rounded-t-[2.25rem] sm:rounded-t-[3rem] bg-gradient-to-b from-slate-50 via-white to-white text-gray-900 border-t border-slate-200/80 shadow-[0_-24px_60px_rgba(2,16,45,0.3)] py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header & Capability Trust Strip */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-8 border-b border-slate-200/80 mb-8">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-primary/10 border border-brand-primary/20 text-brand-primary text-xs font-black uppercase tracking-widest mb-3">
                <Compass className="w-3.5 h-3.5" />
                <span>Service Pathways</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
                Four Direct Ways to Launch Your Study.
              </h2>
            </div>

            <div className="inline-flex flex-wrap items-center gap-x-3.5 gap-y-2 py-2.5 px-4 rounded-2xl bg-brand-subtle/70 border border-brand-light/30 text-slate-700 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 text-brand-accent1">
                <ShieldCheck className="w-4 h-4 text-brand-primary shrink-0" />
                <span>Indian &amp; International Markets</span>
              </span>
              <span className="hidden sm:inline text-slate-300">•</span>
              <span>B2B, B2C &amp; Healthcare</span>
              <span className="hidden sm:inline text-slate-300">•</span>
              <span>End-to-End Execution Support</span>
            </div>
          </div>

          {/* 4 Service Pathway Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            {hero.pathways.map((pathway) => (
              <Link
                key={pathway.number}
                href={pathway.href}
                className="group p-6 rounded-3xl bg-white border border-slate-200/90 hover:border-brand-primary/40 hover:shadow-xl hover:shadow-brand-primary/10 transition-all duration-300 flex flex-col justify-between hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-brand-subtle text-brand-primary text-xs font-black tracking-wider border border-brand-light/30 group-hover:bg-brand-primary group-hover:text-white transition-colors">
                      {pathway.number}
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-brand-primary group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <h3 className="text-lg font-black text-gray-900 mb-2 group-hover:text-brand-primary transition-colors">
                    {pathway.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed font-medium">
                    {pathway.description}
                  </p>
                </div>

                <div className="mt-5 pt-3.5 border-t border-slate-100 text-xs font-black text-brand-primary inline-flex items-center gap-1.5">
                  <span>{pathway.ctaLabel}</span>
                  <span className="group-hover:translate-x-0.5 transition-transform">→</span>
                </div>
              </Link>
            ))}
          </div>

          {/* Project Enquiry Callout Bar */}
          <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-brand-deep via-brand-dark to-brand-accent1 text-white border border-brand-accent1/40 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-brand-light mb-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{hero.projectEnquiry.heading}</span>
              </div>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl font-medium">
                {hero.projectEnquiry.text}
              </p>
            </div>

            <Link
              href={hero.projectEnquiry.href}
              className="shrink-0 inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-white text-brand-deep hover:bg-slate-100 text-sm font-black shadow-lg transition-all hover:scale-[1.02] active:scale-95 whitespace-nowrap"
            >
              <span>{hero.projectEnquiry.ctaLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
