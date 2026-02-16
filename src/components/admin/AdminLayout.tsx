import { ReactNode, useEffect, useState, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Menu, X, Eye, LogOut, Home, User, FileText, Box, Users } from "lucide-react";

type Props = {
  title?: string;
  children?: ReactNode;
};

const AdminLayout = ({ title = "Admin", children }: Props) => {
  const { profile, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const drawerRef = useRef<HTMLElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previouslyFocusedRef = useRef<Element | null>(null);

  // Prevent background scrolling when drawer is open
  useEffect(() => {
    const prev = document.body.style.overflow;
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = prev;
    }
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  // Focus management & keyboard accessibility (Escape to close, trap Tab inside drawer)
  useEffect(() => {
    if (!mobileOpen) return;

    previouslyFocusedRef.current = document.activeElement;
    // focus the close button when opening
    setTimeout(() => closeBtnRef.current?.focus(), 50);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setMobileOpen(false);
        return;
      }

      if (e.key !== "Tab") return;

      const container = drawerRef.current;
      if (!container) return;
      const focusable = Array.from(
        container.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => (el.offsetWidth || el.offsetHeight || el.getClientRects().length));

      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      // restore previous focus
      try {
        (previouslyFocusedRef.current as HTMLElement | null)?.focus?.();
      } catch {}
    };
  }, [mobileOpen]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const sidebarLinks = [
    { to: "/admin", label: "Dashboard", icon: Home },
    { to: "/admin/profile", label: "Profile", icon: User },
    { to: "/admin/projects", label: "Projects", icon: Box },
    { to: "/admin/blog", label: "Blog", icon: FileText },
  ];

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Drawer overlay */}
      <div className={`fixed inset-0 ${mobileOpen ? "pointer-events-auto" : "pointer-events-none"}`} aria-hidden={!mobileOpen}>
        <div
          className={`absolute inset-0 bg-black/40 transition-opacity duration-200 z-[70] ${mobileOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
          onClick={() => setMobileOpen(false)}
        />

        <aside
          className={`absolute left-0 top-0 h-full w-[85%] md:w-72 max-w-[400px] bg-card/100 backdrop-blur-sm border-r border-border/80 transform transition-transform duration-300 shadow-lg z-[71] ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          } flex flex-col`}
          role="dialog"
          aria-modal={mobileOpen}
        >
          <div className="p-4 border-b border-border/50 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-heading font-bold text-foreground">Admin Panel</h2>
              {profile?.username && <p className="text-xs text-muted-foreground mt-1">@{profile.username}</p>}
            </div>
            <button onClick={() => setMobileOpen(false)} className="p-2 rounded-md text-muted-foreground hover:text-foreground">
              <X size={18} />
            </button>
          </div>

          <nav className="py-4 px-2 space-y-0.5 overflow-y-auto flex-1">
            {sidebarLinks.map((link) => {
              const Icon = link.icon as any;
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  }`}
                >
                  <Icon size={18} />
                  {link.label}
                <aside
                  ref={drawerRef as any}
                  className={`absolute left-0 top-0 h-full w-[85%] md:w-72 max-w-[400px] bg-card/100 backdrop-blur-sm border-r border-border/80 transform transition-transform duration-300 shadow-lg z-[71] ${
                    mobileOpen ? "translate-x-0" : "-translate-x-full"
                  } flex flex-col`}
          <div className="p-4 border-t border-border/50 space-y-2">
            {profile?.username && (
              <a href={`/u/${profile.username}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-primary hover:bg-secondary transition-all w-full">
                <Eye size={16} />
                Preview Portfolio
              </a>
            )}
            <button onClick={handleSignOut} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all w-full">
                    <button ref={closeBtnRef} onClick={() => setMobileOpen(false)} className="p-2 rounded-md text-muted-foreground hover:text-foreground">
              Sign Out
            </button>
          </div>
        </aside>
      </div>

      {/* Main content */}
      <main className="flex-1 flex flex-col">
        <header className="border-b border-border/50 bg-card/30 px-4 md:px-8 py-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-2 rounded-md text-muted-foreground hover:text-foreground" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
              <Menu size={18} />
            </button>
            <h1 className="text-lg md:text-2xl font-heading font-bold text-foreground">{title}</h1>
          </div>
        </header>

        <div className="p-4 md:p-8">
          <div className="w-full max-w-full md:max-w-5xl mx-auto">{children}</div>
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
