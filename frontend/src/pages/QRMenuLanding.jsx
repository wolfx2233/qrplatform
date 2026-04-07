import { useState, useEffect, useRef } from "react";
import {
  QrCode, ShoppingCart, Zap, UtensilsCrossed, Bell,
  Lock, LayoutDashboard, ChevronRight, Menu, X,
  ScanLine, BookOpen, ClipboardCheck, RefreshCw,
  Star, TrendingUp, TableProperties, ListOrdered,
  ArrowRight, CheckCircle2, XCircle, Smartphone,
  ChefHat, Users, BarChart3
} from "lucide-react";

/* ─────────────────────────────────────────────────────────────
   DESIGN TOKENS  (mirrors your CSS variables exactly)
───────────────────────────────────────────────────────────── */
const T = {
  whisper: "#F0EEFF",
  periwinkle: "#C4B8F8",
  violet: "#7E6EDC",
  iris: "#4B3BA8",
  midnight: "#1E1A2E",
  white: "#FFFFFF",
  textPrimary: "#1E1A2E",
  textSecondary: "rgba(30,26,46,0.55)",
  textMuted: "rgba(30,26,46,0.35)",
  border: "rgba(196,184,248,0.30)",
  borderHover: "rgba(126,110,220,0.35)",
  bg: "#F0EEFF",
};

const IMG = {
  menu: "https://res.cloudinary.com/dwx3h8yid/image/upload/v1773135704/ozzg8wr3jhz3nalbguim.jpg",
  item: "https://res.cloudinary.com/dwx3h8yid/image/upload/v1773135704/dzhsdw5ylfq6vf52iehk.jpg",
  order: "https://res.cloudinary.com/dwx3h8yid/image/upload/v1773135703/lmbvxoabgncakuiunupv.jpg",
  dashboard: "https://res.cloudinary.com/dwx3h8yid/image/upload/v1773135556/o8wp3bfs8cbn24jhs1fs.png",
};

/* ─────────────────────────────────────────────────────────────
   HOOKS
───────────────────────────────────────────────────────────── */
function useInView(threshold = 0.1) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } },
      { threshold }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, visible];
}

