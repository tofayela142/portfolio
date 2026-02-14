import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { FolderOpen, BookOpen, MessageSquare, User, GraduationCap, Briefcase, Code2, ExternalLink, Github, ArrowRight, Calendar, Clock, Smartphone, Cpu, Wrench, Brain, Layers, UserPlus, Linkedin, Facebook } from "lucide-react";
import { formatCategory } from "@/lib/utils";
import { getRecentProjects, getProjects, getPosts, getResumeSection, incrementPortfolioFollow, getGlobalStats, incrementSiteVisit, isDemoUsername, DEMO_SOCIAL_LINKS } from "@/lib/firestore";
import PortfolioLayout, { usePortfolioProfile } from "@/components/portfolio/PortfolioLayout";

const iconMap: Record<string, any> = {
  "programming": Code2,
  "mobile": Smartphone,
  "software": Smartphone,
  "iot": Cpu,
  "embedded": Cpu,
  "ai": Brain,
  "ml": Brain,
  "machine": Brain,
  "tool": Wrench,
  "platform": Wrench,
};

const getGroupIcon = (name: string) => {
  const lower = name.toLowerCase();
  for (const [key, Icon] of Object.entries(iconMap)) {
    if (lower.includes(key)) return Icon;
  }
  return Layers;
};

