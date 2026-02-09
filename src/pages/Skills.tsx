import { motion } from "framer-motion";
import Layout from "@/components/layout/Layout";
import SectionHeading from "@/components/shared/SectionHeading";
import { skillGroups } from "@/data/skills";
import { Code2, Smartphone, Cpu, Brain, Wrench } from "lucide-react";

const iconMap: Record<string, React.ReactNode> = {
  Code2: <Code2 size={28} />,
  Smartphone: <Smartphone size={28} />,
  Cpu: <Cpu size={28} />,
  Brain: <Brain size={28} />,
  Wrench: <Wrench size={28} />,
};

const Skills = () => {
  return (
    <Layout>
      <section className="section-padding">
        <div className="container-narrow">
          <SectionHeading
            label="Tech Stack"
            title="Skills & Technologies"
            description="A comprehensive overview of my technical skills across various domains."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
            {skillGroups.map((group, index) => (
              <motion.div
                key={group.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
                className="glass rounded-xl p-8 hover:border-primary/30 transition-all duration-300 hover:glow-border group"
              >
                <div className="p-3 rounded-xl bg-primary/10 text-primary w-fit mb-5 group-hover:bg-primary/20 transition-colors">
                  {iconMap[group.icon]}
                </div>

                <h3 className="text-lg font-heading font-semibold text-foreground mb-4">
                  {group.title}
                </h3>

                <div className="space-y-2">
                  {group.skills.map((skill) => (
                    <div
                      key={skill}
                      className="flex items-center gap-2 text-sm text-muted-foreground"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      {skill}
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Skills;