function useBreakpoint() {
  const [bp, setBp] = useState({ isMobile: false, isTablet: false, w: 1200 });
  useEffect(() => {
    const fn = () => {
      const w = window.innerWidth;
      setBp({ w, isMobile: w < 640, isTablet: w >= 640 && w < 1024 });
    };
    fn();
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);
  return bp;
}

/* ─────────────────────────────────────────────────────────────
   REVEAL
───────────────────────────────────────────────────────────── */
function Reveal({ children, delay = 0, style = {} }) {
  const [ref, visible] = useInView();
  return (
    <div ref={ref} style={{
      opacity: visible ? 1 : 0,
      transform: visible ? "translateY(0)" : "translateY(24px)",
      transition: `opacity 0.6s ease ${delay}s, transform 0.6s ease ${delay}s`,
      ...style,
    }}>
      {children}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   SECTION LABEL
───────────────────────────────────────────────────────────── */
function SectionLabel({ text }) {
  return (
    <div style={{
      fontSize: 11, fontWeight: 500, color: T.textMuted,
      textTransform: "uppercase", letterSpacing: "0.6px",
      marginBottom: 8,
    }}>{text}</div>
  );
}

/* ─────────────────────────────────────────────────────────────
   PHONE MOCKUP
───────────────────────────────────────────────────────────── */
function Phone({ src, alt, w = 180, h = 370, style = {} }) {
  return (
    <div style={{
      width: w, height: h, borderRadius: 28,
      background: T.white, flexShrink: 0,
      border: `1.5px solid ${T.border}`,
      overflow: "hidden", position: "relative",
      boxShadow: "0 20px 60px rgba(30,26,46,0.12), 0 4px 16px rgba(30,26,46,0.06)",
      ...style,
    }}>
      <div style={{
        position: "absolute", top: 10, left: "50%", transform: "translateX(-50%)",
        width: 56, height: 4, background: T.border, borderRadius: 99, zIndex: 3,
      }} />
      <img src={src} alt={alt}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top", display: "block" }}
        onError={e => { e.target.style.display = "none"; }}
      />
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   KPI CARD
───────────────────────────────────────────────────────────── */
function KpiCard({ Icon, value, label, delay = 0 }) {
  return (
    <Reveal delay={delay}>
      <div style={{
        background: T.white,
        border: `1px solid ${T.border}`,
        borderRadius: 8,
        padding: "16px 20px",
        textAlign: "center",
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: 8,
          background: T.whisper,
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 10px",
        }}>
          <Icon size={18} color={T.violet} strokeWidth={1.8} />
        </div>
        <div style={{
          fontSize: 22, fontWeight: 600, color: T.violet,
          marginBottom: 2, lineHeight: 1,
        }}>{value}</div>
        <div style={{ fontSize: 11, fontWeight: 500, color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.5px" }}>
          {label}
        </div>
      </div>
    </Reveal>
  );
}

/* ─────────────────────────────────────────────────────────────
   FEATURE CARD  (matches .card from design system)
───────────────────────────────────────────────────────────── */
function FeatureCard({ Icon, iconBg, title, desc, delay = 0 }) {
  const [hov, setHov] = useState(false);
  return (
    <Reveal delay={delay}>
      <div
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{
          background: T.white,
          border: `1px solid ${hov ? T.borderHover : T.border}`,
          borderRadius: 8,
          padding: "20px",
          transition: "border-color 0.15s ease",
          height: "100%",
          cursor: "default",
        }}
      >
        <div style={{
          width: 40, height: 40, borderRadius: 8,
          background: iconBg || T.whisper,
          display: "flex", alignItems: "center", justifyContent: "center",
          marginBottom: 14,
        }}>
          <Icon size={20} color={T.violet} strokeWidth={1.8} />
        </div>
        <div style={{
          fontSize: 14, fontWeight: 600, color: T.textPrimary,
          marginBottom: 6, lineHeight: 1.3,
        }}>{title}</div>
        <div style={{ fontSize: 13, color: T.textSecondary, lineHeight: 1.6 }}>{desc}</div>
      </div>
    </Reveal>
  );
}

/* ─────────────────────────────────────────────────────────────
   STEP CARD
───────────────────────────────────────────────────────────── */
function StepCard({ num, Icon, title, desc, delay = 0 }) {
  return (
    <Reveal delay={delay}>
      <div style={{
        padding: "24px 20px",
        background: T.white,
        border: `1px solid ${T.border}`,
        borderRadius: 8,
        height: "100%",
      }}>
        <div style={{
          fontSize: 11, fontWeight: 500, color: T.textMuted,
          textTransform: "uppercase", letterSpacing: "0.6px",
          marginBottom: 14,
        }}>{num}</div>
        <div style={{
          width: 36, height: 36, borderRadius: 8, background: T.whisper,
          display: "flex", alignItems: "center", justifyContent: "center",
          marginBottom: 12,
        }}>
          <Icon size={18} color={T.violet} strokeWidth={1.8} />
        </div>
        <div style={{
          fontSize: 14, fontWeight: 600, color: T.textPrimary, marginBottom: 6,
        }}>{title}</div>
        <div style={{ fontSize: 13, color: T.textSecondary, lineHeight: 1.6 }}>{desc}</div>
      </div>
    </Reveal>
  );
}

/* ─────────────────────────────────────────────────────────────
   AUDIENCE CARD
───────────────────────────────────────────────────────────── */
function AudienceCard({ Icon, title, sub, items, delay = 0 }) {
  return (
    <Reveal delay={delay} style={{ height: "100%" }}>
      <div style={{
        background: T.white,
        border: `1px solid ${T.border}`,
        borderRadius: 8,
        padding: "24px 24px",
        height: "100%",
      }}>
        <div style={{
          display: "flex", alignItems: "center", gap: 10, marginBottom: 4,
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: 8, background: T.whisper,
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0,
          }}>
            <Icon size={18} color={T.violet} strokeWidth={1.8} />
          </div>
          <div style={{ fontSize: 16, fontWeight: 600, color: T.textPrimary }}>{title}</div>
        </div>
        <div style={{ fontSize: 12, color: T.textMuted, marginBottom: 20, paddingLeft: 46 }}>{sub}</div>
        <ul style={{ listStyle: "none", padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
          {items.map((item, i) => (
            <li key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <CheckCircle2 size={14} color={T.violet} strokeWidth={2} style={{ flexShrink: 0, marginTop: 2 }} />
              <span style={{ fontSize: 13, color: T.textSecondary, lineHeight: 1.5 }}>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </Reveal>
  );
}

/* ═════════════════════════════════════════════════════════════
   MAIN COMPONENT
═════════════════════════════════════════════════════════════ */
export default function QRMenuLanding() {
  const [scrollY, setScrollY] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const { isMobile, isTablet, w } = useBreakpoint();
  const isDesktop = w >= 1024;

  useEffect(() => {
    const fn = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => { if (scrollY > 60) setMenuOpen(false); }, [scrollY]);

  const px = isMobile ? "16px" : isTablet ? "32px" : "48px";
  const maxW = 1160;
  const secPB = "clamp(64px,9vw,112px)";

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  return (
    <div style={{ background: T.bg, color: T.textPrimary, fontFamily: "'DM Sans', sans-serif", overflowX: "hidden" }}>

      {/* ── GLOBAL STYLES ── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        img { max-width: 100%; display: block; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${T.border}; border-radius: 999px; }
        ::-webkit-scrollbar-thumb:hover { background: ${T.borderHover}; }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.2} }
        @keyframes nudge { 0%,100%{transform:translateY(0)} 50%{transform:translateY(5px)} }
        @keyframes orb   { 0%,100%{transform:translate(-50%,-50%) scale(1)} 50%{transform:translate(-50%,-50%) scale(1.1)} }
      `}</style>

      {/* ══════════════════════════════════════════
          NAVBAR  — matches .navbar from design sys
      ══════════════════════════════════════════ */}
      <nav style={{
        height: 48,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: `0 ${px}`,
        background: scrollY > 20 ? "rgba(255,255,255,0.92)" : T.white,
        borderBottom: `1px solid ${T.border}`,
        position: "sticky", top: 0, zIndex: 200,
        backdropFilter: scrollY > 20 ? "blur(12px)" : "none",
        transition: "background 0.25s ease",
        maxWidth: "100%",
      }}>
        {/* Brand */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 6, background: T.violet,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <QrCode size={15} color={T.white} strokeWidth={2} />
          </div>
          <span style={{ fontSize: 14, fontWeight: 600, color: T.textPrimary }}>QRMenu</span>
          <span style={{
            fontSize: 9, fontWeight: 600, background: T.whisper,
            color: T.violet, border: `1px solid ${T.border}`,
            padding: "1px 6px", borderRadius: 4,
            textTransform: "uppercase", letterSpacing: "0.5px",
          }}>Beta</span>
        </div>

        {/* Desktop links */}
        {!isMobile && (
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            {[["how-it-works", "How It Works"], ["features", "Features"], ["for-restaurants", "For Restaurants"]].map(([id, label]) => (
              <button key={id} onClick={() => scrollTo(id)} style={{
                background: "none", border: "none", cursor: "pointer",
                fontSize: 13, fontWeight: 400, color: T.textSecondary,
                padding: "6px 12px", borderRadius: 6,
                transition: "background 0.1s, color 0.1s",
              }}
                onMouseEnter={e => { e.currentTarget.style.background = T.whisper; e.currentTarget.style.color = T.textPrimary; }}
                onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = T.textSecondary; }}
              >{label}</button>
            ))}
            <button onClick={() => scrollTo("features")} style={{
              height: 32, padding: "0 14px",
              background: T.violet, color: T.white,
              border: "none", borderRadius: 6,
              fontSize: 13, fontWeight: 500, cursor: "pointer",
              marginLeft: 8, transition: "opacity 0.15s",
            }}
              onMouseEnter={e => e.currentTarget.style.opacity = "0.88"}
              onMouseLeave={e => e.currentTarget.style.opacity = "1"}
            >Get Started</button>
          </div>
        )}

        {/* Hamburger */}
        {isMobile && (
          <button onClick={() => setMenuOpen(o => !o)} style={{
            background: T.whisper, border: `1px solid ${T.border}`,
            borderRadius: 6, width: 32, height: 32,
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer",
          }}>
            {menuOpen ? <X size={16} color={T.violet} /> : <Menu size={16} color={T.violet} />}
          </button>
        )}
      </nav>

      {/* Mobile drawer */}
      {isMobile && menuOpen && (
        <div style={{
          position: "fixed", top: 48, left: 0, right: 0, zIndex: 190,
          background: T.white, borderBottom: `1px solid ${T.border}`,
          padding: "8px 16px 16px",
          boxShadow: "0 8px 24px rgba(30,26,46,0.08)",
        }}>
          {[["how-it-works", "How It Works"], ["features", "Features"], ["for-restaurants", "For Restaurants"]].map(([id, label]) => (
            <button key={id} onClick={() => scrollTo(id)} style={{
              display: "block", width: "100%", textAlign: "left",
              background: "none", border: "none", cursor: "pointer",
              fontSize: 14, fontWeight: 400, color: T.textSecondary,
              padding: "11px 8px",
              borderBottom: `1px solid ${T.border}`,
            }}>{label}</button>
          ))}
          <button onClick={() => scrollTo("features")} style={{
            display: "block", width: "100%", marginTop: 12,
            height: 36, background: T.violet, color: T.white,
            border: "none", borderRadius: 6,
            fontSize: 13, fontWeight: 500, cursor: "pointer",
          }}>Get Started</button>
        </div>
      )}

      {/* ══════════════════════════════════════════
          HERO
      ══════════════════════════════════════════ */}
      <section style={{
        minHeight: "calc(100svh - 48px)",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: `clamp(48px,8vh,80px) ${px} clamp(48px,8vh,80px)`,
        textAlign: "center",
        position: "relative", overflow: "hidden",
      }}>
        {/* Subtle bg orb */}
        <div style={{
          position: "absolute", width: "min(600px,120vw)", height: "min(600px,120vw)",
          borderRadius: "50%",
          background: `radial-gradient(circle, rgba(196,184,248,0.35) 0%, transparent 68%)`,
          top: "50%", left: "50%",
          transform: "translate(-50%,-50%)",
          pointerEvents: "none",
          animation: "orb 9s ease-in-out infinite",
        }} />

        {/* Beta pill */}
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 8,
          background: T.white, border: `1px solid ${T.border}`,
          borderRadius: 999, padding: "4px 12px 4px 8px",
          marginBottom: 24, animation: "fadeUp 0.5s ease both",
        }}>
          <span style={{
            background: T.violet, color: T.white,
            fontSize: 9, fontWeight: 600,
            padding: "2px 7px", borderRadius: 999,
            letterSpacing: "0.5px", textTransform: "uppercase",
          }}>Beta</span>
          <span style={{ fontSize: 12, fontWeight: 500, color: T.textSecondary }}>v0.2.0 · Now Live</span>
          <span style={{
            width: 6, height: 6, borderRadius: "50%",
            background: "#16a34a",
            animation: "blink 2.4s infinite",
          }} />
        </div>

        {/* Headline */}
        <h1 style={{
          fontSize: "clamp(44px, 8.5vw, 96px)",
          fontWeight: 700,
          lineHeight: 1.0,
          letterSpacing: "-0.03em",
          color: T.textPrimary,
          marginBottom: 0,
          animation: "fadeUp 0.55s 0.08s ease both",
        }}>
          Scan.<br />
          <span style={{ color: T.violet }}>Order.</span><br />
          Enjoy.
        </h1>

        <p style={{
          fontSize: "clamp(14px, 2vw, 16px)",
          fontWeight: 400, color: T.textSecondary,
          maxWidth: 400, margin: "20px auto 32px",
          lineHeight: 1.65,
          animation: "fadeUp 0.55s 0.16s ease both",
        }}>
          No app to install. No account to create.
          Scan the QR on your table and your full menu opens — right in your browser.
        </p>

        {/* CTAs — both functional */}
        <div style={{
          display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center",
          animation: "fadeUp 0.55s 0.24s ease both",
        }}>
          <button onClick={() => scrollTo("how-it-works")} style={{
            height: 36, padding: "0 18px",
            background: T.violet, color: T.white,
            border: "none", borderRadius: 6,
            fontSize: 13, fontWeight: 500, cursor: "pointer",
            display: "flex", alignItems: "center", gap: 6,
            transition: "opacity 0.15s",
          }}
            onMouseEnter={e => e.currentTarget.style.opacity = "0.88"}
            onMouseLeave={e => e.currentTarget.style.opacity = "1"}
          >
            <ChevronRight size={14} strokeWidth={2.5} />
            See How It Works
          </button>
          <button onClick={() => scrollTo("features")} style={{
            height: 36, padding: "0 18px",
            background: T.white, color: T.textPrimary,
            border: `1px solid ${T.border}`,
            borderRadius: 6, fontSize: 13, fontWeight: 500, cursor: "pointer",
            display: "flex", alignItems: "center", gap: 6,
            transition: "border-color 0.15s, background 0.15s",
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = T.borderHover; e.currentTarget.style.background = T.whisper; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.background = T.white; }}
          >
            Explore Features
          </button>
        </div>

        {/* Scroll hint — positioned below CTAs with gap, no overlap */}
        <div style={{
          marginTop: 48,
          display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
          opacity: scrollY > 40 ? 0 : 1,
          transition: "opacity 0.4s",
          animation: "fadeUp 0.55s 0.4s ease both",
          pointerEvents: "none",
        }}>
          <span style={{ fontSize: 10, fontWeight: 500, color: T.textMuted, letterSpacing: "0.6px", textTransform: "uppercase" }}>Scroll</span>
          <div style={{
            width: 1, height: 24,
            background: `linear-gradient(to bottom, ${T.violet}, transparent)`,
            animation: "nudge 1.8s ease-in-out infinite",
          }} />
        </div>
      </section>

      {/* ══════════════════════════════════════════
          PHONE SHOWCASE
      ══════════════════════════════════════════ */}
      <section style={{
        padding: `0 ${px} clamp(56px,8vw,96px)`,
        display: "flex", justifyContent: "center", alignItems: "flex-end",
        gap: isMobile ? 8 : 14, overflow: "hidden",
      }}>
        {isMobile ? (
          <Reveal>
            <Phone src={IMG.item} alt="Menu item detail" w={220} h={450} />
          </Reveal>
        ) : isTablet ? (
          <>
            <Reveal delay={0}><Phone src={IMG.menu} alt="Browse menu" w={185} h={380} style={{ transform: "rotate(-4deg) translateY(20px)", opacity: 0.75 }} /></Reveal>
            <Reveal delay={0.1}><Phone src={IMG.item} alt="Item detail" w={210} h={430} /></Reveal>
          </>
        ) : (
          <>
            <Reveal delay={0}><Phone src={IMG.menu} alt="Browse menu" w={185} h={380} style={{ transform: "rotate(-4deg) translateY(22px)", opacity: 0.75 }} /></Reveal>
            <Reveal delay={0.1}><Phone src={IMG.item} alt="Item detail" w={210} h={430} /></Reveal>
            <Reveal delay={0.2}><Phone src={IMG.order} alt="Review order" w={185} h={380} style={{ transform: "rotate(4deg) translateY(22px)", opacity: 0.75 }} /></Reveal>
          </>
        )}
      </section>

      {/* ══════════════════════════════════════════
          KPI STRIP
      ══════════════════════════════════════════ */}
      <div style={{
        borderTop: `1px solid ${T.border}`,
        borderBottom: `1px solid ${T.border}`,
        background: T.white,
        marginBottom: `clamp(56px,8vw,96px)`,
      }}>
        <div style={{
          maxWidth: maxW, margin: "0 auto",
          padding: `clamp(20px,3vw,32px) ${px}`,
          display: "grid",
          gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4,1fr)",
          gap: 12,
        }}>
          <KpiCard Icon={Zap} value="3s" label="Scan to menu" delay={0} />
          <KpiCard Icon={Smartphone} value="0" label="Apps to install" delay={0.08} />
          <KpiCard Icon={RefreshCw} value="Live" label="Menu updates" delay={0.16} />
          <KpiCard Icon={BarChart3} value="100%" label="Browser-based" delay={0.24} />
        </div>
      </div>

      {/* ══════════════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════════════ */}
      <section id="how-it-works" style={{ maxWidth: maxW, margin: "0 auto", padding: `0 ${px} ${secPB}` }}>
        <Reveal>
          <SectionLabel text="How It Works" />
          <h2 style={{
            fontSize: "clamp(20px,3vw,28px)", fontWeight: 600,
            color: T.textPrimary, letterSpacing: "-0.3px",
            marginBottom: 24,
          }}>
            Four steps to a perfect meal
          </h2>
        </Reveal>

        <div style={{
          display: "grid",
          gridTemplateColumns: isMobile ? "1fr" : isTablet ? "1fr 1fr" : "repeat(4,1fr)",
          gap: 12,
        }}>
          {[
            { num: "01", Icon: ScanLine, title: "Scan the QR", desc: "Point your camera at the table QR code. Your menu opens instantly in the browser — no app, no signup required." },
            { num: "02", Icon: BookOpen, title: "Browse & Pick", desc: "Scroll through food photos, descriptions and categories. Filter by type, spot Popular or Spicy tags." },
            { num: "03", Icon: ClipboardCheck, title: "Place Your Order", desc: "Review your cart and tap Place Order. The kitchen receives it immediately — no waiter relay needed." },
            { num: "04", Icon: RefreshCw, title: "Order Again Anytime", desc: "Still hungry? Add more items any time during your visit. Your session stays open until you leave." },
          ].map((s, i) => <StepCard key={i} {...s} delay={i * 0.07} />)}
        </div>
      </section>

      {/* ══════════════════════════════════════════
          FEATURES
      ══════════════════════════════════════════ */}
      <section id="features" style={{ maxWidth: maxW, margin: "0 auto", padding: `0 ${px} ${secPB}` }}>
        <Reveal>
          <SectionLabel text="Features" />
          <h2 style={{
            fontSize: "clamp(20px,3vw,28px)", fontWeight: 600,
            color: T.textPrimary, letterSpacing: "-0.3px",
            marginBottom: 24,
          }}>
            Everything you need, nothing you don't
          </h2>
        </Reveal>
        <div style={{
          display: "grid",
          gridTemplateColumns: isMobile ? "1fr" : isTablet ? "1fr 1fr" : "repeat(3,1fr)",
          gap: 12,
        }}>
          {[
            { Icon: QrCode, title: "Instant QR Access", desc: "Every table has its own QR code. Customers scan and land on your live menu — zero friction, zero downloads." },
            { Icon: UtensilsCrossed, title: "Rich Menu Browsing", desc: "Food photos, descriptions, Veg/Non-Veg tags, Popular and Spicy badges. Filter by category in one tap." },
            { Icon: ShoppingCart, title: "Smart Cart", desc: "Add items, adjust quantities, remove anything — cart stays live and editable until you confirm." },
            { Icon: Bell, title: "Real-Time Orders", desc: "Orders reach the restaurant dashboard the moment a customer taps confirm. No calls, no delays." },
            { Icon: LayoutDashboard, title: "Live Menu Control", desc: "Owners update prices or mark items sold-out instantly. Customers always see what's actually available." },
            { Icon: Lock, title: "Secure Sessions", desc: "Each QR scan creates a private table session that auto-expires. Tokens can be rotated by the restaurant anytime." },
          ].map((f, i) => <FeatureCard key={i} {...f} delay={i * 0.06} />)}
        </div>
      </section>

      {/* ══════════════════════════════════════════
          DASHBOARD PREVIEW
      ══════════════════════════════════════════ */}
      <section style={{ maxWidth: maxW, margin: "0 auto", padding: `0 ${px} ${secPB}` }}>
        <Reveal>
          <SectionLabel text="Restaurant Dashboard" />
          <h2 style={{
            fontSize: "clamp(20px,3vw,28px)", fontWeight: 600,
            color: T.textPrimary, letterSpacing: "-0.3px",
            marginBottom: 24,
          }}>
            Your entire floor, one screen
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <div style={{
            background: T.white,
            border: `1px solid ${T.border}`,
            borderRadius: 8, overflow: "hidden",
            boxShadow: "0 4px 24px rgba(30,26,46,0.06)",
            marginBottom: 12,
          }}>
            <img src={IMG.dashboard} alt="Restaurant admin dashboard"
              style={{ width: "100%", display: "block" }}
              onError={e => { e.target.parentElement.style.display = "none"; }}
            />
          </div>
          <div style={{
            display: "grid",
            gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4,1fr)",
            gap: 10,
          }}>
            {[
              { Icon: ListOrdered, label: "Live orders at a glance" },
              { Icon: TrendingUp, label: "Revenue tracked daily" },
              { Icon: TableProperties, label: "Tables & QR codes" },
              { Icon: LayoutDashboard, label: "Full menu management" },
            ].map((item, i) => (
              <div key={i} style={{
                background: T.white,
                border: `1px solid ${T.border}`,
                borderRadius: 8, padding: "12px 14px",
                display: "flex", alignItems: "center", gap: 10,
              }}>
                <item.Icon size={16} color={T.violet} strokeWidth={1.8} style={{ flexShrink: 0 }} />
                <span style={{ fontSize: isMobile ? 11 : 12, color: T.textSecondary, lineHeight: 1.3 }}>{item.label}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ══════════════════════════════════════════
          FOR WHO
      ══════════════════════════════════════════ */}
      <section id="for-restaurants" style={{ maxWidth: maxW, margin: "0 auto", padding: `0 ${px} ${secPB}` }}>
        <Reveal>
          <SectionLabel text="Who Is It For" />
          <h2 style={{
            fontSize: "clamp(20px,3vw,28px)", fontWeight: 600,
            color: T.textPrimary, letterSpacing: "-0.3px",
            marginBottom: 24,
          }}>
            Built for diners & restaurants alike
          </h2>
        </Reveal>
        <div style={{
          display: "grid",
          gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr",
          gap: 12, alignItems: "start",
        }}>
          <AudienceCard Icon={Users} title="For Customers" delay={0}
            sub="The easiest way to order at any restaurant"
            items={[
              "Scan the table QR — menu opens in seconds",
              "Browse food photos, categories & descriptions",
              "Add to cart, adjust quantities, confirm order",
              "Reorder more items anytime during your visit",
              "No app to install, no account needed ever",
              "Works on every smartphone with a browser",
            ]}
          />
          <AudienceCard Icon={ChefHat} title="For Restaurants" delay={0.08}
            sub="A smarter way to manage your floor"
            items={[
              "Live dashboard with orders, revenue & table status",
              "Update prices or mark sold-out in seconds",
              "Unique QR codes per table, rotate anytime for security",
              "Orders go straight to you — no phone calls or confusion",
              "Sign in with Google for quick, easy access",
              "Monitor every active table session in real time",
            ]}
          />
        </div>
      </section>

      {/* ══════════════════════════════════════════
          COMPARISON
      ══════════════════════════════════════════ */}
      <section style={{ maxWidth: 920, margin: "0 auto", padding: `0 ${px} ${secPB}` }}>
        <Reveal>
          <SectionLabel text="The Difference" />
          <h2 style={{
            fontSize: "clamp(20px,3vw,28px)", fontWeight: 600,
            color: T.textPrimary, letterSpacing: "-0.3px",
            marginBottom: 24,
          }}>
            Old way vs QRMenu way
          </h2>
        </Reveal>
        <Reveal delay={0.08}>
          <div style={{
            background: T.white,
            border: `1px solid ${T.border}`,
            borderRadius: 8, overflow: "hidden",
          }}>
            {/* Header */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", background: T.whisper }}>
              {[
                { icon: <XCircle size={13} color={T.textMuted} strokeWidth={2} />, label: "The Old Way", color: T.textMuted },
                { icon: <CheckCircle2 size={13} color={T.violet} strokeWidth={2} />, label: "With QRMenu", color: T.violet },
              ].map((col, i) => (
                <div key={i} style={{
                  padding: isMobile ? "10px 12px" : "12px 20px",
                  display: "flex", alignItems: "center", gap: 6,
                  fontSize: 11, fontWeight: 500, color: col.color,
                  textTransform: "uppercase", letterSpacing: "0.5px",
                  borderRight: i === 0 ? `1px solid ${T.border}` : "none",
                }}>
                  {col.icon}{col.label}
                </div>
              ))}
            </div>
            {[
              ["Wait for a waiter to bring a menu", "Menu opens the moment you sit down"],
              ["Printed menus — prices often outdated", "Every change goes live instantly"],
              ["Flag someone down to place an order", "Order directly from your phone"],
              ["One shot to order, then wait", "Add more items anytime during your visit"],
              ["Waiter relays orders verbally to kitchen", "Orders go straight to the kitchen"],
              ["Static QR codes that can't be changed", "Secure tokens, rotatable anytime"],
            ].map(([old, neo], i) => (
              <div key={i} style={{
                display: "grid", gridTemplateColumns: "1fr 1fr",
                borderTop: `1px solid ${T.border}`,
                background: i % 2 === 0 ? T.white : "rgba(240,238,255,0.3)",
              }}>
                <div style={{
                  padding: isMobile ? "12px 12px" : "14px 20px",
                  fontSize: isMobile ? 12 : 13, color: T.textSecondary, lineHeight: 1.5,
                  borderRight: `1px solid ${T.border}`,
                  display: "flex", alignItems: "flex-start", gap: 8,
                }}>
                  <XCircle size={13} color={T.textMuted} strokeWidth={1.8} style={{ marginTop: 2, flexShrink: 0 }} />
                  {old}
                </div>
                <div style={{
                  padding: isMobile ? "12px 12px" : "14px 20px",
                  fontSize: isMobile ? 12 : 13, color: T.textPrimary, lineHeight: 1.5,
                  display: "flex", alignItems: "flex-start", gap: 8,
                }}>
                  <CheckCircle2 size={13} color={T.violet} strokeWidth={1.8} style={{ marginTop: 2, flexShrink: 0 }} />
                  {neo}
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ══════════════════════════════════════════
          CTA BANNER
      ══════════════════════════════════════════ */}
      <section style={{ maxWidth: maxW, margin: "0 auto", padding: `0 ${px} ${secPB}` }}>
        <Reveal>
          <div style={{
            background: T.violet,
            borderRadius: 8,
            padding: isMobile ? "40px 24px" : "56px 64px",
            textAlign: "center",
            position: "relative", overflow: "hidden",
          }}>
            {/* subtle orb */}
            <div style={{
              position: "absolute", width: "50%", height: "200%",
              borderRadius: "50%",
              background: "rgba(255,255,255,0.06)",
              top: "-50%", left: "25%", pointerEvents: "none",
            }} />
            <div style={{
              fontSize: 11, fontWeight: 500, color: "rgba(255,255,255,0.6)",
              textTransform: "uppercase", letterSpacing: "0.6px", marginBottom: 10,
            }}>Get Started Today</div>
            <h2 style={{
              fontSize: "clamp(20px,3vw,32px)", fontWeight: 600,
              color: T.white, letterSpacing: "-0.3px",
              marginBottom: 10, lineHeight: 1.25,
            }}>
              Ready to transform your dining experience?
            </h2>
            <p style={{
              fontSize: 14, color: "rgba(255,255,255,0.7)",
              maxWidth: 420, margin: "0 auto 28px", lineHeight: 1.65,
            }}>
              QRMenu is in beta. Set up your restaurant, generate your first QR code, and go live in minutes.
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              <button onClick={() => scrollTo("features")} style={{
                height: 36, padding: "0 18px",
                background: T.white, color: T.violet,
                border: "none", borderRadius: 6,
                fontSize: 13, fontWeight: 600, cursor: "pointer",
                display: "flex", alignItems: "center", gap: 6,
                transition: "opacity 0.15s",
              }}
                onMouseEnter={e => e.currentTarget.style.opacity = "0.88"}
                onMouseLeave={e => e.currentTarget.style.opacity = "1"}
              >
                <ArrowRight size={14} strokeWidth={2.5} />
                Start for Free
              </button>
              <button onClick={() => scrollTo("how-it-works")} style={{
                height: 36, padding: "0 18px",
                background: "transparent", color: T.white,
                border: "1px solid rgba(255,255,255,0.3)",
                borderRadius: 6, fontSize: 13, fontWeight: 500, cursor: "pointer",
                transition: "border-color 0.15s, background 0.15s",
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.6)"; e.currentTarget.style.background = "rgba(255,255,255,0.08)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.3)"; e.currentTarget.style.background = "transparent"; }}
              >
                Learn More
              </button>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ══════════════════════════════════════════
          FOOTER
      ══════════════════════════════════════════ */}
      <footer style={{
        borderTop: `1px solid ${T.border}`,
        background: T.white,
        padding: `clamp(32px,5vw,48px) ${px}`,
      }}>
        <div style={{
          maxWidth: maxW, margin: "0 auto",
          display: "flex",
          flexDirection: isMobile ? "column" : "row",
          justifyContent: "space-between",
          alignItems: isMobile ? "flex-start" : "flex-start",
          gap: 32,
        }}>
          {/* Brand block */}
          <div style={{ maxWidth: 240 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <div style={{
                width: 26, height: 26, borderRadius: 6, background: T.violet,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <QrCode size={13} color={T.white} strokeWidth={2} />
              </div>
              <span style={{ fontSize: 13, fontWeight: 600, color: T.textPrimary }}>QRMenu</span>
              <span style={{
                fontSize: 9, fontWeight: 600, background: T.whisper,
                color: T.violet, border: `1px solid ${T.border}`,
                padding: "1px 6px", borderRadius: 4,
                textTransform: "uppercase", letterSpacing: "0.5px",
              }}>Beta</span>
            </div>
            <p style={{ fontSize: 13, color: T.textSecondary, lineHeight: 1.6 }}>
              Turning every table into a seamless dining experience.
            </p>
          </div>

          {/* Link columns */}
          <div style={{ display: "flex", gap: isMobile ? 40 : 64, flexWrap: "wrap" }}>
            {[
              { heading: "Product", links: ["How It Works", "Features", "For Restaurants"] },
              { heading: "Company", links: ["About", "Contact", "Privacy"] },
            ].map(col => (
              <div key={col.heading}>
                <div style={{
                  fontSize: 11, fontWeight: 500, color: T.textMuted,
                  textTransform: "uppercase", letterSpacing: "0.6px", marginBottom: 12,
                }}>{col.heading}</div>
                {col.links.map(l => (
                  <div key={l} style={{ marginBottom: 8 }}>
                    <a href="#" style={{ fontSize: 13, color: T.textSecondary, textDecoration: "none", transition: "color 0.15s" }}
                      onMouseEnter={e => e.target.style.color = T.violet}
                      onMouseLeave={e => e.target.style.color = T.textSecondary}
                    >{l}</a>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{
          maxWidth: maxW, margin: "24px auto 0",
          paddingTop: 20, borderTop: `1px solid ${T.border}`,
          display: "flex",
          flexDirection: isMobile ? "column" : "row",
          justifyContent: "space-between", alignItems: "center",
          gap: 6, textAlign: isMobile ? "center" : "left",
        }}>
          <span style={{ fontSize: 12, color: T.textMuted }}>v0.2.0 · 2026 · QRMenu Beta</span>
          <span style={{ fontSize: 12, color: T.textMuted }}>Built with ❤️ for restaurants and diners</span>
        </div>
      </footer>

    </div>
  );
}