const PortfolioHomeContent = () => {
  const profile = usePortfolioProfile();
  const queryClient = useQueryClient();
  const [projects, setProjects] = useState<any[]>([]);
  const [allProjects, setAllProjects] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [education, setEducation] = useState<any[]>([]);
  const [experience, setExperience] = useState<any[]>([]);
  const [skillGroups, setSkillGroups] = useState<any[]>([]);
  const [following, setFollowing] = useState(false);
  const [portfoliosCreated, setPortfoliosCreated] = useState<number | null>(null);
  const [visits, setVisits] = useState<number | null>(null);
  const [refetchTrigger, setRefetchTrigger] = useState(0);

  useEffect(() => {
    const uid = profile.id;
    getRecentProjects(uid, 4).then(setProjects);
    getProjects(uid, true).then(setAllProjects);
    getPosts(uid, true).then((d) => setPosts(d.slice(0, 3)));
    getResumeSection(uid, "education").then(setEducation);
    getResumeSection(uid, "experience").then(setExperience);
    getResumeSection(uid, "skill_groups").then(setSkillGroups);
  }, [profile.id, refetchTrigger]);

  // Refetch data periodically (useful after returning from admin dashboard)
  useEffect(() => {
    const interval = setInterval(() => {
      setRefetchTrigger(prev => prev + 1);
    }, 1000); // Refetch every 1 second for near-instant updates
    return () => clearInterval(interval);
  }, []);

  // Also refetch when page becomes visible (user switches tabs back)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        setRefetchTrigger(prev => prev + 1);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  // Also refetch when window gains focus
  useEffect(() => {
    const handleFocus = () => {
      setRefetchTrigger(prev => prev + 1);
    };
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const key = `followed_portfolio_${profile.id}`;
    setFollowing(!!localStorage.getItem(key));
  }, [profile.id]);

  useEffect(() => {
    const isDemo = isDemoUsername(profile.username);
    if (isDemo) {
      getGlobalStats()
        .then((stats) => {
          setPortfoliosCreated(stats.portfoliosCreated);
          setVisits(stats.visits);
        })
        .catch((err) => {
          console.error("Failed to load global stats", err);
        });
    }
  }, [profile.username]);

  // Increment site visit on demo home (throttled per browser per 12 hours via localStorage)
  useEffect(() => {
    const isDemo = isDemoUsername(profile.username);
    if (!isDemo || typeof window === "undefined") return;
    incrementSiteVisit().catch((err) => console.error("Failed to increment site visit", err));
  }, [profile.username]);

  const handleFollow = async () => {
    if (following) return;
    try {
      await incrementPortfolioFollow(profile.id);
      setFollowing(true);
      if (typeof window !== "undefined") {
        const key = `followed_portfolio_${profile.id}`;
        localStorage.setItem(key, "1");
      }
    } catch (err) {
      console.error("Failed to increment portfolio follow count", err);
    }
  };

  const totalTech = new Set(skillGroups.flatMap(g => g.skills || [])).size;
  const categories = new Set(allProjects.map(() => "").filter(Boolean));

  return (
    <>
      {/* Hero */}
      <section className="min-h-[80vh] flex items-center section-padding">
        <div className="container-narrow">
          <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-10 items-center">
            <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }}>
              <div className="relative">
                <div className="absolute -inset-3 rounded-full bg-gradient-to-tr from-primary via-accent to-primary opacity-30 blur-xl animate-pulse" />
                <div className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-primary via-accent to-primary" style={{ animation: "spin 8s linear infinite" }} />
                <div className="relative w-48 h-48 md:w-56 md:h-56 rounded-full bg-card border-2 border-primary/30 overflow-hidden flex items-center justify-center">
                  {profile.avatar_url ? (
                    <img src={profile.avatar_url} alt={profile.full_name || ""} className="w-full h-full object-cover" />
                  ) : (
                    <img src="/Pro.png" alt={profile.full_name || ""} className="w-full h-full object-cover" role="presentation" />
                  )}
                </div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              {profile.headline && (
                <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider uppercase rounded-full bg-primary/10 text-primary border border-primary/20 mb-6">
                  {profile.headline}
                </span>
              )}
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-heading font-bold leading-tight mb-4">
                Hi, I'm{" "}
                <span className="text-gradient glow-text">
                  {profile.full_name || profile.username}
                </span>
              </h1>
              {profile.bio && <p className="text-lg text-muted-foreground mb-4 max-w-2xl">{profile.bio}</p>}
              <div className="flex flex-wrap gap-3 mb-4">
                <Link to={`/u/${profile.username || ""}/projects`} className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors">
                  <FolderOpen size={18} /> Projects
                </Link>
                <a href="#skills-section" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg glass text-foreground font-medium hover:border-primary/30 transition-all">
                  <Code2 size={18} /> Skills
                </a>
                <Link to={`/u/${profile.username || ""}/blog`} className="inline-flex items-center gap-2 px-6 py-3 rounded-lg glass text-foreground font-medium hover:border-primary/30 transition-all">
                  <BookOpen size={18} /> Blog
                </Link>
                <Link to={`/u/${profile.username || ""}/contact`} className="inline-flex items-center gap-2 px-6 py-3 rounded-lg glass text-foreground font-medium hover:border-primary/30 transition-all">
                  <MessageSquare size={18} /> Message Me
                </Link>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <span>
                    Followers: <span className="font-semibold text-foreground">{(profile as any).followers ?? 0}</span>
                  </span>
                  <button
                    onClick={handleFollow}
                    disabled={following}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-primary/40 text-primary text-xs font-medium hover:bg-primary/10 disabled:opacity-60"
                  >
                    <UserPlus size={14} />
                    {following ? "Following" : "Follow"}
                  </button>
                </div>
                {portfoliosCreated !== null && isDemoUsername(profile.username) && (
                  <span className="text-xs text-muted-foreground/80">
                    {portfoliosCreated} creators have built portfolios with this app.
                  </span>
                )}
                {(() => {
                  const isDemo = isDemoUsername(profile.username);
                  const gh = profile.github_url || (isDemo ? DEMO_SOCIAL_LINKS.github : null);
                  const li = profile.linkedin_url || (isDemo ? DEMO_SOCIAL_LINKS.linkedin : null);
                  const fb = (profile as { facebook_url?: string })?.facebook_url || (isDemo ? DEMO_SOCIAL_LINKS.facebook : null);
                  const socials = [gh, li, fb].filter(Boolean) as string[];
                  if (socials.length === 0) return null;
                  return (
                    <div className="flex items-center gap-2">
                      {gh && (
                        <a href={gh} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all" title="GitHub">
                          <Github size={18} />
                        </a>
                      )}
                      {li && (
                        <a href={li} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all" title="LinkedIn">
                          <Linkedin size={18} />
                        </a>
                      )}
                      {fb && (
                        <a href={fb} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all" title="Facebook">
                          <Facebook size={18} />
                        </a>
                      )}
                    </div>
                  );
                })()}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Cards */}
      <section className="py-4 px-4 md:px-6">
        <div className="container-narrow">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {(() => {
              const currentYear = new Date().getFullYear();
              let graduatingValue = "—";
              let graduatingLabel = "Graduating";
              
              if (education.length > 0) {
                const latestEdu = education[0];
                const endYear = latestEdu.endYear || (latestEdu.end_date && new Date(latestEdu.end_date).getFullYear());
                
                if (endYear) {
                  if (endYear < currentYear) {
                    graduatingValue = "Graduated";
                    graduatingLabel = latestEdu.endYear ? latestEdu.endYear : new Date(latestEdu.end_date).getFullYear();
                  } else {
                    graduatingValue = endYear.toString();
                  }
                }
              }

              return [
                { value: `${allProjects.length}+`, label: "Projects" },
                { value: `${totalTech}+`, label: "Technologies" },
                { value: `${skillGroups.length}+`, label: "Skill Areas" },
                { value: graduatingValue, label: graduatingLabel },
              ];
            })().map((stat, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className="glass rounded-xl p-8 text-center border border-border/50 hover:border-primary/30 transition-all"
              >
                <p className="text-5xl md:text-6xl font-heading font-bold text-primary">{stat.value}</p>
                <p className="text-base text-muted-foreground mt-3">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Education */}
      {education.length > 0 && (
        <section className="py-12 bg-card/30">
          <div className="container-narrow">
            <div className="text-center mb-6">
              <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider uppercase rounded-full bg-primary/10 text-primary border border-primary/20 mb-3">Education</span>
              <h2 className="text-2xl font-heading font-bold text-foreground">Academic Background</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {education.map((edu, i) => (
                <motion.div key={edu.id} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                  className="glass rounded-xl p-6 border border-border/50 hover:border-primary/30 transition-all"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                      <GraduationCap size={20} className="text-primary" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      {/* Line 1: Degree and Department (Bold, Base Size) */}
                      <p className="text-base font-semibold text-foreground">
                        {edu.status}
                        {(edu.department || edu.fieldOfStudy || edu.field_of_study) && ` in ${edu.department || edu.fieldOfStudy || edu.field_of_study}`}
                      </p>

                      {/* Line 2: Institution (Primary Color, Medium) */}
                      {edu.institution && (
                        <p className="text-sm font-medium text-primary">
                          {edu.institution}
                        </p>
                      )}

                      {/* Line 3: Years + Optional Location (Muted, Small) */}
                      {(edu.startYear || edu.endYear) && (
                        <p className="text-sm text-muted-foreground">
                          {edu.startYear || (edu.start_date && new Date(edu.start_date).getFullYear())}
                          {edu.endYear ? ` – ${edu.endYear}` : ""}
                        </p>
                      )}

                      {/* Line 4: CGPA (Optional) */}
                      {edu.cgpa != null && (
                        <p className="text-sm text-muted-foreground">
                          CGPA: {edu.cgpa.toFixed(2)}
                        </p>
                      )}

                      {/* Line 5: Other Info (Optional) */}
                      {edu.others && (
                        <p className="text-sm text-muted-foreground">
                          {edu.others}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Experience */}
      {experience.length > 0 && (
        <section className="py-12">
          <div className="container-narrow">
            <div className="text-center mb-6">
              <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider uppercase rounded-full bg-primary/10 text-primary border border-primary/20 mb-3">Career</span>
              <h2 className="text-2xl font-heading font-bold text-foreground">Work Experience</h2>
            </div>
            <div className="space-y-3">
              {experience.map((exp, i) => (
                <motion.div key={exp.id} initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                  className="glass rounded-xl p-6 border border-border/50 hover:border-primary/30 transition-all"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                      <Briefcase size={20} className="text-primary" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      {/* Line 1: Position Title (Bold, Larger) */}
                      <h3 className="font-heading font-bold text-foreground text-base leading-snug">{exp.position}</h3>
                      
                      {/* Line 2: Organization Name */}
                      <p className="text-primary text-sm">{exp.company}{exp.location && ` • ${exp.location}`}</p>
                      
                      {/* Line 3: Start Date – End Date */}
                      {(exp.start_date || exp.end_date) && (
                        <p className="text-xs text-muted-foreground/70">
                          {exp.start_date && new Date(exp.start_date).toLocaleDateString("en", { month: "short", year: "numeric" })}
                          {" – "}
                          {exp.is_current ? "Present" : exp.end_date ? new Date(exp.end_date).toLocaleDateString("en", { month: "short", year: "numeric" }) : ""}
                        </p>
                      )}
                      
                      {/* Line 4: Description */}
                      {exp.description && <p className="text-xs text-muted-foreground">{exp.description}</p>}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Skills & Technologies */}
      <section id="skills-section" className="py-12 bg-card/30">
        <div className="container-narrow">
          {skillGroups.length > 0 ? (
            <>
              <div className="text-center mb-6">
                <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider uppercase rounded-full bg-primary/10 text-primary border border-primary/20 mb-3">Tech Stack</span>
                <h2 className="text-2xl font-heading font-bold text-foreground">Skills & Technologies</h2>
              </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {skillGroups.map((group, i) => {
                const IconComp = getGroupIcon(group.group_name);
                return (
                  <motion.div key={group.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                    className="glass rounded-xl p-6 border border-border/50 hover:border-primary/30 transition-all"
                  >
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <IconComp size={20} className="text-primary" />
                      </div>
                      <h4 className="font-heading font-semibold text-foreground">{group.group_name}</h4>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(group.skills || []).map((skill: string) => (
                        <span key={skill} className="px-3 py-1 text-xs rounded-lg border border-border/50 text-muted-foreground bg-secondary/50">{skill}</span>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </div>
            <div className="text-center mt-6">
              <Link to={`/u/${profile.username || ""}/about`} className="inline-flex items-center gap-2 text-primary hover:underline text-sm font-medium">
                View full profile <ArrowRight size={14} />
              </Link>
            </div>
            </>
          ) : (
            <div className="text-center py-8">
              <Code2 size={32} className="text-muted-foreground/40 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm">No skills added yet. Add skills from the admin dashboard.</p>
            </div>
          )}
        </div>
      </section>

      {/* Recent Projects */}
      {projects.length > 0 && (
        <section className="py-12">
          <div className="container-narrow">
            <div className="text-center mb-6">
              <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider uppercase rounded-full bg-primary/10 text-primary border border-primary/20 mb-3">Portfolio</span>
              <h2 className="text-2xl font-heading font-bold text-foreground">Recent Projects</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {projects.map((project, i) => (
                <motion.div key={project.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                  className="glass rounded-xl p-6 border border-border/50 hover:border-primary/30 transition-all flex flex-col"
                >
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-3 py-1 text-xs font-semibold rounded-full bg-primary/10 text-primary border border-primary/20 uppercase">{formatCategory(project.category)}</span>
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
            <div className="text-center mt-8">
              <Link to={`/u/${profile.username || ""}/projects`} className="inline-flex items-center gap-2 text-primary hover:underline text-sm font-medium">
                View all projects <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Latest Posts */}
      {posts.length > 0 && (
        <section className="py-12 bg-card/30">
          <div className="container-narrow">
            <div className="text-center mb-6">
              <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider uppercase rounded-full bg-primary/10 text-primary border border-primary/20 mb-3">Blog</span>
              <h2 className="text-2xl font-heading font-bold text-foreground">Latest Posts</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {posts.map((post, i) => (
                <motion.div key={post.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                  <Link to={`/u/${profile.username || ""}/blog/${post.slug}`} className="glass rounded-xl overflow-hidden border border-border/50 hover:border-primary/30 transition-all block h-full">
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
            <div className="text-center mt-8">
              <Link to={`/u/${profile.username || ""}/blog`} className="inline-flex items-center gap-2 text-primary hover:underline text-sm font-medium">
                Read more <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Demo counters when viewing Developer portfolio at /u/Developer */}
      {isDemoUsername(profile.username) && (
        <section className="py-12 bg-card/30 border-t border-border/50">
          <div className="container-narrow">
            <div className="text-center space-y-4">
              <h2 className="text-2xl font-heading font-bold text-foreground">Platform Statistics</h2>
              <div className="flex flex-wrap items-center justify-center gap-8 text-sm">
                {visits !== null && (
                  <div className="glass rounded-xl px-6 py-4 border border-border/50">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Total Site Visits</p>
                    <p className="text-2xl font-heading font-bold text-primary">{visits.toLocaleString()}</p>
                  </div>
                )}
                {portfoliosCreated !== null && (
                  <div className="glass rounded-xl px-6 py-4 border border-border/50">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Total Portfolios Created</p>
                    <p className="text-2xl font-heading font-bold text-primary">{portfoliosCreated.toLocaleString()}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
};

export { PortfolioHomeContent };

const PortfolioHome = () => (
  <PortfolioLayout>
    <PortfolioHomeContent />
  </PortfolioLayout>
);

export default PortfolioHome;
