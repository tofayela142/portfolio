import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FolderOpen,
  BookOpen,
  MessageSquare,
  Code2,
  Send,
  Github,
  Linkedin,
  Facebook,
  ArrowRight,
  Calendar,
  Clock,
  GraduationCap,
  Briefcase,
  User,
} from "lucide-react";
import {
  getDemoProfile,
  getFeaturedProjects,
  getPosts,
  getResumeSection,
  getGlobalStats,
  incrementSiteVisit,
  addMessage,
  DEMO_USERNAME,
  DEMO_SOCIAL_LINKS,
} from "@/lib/firestore";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Invalid email").max(255),
  subject: z.string().trim().min(1, "Subject is required").max(200),
  message: z.string().trim().min(1, "Message is required").max(2000),
});

const iconMap: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  programming: Code2,
  mobile: Code2,
  software: Code2,
  iot: Code2,
  default: Code2,
};

const HomePage = () => {
  const [profile, setProfile] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [education, setEducation] = useState<any[]>([]);
  const [experience, setExperience] = useState<any[]>([]);
  const [skillGroups, setSkillGroups] = useState<any[]>([]);
  const [stats, setStats] = useState<{ visits: number; portfoliosCreated: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [contactForm, setContactForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();
  const location = useLocation();

  useEffect(() => {
    let cancelled = false;
    // Set loading to false immediately to show static content
    setLoading(false);
    
    (async () => {
      try {
        const p = await getDemoProfile();
        if (cancelled || !p) return;
        setProfile(p);
        const uid = p.id;
        const [proj, postList, edu, exp, skills] = await Promise.all([
          getFeaturedProjects(uid, 3),
          getPosts(uid, true).then((d) => d.slice(0, 3)),
          getResumeSection(uid, "education"),
          getResumeSection(uid, "experience"),
          getResumeSection(uid, "skill_groups"),
        ]);
        if (!cancelled) {
          setProjects(proj);
          setPosts(postList);
          setEducation(edu);
          setExperience(exp);
          setSkillGroups(skills);
        }
      } catch (err) {
        console.error("Failed to load homepage data", err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    getGlobalStats()
      .then(setStats)
      .catch((err) => console.error("Failed to load global stats", err));
  }, []);

  useEffect(() => {
    if (location.pathname !== "/" || !profile) return;
    incrementSiteVisit().catch((err) => console.error("Failed to increment site visit", err));
  }, [location.pathname, profile]);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !profile.id) {
      toast({ title: "Error", description: "Profile not loaded yet. Please try again.", variant: "destructive" });
      return;
    }
    setSubmitting(true);
    try {
      const validated = contactSchema.parse(contactForm);
      await addMessage({
        user_id: profile.id,
        name: validated.name,
        email: validated.email,
        subject: validated.subject,
        message: validated.message,
      });
      toast({ title: "Message sent!", description: "Thank you for reaching out." });
      setContactForm({ name: "", email: "", subject: "", message: "" });
    } catch (err: any) {
      if (err instanceof z.ZodError) {
        toast({ title: "Validation error", description: err.errors[0].message, variant: "destructive" });
      } else {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Use profile data if available, otherwise use default values for static display
  const displayProfile = profile || {
    full_name: DEMO_USERNAME,
    headline: "Portfolio Showcase",
    bio: "Welcome to my portfolio",
    username: DEMO_USERNAME,
  };

  const totalTech = new Set(skillGroups.flatMap((g) => g.skills || [])).size;
  const gh = displayProfile.github_url || DEMO_SOCIAL_LINKS.github;
  const li = displayProfile.linkedin_url || DEMO_SOCIAL_LINKS.linkedin;
  const fb = (displayProfile as { facebook_url?: string })?.facebook_url || DEMO_SOCIAL_LINKS.facebook;

  return (
    <div className="min-h-screen flex flex-col dark">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass">
        <div className="max-w-6xl mx-auto flex items-center justify-between h-16 px-4">
          <Link to="/" className="flex items-center gap-2">
            <img src="/Pro.png" alt="" className="w-8 h-8 rounded-full object-cover" />
            <span className="text-lg font-heading font-bold text-foreground">{displayProfile.full_name || DEMO_USERNAME}</span>
          </Link>
          <div className="hidden md:flex items-center gap-1">
            <Link to="/" className="px-4 py-2 text-sm font-medium rounded-lg text-primary bg-primary/10">Home</Link>
            <Link to={`/u/${displayProfile.username || DEMO_USERNAME}/projects`} className="px-4 py-2 text-sm font-medium rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary">Projects</Link>
            <Link to={`/u/${displayProfile.username || DEMO_USERNAME}/blog`} className="px-4 py-2 text-sm font-medium rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary">Blog</Link>
            <Link to={`/u/${displayProfile.username || DEMO_USERNAME}/contact`} className="px-4 py-2 text-sm font-medium rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary">Contact</Link>
          </div>
        </div>
      </nav>

      <main className="flex-1 pt-16">
        {/* Hero - fixed /pro.png, no change photo */}
        <section className="min-h-[80vh] flex items-center section-padding">
          <div className="container-narrow">
            <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-10 items-center">
              <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }}>
                <div className="relative">
                  <div className="absolute -inset-3 rounded-full bg-gradient-to-tr from-primary via-accent to-primary opacity-30 blur-xl animate-pulse" />
                  <div className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-primary via-accent to-primary" style={{ animation: "spin 8s linear infinite" }} />
                  <div className="relative w-48 h-48 md:w-56 md:h-56 rounded-full bg-card border-2 border-primary/30 overflow-hidden flex items-center justify-center">
                    <img src="/Pro.png" alt={displayProfile.full_name || ""} className="w-full h-full object-cover" />
                  </div>
                </div>
              </motion.div>
              <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                {displayProfile.headline && (
                  <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider uppercase rounded-full bg-primary/10 text-primary border border-primary/20 mb-6">
                    {displayProfile.headline}
                  </span>
                )}
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-heading font-bold leading-tight mb-4">
                  Hi, I&apos;m{" "}
                  <span className="text-gradient glow-text">{displayProfile.full_name || DEMO_USERNAME}</span>
                </h1>
                {displayProfile.bio && <p className="text-lg text-muted-foreground mb-8 max-w-2xl">{displayProfile.bio}</p>}
                <div className="flex flex-wrap gap-3 mb-4">
                  <Link to={`/u/${displayProfile.username || DEMO_USERNAME}/projects`} className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors">
                    <FolderOpen size={18} /> Projects
                  </Link>
                  <a href="#skills-section" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg glass text-foreground font-medium hover:border-primary/30 transition-all">
                    <Code2 size={18} /> Skills
                  </a>
                  <Link to={`/u/${displayProfile.username || DEMO_USERNAME}/blog`} className="inline-flex items-center gap-2 px-6 py-3 rounded-lg glass text-foreground font-medium hover:border-primary/30 transition-all">
                    <BookOpen size={18} /> Blog
                  </Link>
                  <a href="#contact-section" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg glass text-foreground font-medium hover:border-primary/30 transition-all">
                    <MessageSquare size={18} /> Message Me
                  </a>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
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
              </motion.div>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="section-padding">
          <div className="container-narrow">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {(() => {
                const currentYear = new Date().getFullYear();
                const stats = [
                  { value: `${projects.length}+`, label: "Projects" },
                  { value: `${totalTech}+`, label: "Technologies" },
                  { value: `${skillGroups.length}+`, label: "Skill Areas" },
                ];

                if (education.length > 0) {
                  const latestEdu = education[0];
                  const endYear = latestEdu.endYear || (latestEdu.end_date && new Date(latestEdu.end_date).getFullYear());
                  
                  if (endYear) {
                    if (endYear < currentYear) {
                      stats.push({ value: "Graduated", label: endYear });
                    } else {
                      stats.push({ value: endYear.toString(), label: "Graduating" });
                    }
                  }
                }

                return stats;
              })().map((stat: any, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="glass rounded-xl p-6 text-center border border-border/50"
                  >
                    <p className="text-3xl font-heading font-bold text-primary">{stat.value}</p>
                    <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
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
                {education.slice(0, 2).map((edu: any) => (
                  <div key={edu.id} className="glass rounded-xl p-5 border border-border/50">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                        <GraduationCap size={18} className="text-primary" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-heading font-semibold text-foreground text-sm">{edu.degree}</h3>
                        <p className="text-primary text-xs mt-0.5">{edu.institution}</p>
                        {(edu.fieldOfStudy || edu.field_of_study) && <p className="text-xs text-muted-foreground/60 mt-0.5">{edu.fieldOfStudy || edu.field_of_study}</p>}
                        {(edu.startYear || edu.start_date) && edu.endYear && (
                          <p className="text-xs text-muted-foreground/60 mt-0.5">
                            {edu.startYear || (edu.start_date && new Date(edu.start_date).getFullYear())} - {edu.endYear}
                          </p>
                        )}
                        {edu.cgpa && <p className="text-xs text-muted-foreground/60 mt-0.5">CGPA: {edu.cgpa.toFixed(2)}</p>}
                        {edu.others && <p className="text-xs text-muted-foreground/60 mt-0.5">{edu.others}</p>}
                      </div>
                    </div>
                  </div>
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
                {experience.slice(0, 3).map((exp: any) => (
                  <div key={exp.id} className="glass rounded-xl p-5 border border-border/50">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                        <Briefcase size={18} className="text-primary" />
                      </div>
                      <div>
                        <h3 className="font-heading font-semibold text-foreground text-sm">{exp.position}</h3>
                        <p className="text-primary text-xs">{exp.company}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Skills */}
        {skillGroups.length > 0 && (
          <section id="skills-section" className="py-12 bg-card/30">
            <div className="container-narrow">
              <div className="text-center mb-6">
                <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider uppercase rounded-full bg-primary/10 text-primary border border-primary/20 mb-3">Tech Stack</span>
                <h2 className="text-2xl font-heading font-bold text-foreground">Skills & Technologies</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {skillGroups.map((group: any) => (
                  <div key={group.id} className="p-4 rounded-lg bg-secondary">
                    <h4 className="font-medium text-foreground mb-2">{group.group_name}</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {(group.skills || []).map((skill: string) => (
                        <span key={skill} className="px-2 py-0.5 text-xs rounded bg-primary/10 text-primary">{skill}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className="text-center mt-6">
                <Link to={`/u/${displayProfile.username || DEMO_USERNAME}/about`} className="inline-flex items-center gap-2 text-primary hover:underline text-sm font-medium">
                  View full profile <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Projects */}
        {projects.length > 0 && (
          <section className="py-12">
            <div className="container-narrow">
              <div className="text-center mb-6">
                <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider uppercase rounded-full bg-primary/10 text-primary border border-primary/20 mb-3">Portfolio</span>
                <h2 className="text-2xl font-heading font-bold text-foreground">Featured Projects</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {projects.map((project: any) => (
                  <div key={project.id} className="glass rounded-xl p-6 border border-border/50 flex flex-col">
                    <span className="px-3 py-1 text-xs font-semibold rounded-full bg-primary/10 text-primary border border-primary/20 uppercase w-fit">{project.category}</span>
                    <h3 className="text-lg font-heading font-semibold text-foreground mt-4 mb-2">{project.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">{project.description}</p>
                    <Link to={`/u/${displayProfile.username || DEMO_USERNAME}/projects`} className="inline-flex items-center gap-2 text-primary hover:underline text-sm font-medium">
                      View project <ArrowRight size={14} />
                    </Link>
                  </div>
                ))}
              </div>
              <div className="text-center mt-8">
                <Link to={`/u/${displayProfile.username || DEMO_USERNAME}/projects`} className="inline-flex items-center gap-2 text-primary hover:underline text-sm font-medium">
                  View all projects <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Blog preview */}
        {posts.length > 0 && (
          <section className="py-12 bg-card/30">
            <div className="container-narrow">
              <div className="text-center mb-6">
                <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider uppercase rounded-full bg-primary/10 text-primary border border-primary/20 mb-3">Blog</span>
                <h2 className="text-2xl font-heading font-bold text-foreground">Latest Posts</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {posts.map((post: any) => (
                  <Link key={post.id} to={`/u/${displayProfile.username || DEMO_USERNAME}/blog/${post.slug}`} className="glass rounded-xl overflow-hidden border border-border/50 hover:border-primary/30 transition-all block">
                    <div className="p-6">
                      <h3 className="font-heading font-semibold text-foreground mb-2 text-lg">{post.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{post.excerpt}</p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground/60">
                        <span className="inline-flex items-center gap-1">
                          <Calendar size={12} /> {new Date(post.created_at).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={12} /> {post.reading_time || "5 min read"}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
              <div className="text-center mt-8">
                <Link to={`/u/${displayProfile.username || DEMO_USERNAME}/blog`} className="inline-flex items-center gap-2 text-primary hover:underline text-sm font-medium">
                  Read more <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Contact - messages go to Developer (profile.id) */}
        <section id="contact-section" className="py-12">
          <div className="container-narrow">
            <div className="text-center mb-8">
              <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider uppercase rounded-full bg-primary/10 text-primary border border-primary/20 mb-3">Get in Touch</span>
              <h2 className="text-2xl font-heading font-bold text-foreground">Send a Message</h2>
            </div>
            <form onSubmit={handleContactSubmit} className="max-w-xl mx-auto glass rounded-xl p-8 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Name</label>
                  <input
                    type="text"
                    value={contactForm.name}
                    onChange={(e) => setContactForm((f) => ({ ...f, name: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-lg bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="Your name"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Email</label>
                  <input
                    type="email"
                    value={contactForm.email}
                    onChange={(e) => setContactForm((f) => ({ ...f, email: e.target.value }))}
                    className="w-full px-4 py-2.5 rounded-lg bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="your@email.com"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Subject</label>
                <input
                  type="text"
                  value={contactForm.subject}
                  onChange={(e) => setContactForm((f) => ({ ...f, subject: e.target.value }))}
                  className="w-full px-4 py-2.5 rounded-lg bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="Subject"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Message</label>
                <textarea
                  value={contactForm.message}
                  onChange={(e) => setContactForm((f) => ({ ...f, message: e.target.value }))}
                  rows={5}
                  className="w-full px-4 py-2.5 rounded-lg bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                  placeholder="Your message..."
                  required
                />
              </div>
              <button
                type="submit"
                disabled={submitting || !profile}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                <Send size={18} /> {submitting ? "Sending..." : !profile ? "Loading..." : "Send Message"}
              </button>
            </form>
          </div>
        </section>

        {/* Home page counters - always visible at bottom */}
        <section className="py-12 bg-primary/5 border-t border-border/50" aria-label="Platform statistics">
          <div className="container-narrow">
            <div className="text-center space-y-6">
              <h2 className="text-2xl font-heading font-bold text-foreground">Platform Statistics</h2>
              <div className="flex flex-wrap items-center justify-center gap-10 text-base">
                <div className="glass rounded-xl px-8 py-5 border-2 border-primary/20 min-w-[200px]">
                  <p className="text-sm text-muted-foreground mb-1">Total site visits</p>
                  <p className="text-3xl font-heading font-bold text-primary">{(stats?.visits ?? 0).toLocaleString()}</p>
                </div>
                <div className="glass rounded-xl px-8 py-5 border-2 border-primary/20 min-w-[200px]">
                  <p className="text-sm text-muted-foreground mb-1">Total portfolios created</p>
                  <p className="text-3xl font-heading font-bold text-primary">{(stats?.portfoliosCreated ?? 0).toLocaleString()}</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">Total site visits: {(stats?.visits ?? 0).toLocaleString()} — Total portfolios created: {(stats?.portfoliosCreated ?? 0).toLocaleString()}</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/50 bg-card/30 py-6 px-4 text-center">
        <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} {displayProfile.full_name || DEMO_USERNAME}. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default HomePage;
