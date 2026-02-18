import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import AdminLayout from "@/components/admin/AdminLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getDashboardCounts, getResumeSection, getProjects, getPosts, getFeaturedProjects } from "@/lib/firestore";
import { FolderOpen, PenSquare, Mail, MessageSquare, Globe, ExternalLink, Eye, Users, GraduationCap, Briefcase, Code2, Github, ArrowRight, Calendar, Clock } from "lucide-react";
import { Link } from "react-router-dom";

const Dashboard = () => {
  const { user, profile, loading } = useAuth();
  const [stats, setStats] = useState({
    projects: 0,
    posts: 0,
    messages: 0,
    comments: 0,
    postViews: 0,
    followers: 0,
  });
  const [education, setEducation] = useState<any[]>([]);
  const [experience, setExperience] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    getDashboardCounts(user.uid).then(setStats);
    getResumeSection(user.uid, "education").then(setEducation);
    getResumeSection(user.uid, "experience").then(setExperience);
    getFeaturedProjects(user.uid, 3).then(setProjects);
    getPosts(user.uid, false).then((d) => setPosts(d.slice(0, 3)));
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

  if (loading) {
    return (
      <AdminLayout title="Dashboard">
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="text-center">
            <div className="loader mb-3 mx-auto" />
            <p className="text-sm text-muted-foreground">Loading profile…</p>
          </div>
        </div>
      </AdminLayout>
    );
  }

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

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="glass rounded-xl p-4 hover:border-primary/30 transition-all group"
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

      {/* Education */}
      {education.length > 0 && (
        <section className="mt-12 py-6 bg-card/30 rounded-xl">
          <div className="px-6">
            <div className="text-center mb-6">
              <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider uppercase rounded-full bg-primary/10 text-primary border border-primary/20 mb-3">Education</span>
              <h2 className="text-xl font-heading font-bold text-foreground">Academic Background</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {education.map((edu, i) => (
                <motion.div key={edu.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                  className="glass rounded-xl p-5 border border-border/50 hover:border-primary/30 transition-all"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                      <GraduationCap size={18} className="text-primary" />
                    </div>
                    <div className="min-w-0">
                      {(() => {
                        const degree = edu.degree || edu.status || "";
                        const field = edu.fieldOfStudy || edu.field_of_study || edu.department || "";
                        if (degree || field) return <h3 className="font-heading font-semibold text-foreground text-sm">{degree}{field ? ` in ${field}` : ""}</h3>;
                        return null;
                      })()}

                      {edu.institution && <p className="text-primary text-xs mt-0.5">{edu.institution}</p>}

                      {(() => {
                        const start = edu.startYear || (edu.start_date && new Date(edu.start_date).getFullYear());
                        const end = edu.endYear || (edu.end_date && new Date(edu.end_date).getFullYear());
                        if (start || end) return <p className="text-xs text-muted-foreground/60 mt-1">{start || ""}{end ? ` – ${end}` : ""}</p>;
                        return null;
                      })()}

                      {edu.cgpa != null && <p className="text-xs text-muted-foreground">CGPA: {Number(edu.cgpa).toFixed(2)}</p>}
                      {edu.others && <p className="text-xs text-muted-foreground">{edu.others}</p>}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="text-center mt-4">
              <Link to="/admin/resume" className="inline-flex items-center gap-2 text-primary hover:underline text-sm font-medium">
                Manage education <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <section className="mt-8 py-6">
          <div className="px-6">
            <div className="text-center mb-6">
              <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider uppercase rounded-full bg-primary/10 text-primary border border-primary/20 mb-3">Career</span>
              <h2 className="text-xl font-heading font-bold text-foreground">Work Experience</h2>
            </div>
            <div className="space-y-3">
              {experience.map((exp, i) => (
                <motion.div key={exp.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                  className="glass rounded-xl p-5 border border-border/50 hover:border-primary/30 transition-all"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                      <Briefcase size={18} className="text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-heading font-semibold text-foreground text-sm">
                        {exp.position} at {exp.company}
                        {(exp.start_date || exp.end_date) && (
                          <span className="font-normal text-muted-foreground/60 ml-1">
                            ({exp.start_date && new Date(exp.start_date).toLocaleDateString("en", { month: "short", year: "numeric" })}
                            {exp.end_date && ` – ${exp.is_current ? "Present" : new Date(exp.end_date).toLocaleDateString("en", { month: "short", year: "numeric" })}`})
                          </span>
                        )}
                      </h3>
                      {exp.location && <p className="text-xs text-primary mt-1">{exp.location}</p>}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="text-center mt-4">
              <Link to="/admin/resume" className="inline-flex items-center gap-2 text-primary hover:underline text-sm font-medium">
                Manage experience <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Featured Projects */}
      {projects.length > 0 && (
        <section className="mt-8 py-6 bg-card/30 rounded-xl">
          <div className="px-6">
            <div className="text-center mb-6">
              <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider uppercase rounded-full bg-primary/10 text-primary border border-primary/20 mb-3">Portfolio</span>
              <h2 className="text-xl font-heading font-bold text-foreground">Featured Projects</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {projects.map((project, i) => (
                <motion.div key={project.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                  className="glass rounded-xl p-6 border border-border/50 hover:border-primary/30 transition-all flex flex-col"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 text-xs font-semibold rounded-full bg-primary/10 text-primary border border-primary/20 uppercase">{project.category}</span>
                    {project.github_url && (
                      <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                        <Github size={18} />
                      </a>
                    )}
                  </div>
                  <h3 className="text-lg font-heading font-semibold text-foreground mb-2">{project.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">{project.description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {(project.tech_stack || []).map((tech: string) => (
                      <span key={tech} className="px-2 py-0.5 text-xs rounded border border-border/50 text-muted-foreground">{tech}</span>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="text-center mt-6">
              <Link to="/admin/projects" className="inline-flex items-center gap-2 text-primary hover:underline text-sm font-medium">
                View all projects <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Latest Posts */}
      {posts.length > 0 && (
        <section className="mt-8 py-6">
          <div className="px-6">
            <div className="text-center mb-6">
              <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider uppercase rounded-full bg-primary/10 text-primary border border-primary/20 mb-3">Blog</span>
              <h2 className="text-xl font-heading font-bold text-foreground">Latest Posts</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {posts.map((post, i) => (
                <motion.div key={post.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                  <Link to={`/admin/blog`} className="glass rounded-xl overflow-hidden border border-border/50 hover:border-primary/30 transition-all block h-full">
                    {post.image_url && (
                      <div className="w-full h-32 overflow-hidden">
                        <img
                          src={post.image_url}
                          alt={post.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-6">
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {(post.tags || []).map((tag: string) => (
                          <span key={tag} className="px-2 py-0.5 text-xs rounded-full bg-primary/10 text-primary border border-primary/20">{tag}</span>
                        ))}
                      </div>
                      <h3 className="font-heading font-semibold text-foreground mb-2 text-lg">{post.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{post.excerpt}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground/60">
                        <span className="inline-flex items-center gap-1"><Calendar size={12} /> {new Date(post.created_at).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}</span>
                        <span className="inline-flex items-center gap-1"><Clock size={12} /> {post.reading_time || "5 min read"}</span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
            <div className="text-center mt-6">
              <Link to="/admin/blog" className="inline-flex items-center gap-2 text-primary hover:underline text-sm font-medium">
                View all posts <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Portfolio Link */}
      <div className="mt-12 glass rounded-xl p-6 border border-border/50">
        <h3 className="text-lg font-heading font-semibold text-foreground mb-3 flex items-center gap-2">
          <Globe size={20} className="text-primary" />
          Portfolio Link
        </h3>
        <p className="text-sm text-muted-foreground mb-4">
          All profile updates made from your dashboard (projects, blog posts, profile image, etc.) will automatically reflect on this page.
        </p>
        {portfolioUrl ? (
          <div className="space-y-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">Your Portfolio URL</p>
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
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1">About Your Link</p>
              <p className="text-sm text-muted-foreground">
                Your portfolio is accessible at <code className="px-1 py-0.5 rounded bg-secondary text-xs">/u/{profile?.username}</code>. This URL is permanently linked to your profile and all your published content (projects, blog posts, education, experience, and skills) appears automatically on your portfolio page.
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Set a <strong>username</strong> in <Link to="/admin/profile" className="text-primary hover:underline">Profile</Link> to get your unique portfolio link.
          </p>
        )}
      </div>
    </AdminLayout>
  );
};

export default Dashboard;
