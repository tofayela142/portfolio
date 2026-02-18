import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getProjects } from "@/lib/firestore";
import { formatCategory } from "@/lib/utils";
import PortfolioLayout, { usePortfolioProfile } from "@/components/portfolio/PortfolioLayout";
import { ExternalLink, Github } from "lucide-react";

const PortfolioProjectsContent = () => {
  const profile = usePortfolioProfile();
  if (!profile) return null;
  const [projects, setProjects] = useState<any[]>([]);
  const [activeCategory, setActiveCategory] = useState("all");

  useEffect(() => {
    (async () => {
      const uid = profile?.id;
      if (!uid) return;
      try {
        const list = await getProjects(uid, true);
        console.debug("getProjects fetched:", `profiles/${uid}/projects`, { count: list.length, ids: list.map((p) => p.id) });
        setProjects(list);
      } catch (err: any) {
        console.error("Failed to load projects for profile:", uid, err?.message || err);
        setProjects([]);
      }
    })();
  }, [profile?.id]);

  const categories = ["all", ...Array.from(new Set(projects.map((p) => p.category)))];
  const filtered = activeCategory === "all" ? projects : projects.filter((p) => p.category === activeCategory);

  return (
    <section className="section-padding">
      <div className="container-narrow">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <h1 className="text-3xl font-heading font-bold text-foreground">Projects</h1>
        </motion.div>

        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {categories.map((cat) => (
            <button key={cat} onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-all capitalize ${
                activeCategory === cat ? "bg-primary text-primary-foreground" : "glass text-muted-foreground hover:text-foreground"
              }`}
            >
              {formatCategory(cat)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((project, i) => (
            <motion.div key={project.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="glass rounded-xl p-6 hover:border-primary/30 transition-all"
            >
              <span className="px-2 py-0.5 text-xs rounded bg-primary/10 text-primary">{formatCategory(project.category)}</span>
              <h3 className="text-xl font-heading font-semibold text-foreground mt-3 mb-2">{project.title}</h3>
              <p className="text-sm text-muted-foreground mb-4">{project.description}</p>
              <div className="flex flex-wrap gap-1.5 mb-4">
                {(project.tech_stack || []).map((tech: string) => (
                  <span key={tech} className="px-2 py-0.5 text-xs rounded bg-secondary text-muted-foreground">{tech}</span>
                ))}
              </div>
              <div className="flex gap-2">
                {project.github_url && (
                  <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors">
                    <Github size={14} /> GitHub
                  </a>
                )}
                {project.live_url && (
                  <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors">
                    <ExternalLink size={14} /> Live
                  </a>
                )}
              </div>
            </motion.div>
          ))}
        </div>
        {filtered.length === 0 && <p className="text-center text-muted-foreground py-12">No projects found.</p>}
      </div>
    </section>
  );
};

const PortfolioProjects = () => (
  <PortfolioLayout>
    <PortfolioProjectsContent />
  </PortfolioLayout>
);

export default PortfolioProjects;
