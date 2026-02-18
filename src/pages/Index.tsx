import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, MessageSquare, BookOpen, FolderOpen, Smartphone, Cpu, Brain, Code2 } from "lucide-react";
import Layout from "@/components/layout/Layout";
import SectionHeading from "@/components/shared/SectionHeading";
import ProjectCard from "@/components/shared/ProjectCard";
import BlogCard from "@/components/shared/BlogCard";
import { projects } from "@/data/projects";
import { blogPosts } from "@/data/blogPosts";
import { skillGroups } from "@/data/skills";
import heroBg from "@/assets/hero-bg.jpg";
import { getRecentProjectsGlobal } from "@/lib/firestore";
import { useEffect, useState } from "react";

const iconMap: Record<string, React.ReactNode> = {
  Code2: <Code2 size={24} />,
  Smartphone: <Smartphone size={24} />,
  Cpu: <Cpu size={24} />,
  Brain: <Brain size={24} />,
  Wrench: <Code2 size={24} />,
};

const stats = [
  { value: "4+", label: "Projects" },
  { value: "5+", label: "Technologies" },
  { value: "3+", label: "Research Areas" },
  (() => {
    const currentYear = new Date().getFullYear();
    const graduatingYear = 2026;
    return graduatingYear < currentYear 
      ? { value: "Graduated", label: graduatingYear }
      : { value: graduatingYear.toString(), label: "Graduating" };
  })(),
];

