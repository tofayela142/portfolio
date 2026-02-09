import { motion } from "framer-motion";
import Layout from "@/components/layout/Layout";
import SectionHeading from "@/components/shared/SectionHeading";
import { GraduationCap, Users, FlaskConical, Globe } from "lucide-react";

const About = () => {
  return (
    <Layout>
      <section className="section-padding">
        <div className="container-narrow">
          <SectionHeading
            label="About Me"
            title="Engineering Student & Developer"
            description="Building innovative solutions at the intersection of mobile development, IoT, and research."
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
            {/* Main Content */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-2 space-y-6"
            >
              <div className="glass rounded-xl p-8">
                <h3 className="text-xl font-heading font-semibold text-foreground mb-4">
                  Professional Summary
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  I am Sheikh Torikul Islam, a Computer Science &amp;
                  Telecommunication Engineering student at Noakhali Science and
                  Technology University (NSTU). My work spans Android
                  development, IoT system design, and machine learning research.
                  I am passionate about building smart, real-world systems that
                  solve practical problems — from real-time vehicle tracking
                  applications to automated fish farm monitoring powered by
                  Raspberry Pi and ML algorithms.
                </p>
                <p className="text-muted-foreground leading-relaxed mt-4">
                  As Vice President of the CSTE Club and a Research Assistant at
                  NSTU, I actively contribute to the academic and tech community.
                  I am seeking internship and research collaboration
                  opportunities to apply my technical expertise in impactful
                  projects.
                </p>
              </div>

              <div className="glass rounded-xl p-8">
                <h3 className="text-xl font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
                  <GraduationCap size={22} className="text-primary" />
                  Education
                </h3>
                <div className="border-l-2 border-primary/30 pl-6 ml-1">
                  <h4 className="font-heading font-semibold text-foreground">
                    BSc in Computer Science &amp; Telecommunication Engineering
                  </h4>
                  <p className="text-primary text-sm font-medium mt-1">
                    Noakhali Science and Technology University (NSTU)
                  </p>
                  <p className="text-muted-foreground text-sm mt-1">
                    2022 – 2026 • Noakhali, Bangladesh
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Sidebar */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="space-y-6"
            >
              {/* Roles */}
              <div className="glass rounded-xl p-6">
                <h3 className="text-lg font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Users size={20} className="text-primary" />
                  Roles
                </h3>
                <div className="space-y-3">
                  <div className="p-3 rounded-lg bg-secondary">
                    <p className="text-sm font-medium text-foreground">
                      Vice President
                    </p>
                    <p className="text-xs text-muted-foreground">CSTE Club</p>
                  </div>
                  <div className="p-3 rounded-lg bg-secondary">
                    <p className="text-sm font-medium text-foreground">
                      Research Assistant
                    </p>
                    <p className="text-xs text-muted-foreground">NSTU</p>
                  </div>
                </div>
              </div>

              {/* Research Interests */}
              <div className="glass rounded-xl p-6">
                <h3 className="text-lg font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
                  <FlaskConical size={20} className="text-primary" />
                  Research Interests
                </h3>
                <div className="flex flex-wrap gap-2">
                  {[
                    "IoT Systems",
                    "Machine Learning",
                    "Computer Vision",
                    "Smart Agriculture",
                    "Mobile Computing",
                  ].map((interest) => (
                    <span
                      key={interest}
                      className="px-2.5 py-1 text-xs rounded-md bg-primary/10 text-primary border border-primary/20"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>

              {/* Languages */}
              <div className="glass rounded-xl p-6">
                <h3 className="text-lg font-heading font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Globe size={20} className="text-primary" />
                  Languages
                </h3>
                <div className="space-y-3">
                  {[
                    { lang: "English", level: "Fluent", pct: 90 },
                    { lang: "Bangla", level: "Fluent", pct: 100 },
                    { lang: "Hindi", level: "Moderate", pct: 50 },
                  ].map((l) => (
                    <div key={l.lang}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-foreground">{l.lang}</span>
                        <span className="text-muted-foreground">{l.level}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-primary transition-all duration-700"
                          style={{ width: `${l.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default About;
