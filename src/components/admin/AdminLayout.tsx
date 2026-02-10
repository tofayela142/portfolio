import { ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  User, FileText, FolderOpen, PenSquare, Mail, MessageSquare,
  Palette, Eye, LogOut, LayoutDashboard, ChevronLeft
} from "lucide-react";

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

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border/50 bg-card/30 flex flex-col fixed h-full">
        <div className="p-4 border-b border-border/50">
          <Link to={profile?.username ? `/u/${profile.username}` : "/"} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-3">
            <ChevronLeft size={14} />
            Back to site
          </Link>
          <h2 className="text-lg font-heading font-bold text-gradient">Admin Panel</h2>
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

      {/* Main Content */}
      <main className="flex-1 ml-64">
        <header className="border-b border-border/50 bg-card/30 px-8 py-5">
          <h1 className="text-2xl font-heading font-bold text-foreground">{title}</h1>
        </header>
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
};

export default AdminLayout;