const Index = () => {
  const [featuredProjects, setFeaturedProjects] = useState(() => {
    // Always start with static featured projects as fallback
    const staticFeatured = projects.filter((p) => p.featured);
    console.debug("Index.tsx: Initializing with", staticFeatured.length, "static featured projects");
    return staticFeatured;
  });
  const [projectsFetchCount, setProjectsFetchCount] = useState(0);
  const [projectsLoading, setProjectsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        console.debug("Index.tsx: Fetching recent projects from Firestore...");
        setProjectsLoading(true);
        const recent = await getRecentProjectsGlobal(6);
        
        console.debug("Index.tsx: getRecentProjectsGlobal returned", recent?.length || 0, "projects");
        console.debug("Index.tsx: Projects:", recent?.map?.((r: any) => ({ id: r.id, title: r.title, status: r.status })));
        
        if (recent && recent.length > 0) {
          setProjectsFetchCount(recent.length);
          const normalized = recent.map((p: any) => ({
            id: p.id,
            slug: p.slug || p.id || "untitled",
            title: p.title || p.name || "Untitled",
            description: p.description || p.excerpt || "",
            category: p.category || p.cat || "other",
            featured: !!p.featured,
            techStack: p.tech_stack || p.techStack || p.tech || [],
            githubUrl: p.github_url || p.githubUrl || p.github || "",
            liveUrl: p.live_url || p.liveUrl || p.live || "",
          }));
          console.debug("Index.tsx: Normalized and setting", normalized.length, "projects from Firestore");
          setFeaturedProjects(normalized);
        } else {
          console.warn("Index.tsx: No published projects found from Firestore, keeping static featured projects");
          setProjectsFetchCount(0);
        }
      } catch (err) {
        console.error("Index.tsx: Failed to load recent projects for home:", err);
        setProjectsFetchCount(-1);
        console.warn("Index.tsx: Keeping static featured projects as fallback");
      } finally {
        setProjectsLoading(false);
      }
    })();
  }, []);

  // Ensure a sensible demo title for SEO
  if (typeof document !== "undefined") {
    document.title = "Devloper's Portfolio";
  }

  return (
    <Layout>
      {process.env.NODE_ENV === "development" && (
        <div className="bg-yellow-500/20 border border-yellow-500/50 text-yellow-100 px-4 py-2 text-center text-sm sticky top-0 z-40">
          🔍 DEBUG: {projectsLoading ? "Loading..." : projectsFetchCount > 0 ? `${projectsFetchCount} recent projects from Firestore` : projectsFetchCount === -1 ? "Error loading from Firestore, using fallback" : "Showing static featured projects"} | Total: {featuredProjects.length}
        </div>
      )}
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: `url(${heroBg})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/80 to-background" />

        <div className="container-narrow relative z-10 px-4">
          <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-10 items-center">
            <div className="order-2 md:order-1 flex justify-center md:justify-start">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="relative"
              >
                <div className="absolute -inset-3 rounded-full bg-gradient-to-tr from-primary via-accent to-primary opacity-30 blur-xl animate-pulse" />
                <div className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-primary via-accent to-primary" style={{ animation: "spin 8s linear infinite" }} />
                <div className="relative w-48 h-48 md:w-56 md:h-56 rounded-full bg-card border-2 border-primary/30 overflow-hidden flex items-center justify-center">
                  <img src="/Pro.png" alt="Profile" className="w-full h-full object-cover" />
                </div>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="order-1 md:order-2"
            >
              <span className="inline-block px-3 py-1 text-xs font-semibold tracking-wider uppercase rounded-full bg-primary/10 text-primary border border-primary/20 mb-6">
                CS &amp; Telecommunication Engineering
              </span>

              <h1 className="text-4xl sm:text-5xl md:text-6xl font-heading font-bold leading-tight mb-4">
                Hi, I'm{" "}
                <span className="text-gradient glow-text">
                  Sheikh Torikul Islam
                </span>
              </h1>

              <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl">
                Android Developer and IoT-focused Engineering Student working on
                real-world research and smart systems at NSTU, Bangladesh.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
                >
                  <FolderOpen size={18} />
                  View Projects
                </Link>
                <Link
                  to="/blog"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg glass text-foreground font-medium hover:border-primary/30 transition-all"
                >
                  <BookOpen size={18} />
                  Read Blog
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg glass text-foreground font-medium hover:border-primary/30 transition-all"
                >
                  <MessageSquare size={18} />
                  Message Me
                </Link>
              </div>
            </motion.div>
          </div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-2"
          >
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="glass rounded-xl p-4 text-center"
              >
                <div className="text-2xl md:text-3xl font-heading font-bold text-primary">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="section-padding bg-red-500/5">
        <div className="container-narrow">
          <SectionHeading
            label="Portfolio"
            title="Featured Projects"
            description="Highlighted projects showcasing Android development, IoT systems, and research work."
          />
          <div className="mb-6 p-4 bg-orange-500/20 border-2 border-orange-500 text-orange-100 rounded-lg text-center">
            <div className="font-bold text-lg">🔍 FEATURED PROJECTS SECTION</div>
            <div className="text-sm mt-2">{featuredProjects.length} projects loaded | Loading: {projectsLoading ? "yes" : "no"}</div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredProjects && featuredProjects.length > 0 ? (
              featuredProjects.map((project, index) => {
                console.log("Rendering project card:", project.id, project.title);
                return (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    index={index}
                  />
                );
              })
            ) : (
              <div className="col-span-full text-center py-12 bg-blue-500/10 border-2 border-blue-500 rounded-lg">
                <div className="text-xl font-semibold text-blue-300">No projects available</div>
                <div className="text-sm text-muted-foreground mt-2">Please check back soon or view all projects below</div>
              </div>
            )}
          </div>
          <div className="text-center mt-8">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
            >
              View all projects <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* Skills Preview */}
      <section className="section-padding bg-card/30">
        <div className="container-narrow">
          <SectionHeading
            label="Tech Stack"
            title="Skills & Technologies"
            description="Core technologies I work with across mobile, IoT, and AI domains."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {skillGroups.slice(0, 3).map((group, index) => (
              <motion.div
                key={group.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="glass rounded-xl p-6"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary">
                    {iconMap[group.icon]}
                  </div>
                  <h3 className="font-heading font-semibold text-foreground">
                    {group.title}
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {group.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2.5 py-1 text-xs rounded-md bg-secondary text-muted-foreground"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link
              to="/skills"
              className="inline-flex items-center gap-2 text-sm text-primary hover:underline"
            >
              View full tech stack <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* Latest Blog Posts */}
      <section className="section-padding">
        <div className="container-narrow">
          <SectionHeading
            label="Blog"
            title="Latest Posts"
            description="Thoughts on Android development, IoT, and engineering research."
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {blogPosts.slice(0, 3).map((post, index) => (
              <BlogCard key={post.id} post={post} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Contact Preview */}
      <section className="section-padding bg-card/30">
        <div className="container-narrow text-center">
          <SectionHeading
            label="Get in Touch"
            title="Let's Work Together"
            description="Interested in research collaboration, internships, or Android development projects? Let's connect."
          />
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 px-8 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
          >
            <MessageSquare size={18} />
            Send a Message
          </Link>
        </div>
      </section>
    </Layout>
  );
};

export default Index;
