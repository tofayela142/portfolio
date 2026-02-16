import { ReactNode, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Menu, X, Eye, LogOut, Home, User, FileText, Box, Palette, Mail, MessageSquare, FileCheck, ArrowLeft } from "lucide-react";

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

  // prevent body scroll when mobile drawer open
  useEffect(() => {
    const prev = document.body.style.overflow;
    if (mobileOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = prev;
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  // keyboard + focus trap for mobile drawer only
  useEffect(() => {
    if (!mobileOpen) return;
    previouslyFocusedRef.current = document.activeElement;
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
    { to: "/admin/resume", label: "Resume", icon: FileCheck },
    { to: "/admin/projects", label: "Projects", icon: Box },
    { to: "/admin/blog", label: "Blog", icon: FileText },
    { to: "/admin/inbox", label: "Inbox", icon: Mail },
    { to: "/admin/comments", label: "Comments", icon: MessageSquare },
    { to: "/admin/theme", label: "Theme", icon: Palette },
  ];

  const NavContent = ({ onClickLink }: { onClickLink?: () => void }) => (
    <>
      <div className="p-4 border-b border-border/50 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-heading font-bold text-foreground">Admin Panel</h2>
          {profile?.username && <p className="text-xs text-muted-foreground mt-1">@{profile.username}</p>}
        </div>
        <button onClick={onClickLink} className="p-2 rounded-md text-muted-foreground hover:text-foreground md:hidden" aria-label="Close navigation">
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
              onClick={onClickLink}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}
            >
              <Icon size={18} />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border/50 space-y-2">
        {profile?.username && (
          <Link
            to={`/u/${profile.username}`}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-primary hover:bg-secondary transition-all w-full"
          >
            <Eye size={16} />
            Preview Portfolio
          </Link>
        )}
        <button onClick={handleSignOut} className="hidden md:flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all w-full">
          <LogOut size={16} />
          Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Desktop aside (left) */}
      <aside className="hidden md:flex md:flex-col w-72 fixed left-0 top-0 h-full bg-card/95 border-r border-border/70 z-50">
        <div className="flex flex-col h-full">
          <NavContent />
        </div>
      </aside>

      {/* Mobile drawer backdrop (right side) - only show on mobile */}
      {mobileOpen && <div className="fixed inset-0 bg-black/50 z-[70] md:hidden" onClick={() => setMobileOpen(false)} />}
      
      {/* Mobile drawer (right side) - slides in from right */}
      <aside
        ref={drawerRef as any}
        className={`fixed right-0 top-0 h-screen w-[85%] md:hidden max-w-[400px] bg-card/100 backdrop-blur-sm border-l border-border/80 transform transition-transform duration-300 shadow-lg z-[71] ${
          mobileOpen ? "translate-x-0" : "translate-x-full"
        } flex flex-col`}
        role="dialog"
        aria-modal={mobileOpen}
      >
          <div className="p-4 border-b border-border/50 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-heading font-bold text-foreground">Admin Panel</h2>
              {profile?.username && <p className="text-xs text-muted-foreground mt-1">@{profile.username}</p>}
            </div>
            <button ref={closeBtnRef} onClick={() => setMobileOpen(false)} className="p-2 rounded-md text-muted-foreground hover:text-foreground" aria-label="Close navigation">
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
                </Link>
              );
            })}
            <button
              onClick={async () => {
                await handleSignOut();
                setMobileOpen(false);
              }}
              className="md:hidden w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all text-left"
            >
              <LogOut size={18} />
              Sign Out
            </button>
            {profile?.username && (
              <button
                onClick={() => {
                  window.location.href = `/u/${profile.username}`;
                }}
                className="md:hidden w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-primary hover:bg-secondary transition-all text-left"
              >
                <Eye size={18} />
                Preview Portfolio
              </button>
            )}
          </nav>

          <div className="p-4 border-t border-border/50 space-y-2">
            {profile?.username && (
              <Link to={`/u/${profile.username}`} className="hidden md:flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-primary hover:bg-secondary transition-all w-full">
                <Eye size={16} />
                Preview Portfolio
              </Link>
            )}
          </div>
        </aside>

      {/* Main content - add left margin on md to avoid overlap with desktop aside */}
      <main className={`flex-1 md:ml-72 flex flex-col ${mobileOpen ? "md:pointer-events-auto pointer-events-none" : ""}`}>
        <header className="border-b border-border/50 bg-card/30 px-4 md:px-8 py-4 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                if (profile?.username) {
                  window.location.href = `/u/${profile.username}`;
                }
              }}
              className="p-2 rounded-md text-muted-foreground hover:text-primary hover:bg-secondary transition-all"
              title="Back to portfolio"
            >
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-lg md:text-2xl font-heading font-bold text-foreground">{title}</h1>
          </div>
          <div>
            <button className="md:hidden p-2 rounded-md text-muted-foreground hover:text-foreground" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
              <Menu size={18} />
            </button>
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
