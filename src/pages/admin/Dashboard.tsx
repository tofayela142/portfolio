import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { FolderOpen, PenSquare, Mail, MessageSquare } from "lucide-react";
import { Link } from "react-router-dom";

const Dashboard = () => {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState({ projects: 0, posts: 0, messages: 0, comments: 0 });

  useEffect(() => {
    if (!user) return;
    const fetchStats = async () => {
      const [projectsRes, postsRes, messagesRes, commentsRes] = await Promise.all([
        supabase.from("projects").select("id", { count: "exact", head: true }).eq("user_id", user.id),
        supabase.from("posts").select("id", { count: "exact", head: true }).eq("user_id", user.id),
        supabase.from("contact_messages").select("id", { count: "exact", head: true }).eq("user_id", user.id),
        supabase.from("comments").select("id, posts!inner(user_id)", { count: "exact", head: true }),
      ]);
      setStats({
        projects: projectsRes.count ?? 0,
        posts: postsRes.count ?? 0,
        messages: messagesRes.count ?? 0,
        comments: commentsRes.count ?? 0,
      });
    };
    fetchStats();
  }, [user]);

  const statCards = [
    { label: "Projects", value: stats.projects, icon: FolderOpen, to: "/admin/projects" },
    { label: "Blog Posts", value: stats.posts, icon: PenSquare, to: "/admin/blog" },
    { label: "Messages", value: stats.messages, icon: Mail, to: "/admin/inbox" },
    { label: "Comments", value: stats.comments, icon: MessageSquare, to: "/admin/comments" },
  ];

  return (
    <AdminLayout title="Dashboard">
      <div className="mb-8">
        <h2 className="text-xl font-heading font-semibold text-foreground">
          Welcome back, {profile?.full_name || "Admin"}!
        </h2>
        <p className="text-sm text-muted-foreground mt-1">
          {profile?.username && (
            <>
              Your portfolio:{" "}
              <a href={`/u/${profile.username}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                /u/{profile.username}
              </a>
            </>
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="glass rounded-xl p-6 hover:border-primary/30 transition-all group"
            >
              <div className="flex items-center justify-between mb-3">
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
    </AdminLayout>
  );
};

export default Dashboard;
