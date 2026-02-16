import { ReactNode, useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  User, FileText, FolderOpen, PenSquare, Mail, MessageSquare,
  Palette, Eye, LogOut, LayoutDashboard, ChevronLeft
} from "lucide-react";
import { Menu, X } from "lucide-react";

const sidebarLinks = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { to: "/admin/profile", label: "Profile", icon: User },
  { to: "/admin/resume", label: "Resume / CV", icon: FileText },
  { to: "/admin/projects", label: "Projects", icon: FolderOpen },
  { to: "/admin/blog", label: "Blog", icon: PenSquare },
  { to: "/admin/inbox", label: "Inbox", icon: Mail },
  { to: "/admin/comments", label: "Comments", icon: MessageSquare },
  { to: "/admin/theme", label: "Theme", icon: Palette },
];

interface AdminLayoutProps {
  children: ReactNode;
  title: string;
}

const AdminLayout = ({ children, title }: AdminLayoutProps) => {
  const { profile, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  useEffect(() => {
    // Lock body scroll when mobile drawer is open to avoid background interaction
    if (mobileOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
    return;
  }, [mobileOpen]);

  return (
    <div className={`min-h-screen flex bg-background ${mobileOpen ? "overflow-hidden" : ""}`}>
      {/* Sidebar (desktop) */}
      <aside className="hidden md:flex w-64 border-r border-border/50 bg-card/30 flex-col fixed h-full">
        <div className="p-4 border-b border-border/50">
          <button
            onClick={() => {
              const url = profile?.username ? `/u/${profile.username}` : "/";
              if (typeof window !== "undefined" && window.innerWidth < 768) {
                window.open(url, "_blank");
              } else {
                window.location.href = url;
              }
            }}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-3"
          >
            <ChevronLeft size={14} />
            Back to site
          </button>
          <h2 className="text-lg font-heading font-bold text-foreground">Admin Panel</h2>
          {profile?.username && (
            <p className="text-xs text-muted-foreground mt-1">@{profile.username}</p>
          )}
        </div>

        <nav className="flex-1 py-4 px-2 space-y-0.5 overflow-y-auto">
          {sidebarLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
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
              target="_blank"
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-primary hover:bg-secondary transition-all w-full"
            >
              <Eye size={16} />
              Preview Portfolio
            </Link>
          )}
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all w-full"
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile sidebar (drawer) */}
      <div className={`fixed inset-0 md:hidden ${mobileOpen ? 'pointer-events-auto' : 'pointer-events-none'}`} aria-hidden={!mobileOpen}>
        <div
          className={`absolute inset-0 bg-black/40 transition-opacity z-[9998] ${mobileOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
          onClick={() => setMobileOpen(false)}
        />
        <div
          className={`absolute left-0 top-0 h-full w-72 bg-card/80 border-r border-border/70 transform transition-transform z-[9999] ${mobileOpen ? 'translate-x-0 pointer-events-auto' : '-translate-x-full pointer-events-none'} md:static md:translate-x-0`}
        >
          <div className="p-4 border-b border-border/50 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-heading font-bold text-gradient">Admin Panel</h2>
              {profile?.username && <p className="text-xs text-muted-foreground mt-1">@{profile.username}</p>}
            </div>
            <button onClick={() => setMobileOpen(false)} className="p-2 rounded-md text-muted-foreground hover:text-foreground">
              <X size={18} />
            </button>
          </div>
          <nav className="py-4 px-2 space-y-0.5 overflow-y-auto h-[calc(100%-160px)]">
            {sidebarLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                  }`}
                >
                  <Icon size={18} />
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <div className="p-4 border-t border-border/50 space-y-2 absolute bottom-0 left-0 right-0">
            {profile?.username && (
              <Link
                to={`/u/${profile.username}`}
                target="_blank"
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-primary hover:bg-secondary transition-all w-full"
              >
                <Eye size={16} />
                Preview Portfolio
              </Link>
            )}
            <button
              onClick={async () => { await handleSignOut(); setMobileOpen(false); }}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all w-full"
            >
              <LogOut size={16} />
              Sign Out
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 ml-0 md:ml-64">
        <header className="border-b border-border/50 bg-card/30 px-4 md:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="md:hidden p-2 rounded-md text-muted-foreground hover:text-foreground" onClick={() => setMobileOpen(true)}>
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
