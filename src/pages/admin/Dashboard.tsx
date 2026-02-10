import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getDashboardCounts } from "@/lib/firestore";
import { FolderOpen, PenSquare, Mail, MessageSquare, Globe, ExternalLink, Eye, Users } from "lucide-react";
import { Link } from "react-router-dom";

const Dashboard = () => {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState({
    projects: 0,
    posts: 0,
    messages: 0,
    comments: 0,
    postViews: 0,
    followers: 0,
  });

  useEffect(() => {
    if (!user) return;
    getDashboardCounts(user.uid).then(setStats);
  }, [user]);

  const statCards = [
    { label: "Projects", value: stats.projects, icon: FolderOpen, to: "/admin/projects" },
    { label: "Blog Posts", value: stats.posts, icon: PenSquare, to: "/admin/blog" },
    { label: "Messages", value: stats.messages, icon: Mail, to: "/admin/inbox" },
    { label: "Comments", value: stats.comments, icon: MessageSquare, to: "/admin/comments" },
    { label: "Blog Views", value: stats.postViews, icon: Eye, to: "/admin/blog" },
    { label: "Followers", value: stats.followers, icon: Users, to: "/admin/profile" },
  ];

  const siteOrigin = typeof window !== "undefined" ? window.location.origin : "";
  const portfolioUrl = profile?.username ? `${siteOrigin}/u/${profile.username}` : "";

  return (
    <AdminLayout title="Dashboard">
      <div className="mb-8">
        <h2 className="text-xl font-heading font-semibold text-foreground">
          Welcome back, {profile?.full_name || "Admin"}!
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          {profile?.username ? (
            <>
              Your portfolio:{" "}
              <a href={`/u/${profile.username}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                /u/{profile.username}
              </a>
            </>
          ) : (
            <>
              Set a username in{" "}
              <Link to="/admin/profile" className="text-primary hover:underline">Profile</Link> to get your portfolio URL.
            </>
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="glass rounded-xl p-6 hover:border-primary/30 transition-all group"
            >
              <div className="flex items-start justify-between mb-3">
                <Icon size={22} className="text-primary" />
                <span className="text-3xl font-heading font-bold text-foreground">
                  {card.value}
                </span>
              </div>
              <p className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                {card.label}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Domain & deployment (replaces Supabase/Lovable domain mapping) */}
      <div className="mt-10 glass rounded-xl p-6 border border-border/50">
        <h3 className="text-lg font-heading font-semibold text-foreground mb-3 flex items-center gap-2">
          <Globe size={20} className="text-primary" />
          Domain & deployment
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          Your app is deployed on Netlify. Use the links below and Netlify’s domain settings to point a custom domain to this portfolio.
        </p>
        {portfolioUrl ? (
          <div className="space-y-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Portfolio URL</p>
              <a
                href={portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-primary hover:underline break-all"
              >
                {portfolioUrl}
                <ExternalLink size={14} />
              </a>
            </div>
            <div className="pt-2 border-t border-border/50">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Custom domain</p>
              <p className="text-sm text-muted-foreground">
                In the <strong>Netlify Dashboard</strong>: go to <strong>Site configuration → Domain management → Domains</strong>. Add your custom domain (e.g. www.yoursite.com) and follow the DNS instructions. Netlify will then serve your portfolio and all routes (including <code className="px-1 py-0.5 rounded bg-secondary text-xs">/u/{profile?.username}</code>) on that domain.
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Set a <strong>username</strong> in <Link to="/admin/profile" className="text-primary hover:underline">Profile</Link> to get your portfolio URL. Then configure a custom domain in Netlify → Domain management.
          </p>
        )}
      </div>
    </AdminLayout>
  );
};

export default Dashboard;
