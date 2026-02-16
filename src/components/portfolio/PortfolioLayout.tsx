import { useEffect, useState, ReactNode, createContext, useContext, useMemo } from "react";
import { useParams, Link, useLocation, useNavigate } from "react-router-dom";
import { getProfileByUsername, getTheme, isDemoUsername, getGlobalStats, incrementSiteVisit } from "@/lib/firestore";
import { User, Users, Menu, X } from "lucide-react";

export interface PortfolioProfile {
  id: string;
  user_id: string;
  username: string;
  full_name: string | null;
  headline: string | null;
  bio: string | null;
  avatar_url: string | null;
  location: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  email_public: string | null;
  followers?: number | null;
}

const PortfolioContext = createContext<PortfolioProfile | null>(null);

export const usePortfolioProfile = () => {
  const profile = useContext(PortfolioContext);
  if (!profile) throw new Error("usePortfolioProfile must be used within PortfolioLayout");
  return profile;
};

interface PortfolioLayoutProps {
  children: ReactNode;
  forceUsername?: string;
}

const fontPresetMap: Record<string, { heading: string; body: string; import: string }> = {
  default: { heading: "'Space Grotesk', sans-serif", body: "'Inter', sans-serif", import: "" },
  modern: { heading: "'Poppins', sans-serif", body: "'Open Sans', sans-serif", import: "https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&family=Open+Sans:wght@400;600&display=swap" },
  elegant: { heading: "'Playfair Display', serif", body: "'Lato', sans-serif", import: "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Lato:wght@400;700&display=swap" },
  mono: { heading: "'JetBrains Mono', monospace", body: "'IBM Plex Sans', sans-serif", import: "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=IBM+Plex+Sans:wght@400;600&display=swap" },
  bold: { heading: "'Bebas Neue', sans-serif", body: "'Roboto', sans-serif", import: "https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Roboto:wght@400;500;700&display=swap" },
};

