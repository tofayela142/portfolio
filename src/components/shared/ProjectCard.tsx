import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ExternalLink, Github } from "lucide-react";
import type { Project } from "@/data/projects";

interface ProjectCardProps {
  project: Project;
  index: number;
}

const categoryColors: Record<string, string> = {
  android: "bg-green-500/10 text-green-400 border-green-500/20",
  iot: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  ml: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  research: "bg-orange-500/10 text-orange-400 border-orange-500/20",
};

const ProjectCard = ({ project, index }: ProjectCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <Link
        to={`/projects/${project.slug}`}
        className="group block h-full rounded-xl glass p-6 hover:border-primary/30 transition-all duration-300 hover:glow-border"
      >
        <div className="flex items-center justify-between mb-4">
          <span
            className={`inline-block px-2.5 py-1 text-xs font-medium rounded-md border ${
              categoryColors[project.category]
            }`}
          >
            {project.category.toUpperCase()}
          </span>
          <div className="flex gap-2">
            {project.githubUrl && (
              <span className="p-1.5 rounded-md bg-secondary text-muted-foreground group-hover:text-primary transition-colors">
                <Github size={16} />
              </span>
            )}
            {project.liveUrl && (
              <span className="p-1.5 rounded-md bg-secondary text-muted-foreground group-hover:text-primary transition-colors">
                <ExternalLink size={16} />
              </span>
            )}
          </div>
        </div>

        <h3 className="text-lg font-heading font-semibold text-white group-hover:text-primary transition-colors mb-2">
          {project.title}
        </h3>

        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
          {project.description}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {project.techStack.slice(0, 4).map((tech) => (
            <span
              key={tech}
              className="px-2.5 py-0.5 text-xs rounded-full border border-primary/50 text-primary/80 bg-primary/5"
            >
              {tech}
            </span>
          ))}
        </div>
      </Link>
    </motion.div>
  );
};

export default ProjectCard;