function hexToHSL(hex: string): string {
  let r = parseInt(hex.slice(1, 3), 16) / 255;
  let g = parseInt(hex.slice(3, 5), 16) / 255;
  let b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

interface ThemeSettings {
  primary_color: string;
  mode: string;
  font_preset: string;
  button_style: string;
  gradient_enabled: boolean;
}

const PortfolioLayout = ({ children, forceUsername }: PortfolioLayoutProps) => {
  const { username: paramUsername } = useParams<{ username: string }>();
  const username = forceUsername || paramUsername;
  const [profile, setProfile] = useState<PortfolioProfile | null>(null);
  const [theme, setTheme] = useState<ThemeSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [globalStats, setGlobalStats] = useState<{ visits: number; portfoliosCreated: number } | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!username) return;
    getProfileByUsername(username)
      .then((data) => {
        if (data) {
          const p = { ...data, username: data.username ?? username } as PortfolioProfile;
          setProfile(p);

          // profile state set; metadata will be applied by a dedicated effect
          // (avoid manipulating document here so the logic is centralized)

          getTheme(data.id)
            .then((themeData) => {
              if (themeData) {
                setTheme({
                  primary_color: themeData.primary_color || "#00d4ff",
                  mode: themeData.mode || "dark",
                  font_preset: themeData.font_preset || "default",
                  button_style: themeData.button_style || "rounded",
                  gradient_enabled: themeData.gradient_enabled || false,
                });
              }
              setLoading(false);
            })
            .catch(() => setLoading(false));
          // Load platform-wide stats for footer (visits, portfoliosCreated)
          getGlobalStats()
            .then((s) => {
              console.log("[PortfolioLayout] Global stats loaded:", JSON.stringify(s));
              console.log("[PortfolioLayout] portfoliosCreated value:", s.portfoliosCreated);
              setGlobalStats(s);
            })
            .catch((err) => {
              console.error("[PortfolioLayout] Failed to load global stats:", err);
            });
        } else {
          setNotFound(true);
          setLoading(false);
        }
      })
      .catch(() => {
        setNotFound(true);
        setLoading(false);
      });
  }, [username]);

  // Count a visit on every navigation within the portfolio (counts multiple visits
  // by the same user/device). Refresh the global stats after incrementing.
  useEffect(() => {
    if (!username) return;
    (async () => {
      try {
        await incrementSiteVisit();
        const updated = await getGlobalStats();
        console.log("[PortfolioLayout] Updated stats from navigation:", JSON.stringify(updated));
        console.log("[PortfolioLayout] Setting globalStats with portfoliosCreated:", updated.portfoliosCreated);
        setGlobalStats(updated);
      } catch (err) {
        console.error("[PortfolioLayout] Error refreshing stats on navigation:", err);
      }
    })();
  }, [username, location.pathname]);

  // Debug effect: log globalStats whenever it changes
  useEffect(() => {
    if (globalStats) {
      console.log("[PortfolioLayout] globalStats state changed:", JSON.stringify(globalStats));
    }
  }, [globalStats]);

  // Update document title and meta description whenever profile changes
  useEffect(() => {
    if (!profile) return;
    if (typeof document === "undefined") return;
    const name = profile.full_name || profile.username;
    document.title = `${name} | Portfolio`;

    const description = `${name}'s professional portfolio showcasing projects, experience, and skills.`;
    let meta = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.appendChild(meta);
    }
    meta.content = description;
  }, [profile]);

  // Build theme style overrides (must be before early returns)
  const themeStyle = useMemo(() => {
    if (!theme) return {};
    const hsl = hexToHSL(theme.primary_color);
    const fontConfig = fontPresetMap[theme.font_preset] || fontPresetMap.default;
    return {
      "--primary": hsl,
      "--font-heading": fontConfig.heading,
      "--font-body": fontConfig.body,
    } as React.CSSProperties;
  }, [theme]);

  const fontImportUrl = theme ? (fontPresetMap[theme.font_preset]?.import || "") : "";
  const isDark = !theme || theme.mode === "dark";

  // Render a skeleton layout while loading to avoid a black flash
  if (loading) {
    return (
      <div style={{ ...themeStyle, fontFamily: "var(--font-body)" }} className="min-h-screen flex flex-col bg-background text-foreground">
        <nav className="fixed top-0 left-0 right-0 z-50 glass">
          <div className="max-w-6xl mx-auto flex items-center justify-between h-16 px-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-card/60 animate-pulse" />
              <div className="h-4 w-40 bg-card/60 rounded-md animate-pulse" />
            </div>
            <div className="flex items-center gap-2">
              <div className="h-3 w-14 bg-card/60 rounded-md animate-pulse" />
              <div className="h-3 w-10 bg-card/60 rounded-md animate-pulse md:hidden" />
            </div>
          </div>
        </nav>

        <main className="flex-1 pt-16">
          <section className="min-h-[60vh] flex items-center">
            <div className="container-narrow w-full">
              <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-10 items-center">
                <div className="w-48 h-48 md:w-56 md:h-56 rounded-full bg-card/60 animate-pulse" />
                <div className="space-y-4">
                  <div className="h-8 w-64 bg-card/60 rounded-md animate-pulse" />
                  <div className="h-4 w-96 bg-card/60 rounded-md animate-pulse" />
                  <div className="flex gap-3 mt-4">
                    <div className="h-10 w-32 bg-card/60 rounded-md animate-pulse" />
                    <div className="h-10 w-32 bg-card/60 rounded-md animate-pulse" />
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="py-4 px-4 md:px-6">
            <div className="container-narrow">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="glass rounded-xl px-6 py-4 border border-border/50 animate-pulse" />
                ))}
              </div>
            </div>
          </section>
        </main>

        <footer className="border-t border-border/50 bg-card/30 py-6 px-4 text-center space-y-1">
          <div className="h-4 w-48 bg-card/60 rounded-md mx-auto animate-pulse" />
          <div className="h-3 w-32 bg-card/50 rounded-md mx-auto animate-pulse" />
        </footer>
      </div>
    );
  }

  if (notFound || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <User size={48} className="text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-heading font-bold text-foreground">Portfolio not found</h1>
          <p className="text-muted-foreground mt-2">The username "{username}" doesn't exist.</p>
          <Link to="/" className="inline-block mt-4 text-primary hover:underline">Go Home</Link>
        </div>
      </div>
    );
  }

  const navLinks = [
    { to: `/u/${username}`, label: "Home" },
    { to: `/u/${username}/about`, label: "About" },
    { to: `/u/${username}/projects`, label: "Projects" },
    { to: `/u/${username}/blog`, label: "Blog" },
    { to: `/u/${username}/contact`, label: "Contact" },
  ];

  return (
    <PortfolioContext.Provider value={profile}>
      {fontImportUrl && <link rel="stylesheet" href={fontImportUrl} />}
      <div className={`min-h-screen flex flex-col ${isDark ? "dark" : "light"}`} style={{ ...themeStyle, fontFamily: "var(--font-body)" }}>
        <nav className="fixed top-0 left-0 right-0 z-50 glass">
          <div className="max-w-6xl mx-auto flex items-center justify-between h-16 px-4">
            <Link to={`/u/${username}`} className="flex items-center gap-2">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt="" className="w-8 h-8 rounded-full object-cover" />
              ) : (
                <img src="/Pro.png" alt="" className="w-8 h-8 rounded-full object-cover" />
              )}
              <span className="text-lg font-heading font-bold text-foreground">
                {profile.full_name || username}
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                    location.pathname === link.to
                      ? "text-primary bg-primary/10"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-secondary transition-colors"
            >
              {mobileMenuOpen ? (
                <X size={20} className="text-foreground" />
              ) : (
                <Menu size={20} className="text-foreground" />
              )}
            </button>
          </div>

          {/* Mobile Navigation Dropdown */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-border/50 bg-card/50 backdrop-blur-sm">
              <div className="container-narrow py-2">
                {navLinks.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                      location.pathname === link.to
                        ? "text-primary bg-primary/10"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </nav>

        <main className={`flex-1 pt-16 transition-opacity duration-500 ${loading ? "opacity-0" : "opacity-100"}`}>{children}</main>

        {/* Platform Statistics (same structure as Home / Developer page) */}
        {globalStats && isDemoUsername(username || "") && (
          <>
            {console.log("[PortfolioLayout RENDER] About to render stats with portfoliosCreated:", globalStats.portfoliosCreated)}
            <section className="py-12 bg-card/30 border-t border-border/50">
            <div className="container-narrow">
              <div className="text-center mb-6">
                <h2 className="text-2xl font-heading font-bold text-foreground">Platform Statistics</h2>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-8 text-sm mb-8">
                <div className="glass rounded-xl px-6 py-4 border border-border/50">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Total Site Visits</p>
                  <p className="text-2xl font-heading font-bold text-primary">{globalStats.visits.toLocaleString()}</p>
                </div>
                <div className="glass rounded-xl px-6 py-4 border border-border/50">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Total Portfolios Created</p>
                  <p className="text-2xl font-heading font-bold text-primary">{globalStats.portfoliosCreated.toLocaleString()}</p>
                </div>
              </div>
              <div className="flex justify-center">
                <button
                  onClick={() => navigate("/all-users")}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg font-medium transition-colors"
                >
                  <Users size={18} />
                  All Portfolio Users
                </button>
              </div>
            </div>
          </section>
          </>
        )}

        <footer className="border-t border-border/50 bg-card/30 py-6 px-4 text-center space-y-3">
          <div className="flex justify-center">
            <Link to="/all-users" className="text-sm text-primary hover:underline">
              View all portfolio users
            </Link>
          </div>
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} {profile.full_name}. All rights reserved.
            </p>
            <p className="text-xs text-muted-foreground/60">Developed by Sheikh Torikul Islam</p>
          </div>
        </footer>
      </div>
    </PortfolioContext.Provider>
  );
};

export default PortfolioLayout;
