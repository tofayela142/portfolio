import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getAllResumeSections } from "@/lib/firestore";
import PortfolioLayout, { usePortfolioProfile } from "@/components/portfolio/PortfolioLayout";
import { GraduationCap, Briefcase, Code2, Globe, Award } from "lucide-react";

const PortfolioAboutContent = () => {
  const profile = usePortfolioProfile();
  const [education, setEducation] = useState<any[]>([]);
  const [experience, setExperience] = useState<any[]>([]);
  const [skillGroups, setSkillGroups] = useState<any[]>([]);
  const [languages, setLanguages] = useState<any[]>([]);
  const [achievements, setAchievements] = useState<any[]>([]);

  useEffect(() => {
    const uid = profile.id;
    getAllResumeSections(uid).then((data) => {
      setEducation(data.education || []);
      setExperience(data.experience || []);
      setSkillGroups(data.skill_groups || []);
      setLanguages(data.languages || []);
      setAchievements(data.achievements || []);
    });
  }, [profile.id]);

  return (
    <section className="section-padding">
      <div className="container-narrow max-w-4xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <h1 className="text-3xl font-heading font-bold text-foreground">About {profile.full_name}</h1>
          {profile.bio && <p className="text-muted-foreground mt-3 max-w-2xl mx-auto">{profile.bio}</p>}
        </motion.div>

        <div className="space-y-10">
            {education.length > 0 && (
            <div className="glass rounded-xl p-8">
              <h2 className="text-xl font-heading font-semibold text-foreground mb-6 flex items-center gap-2">
                <GraduationCap size={22} className="text-primary" /> Education
              </h2>
              <div className="space-y-4">
                {education.map((edu) => (
                  <div key={edu.id} className="border-l-2 border-primary/30 pl-6 space-y-1">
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

                    {/* Line 3: Years (Muted, Small) */}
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
                ))}
              </div>
            </div>
          )}

          {experience.length > 0 && (
            <div className="glass rounded-xl p-8">
              <h2 className="text-xl font-heading font-semibold text-foreground mb-6 flex items-center gap-2">
                <Briefcase size={22} className="text-primary" /> Experience
              </h2>
              <div className="space-y-4">
                {experience.map((exp) => (
                  <div key={exp.id} className="border-l-2 border-primary/30 pl-6 space-y-1">
                    {/* Line 1: Position Title (White, Bold, Base) */}
                    <h3 className="font-heading font-semibold text-white text-base">{exp.position}</h3>
                    
                    {/* Line 2: Organization Name (Cyan, Medium) */}
                    <p className="text-sm font-medium text-primary">{exp.company}</p>
                    
                    {/* Line 3: Meta - Dates + Location (Muted Gray, Small) */}
                    {(exp.start_date || exp.end_date || exp.location) && (
                      <p className="text-sm text-muted-foreground">
                        {exp.start_date && new Date(exp.start_date).toLocaleDateString("en", { month: "short", year: "numeric" })}
                        {exp.end_date && ` – ${exp.is_current ? "Present" : new Date(exp.end_date).toLocaleDateString("en", { month: "short", year: "numeric" })}`}
                        {exp.location && ` • ${exp.location}`}
                      </p>
                    )}
                    
                    {/* Line 4: Description (Normal color, readable) */}
                    {exp.description && <p className="text-sm text-slate-300 leading-relaxed">{exp.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {skillGroups.length > 0 && (
            <div className="glass rounded-xl p-8">
              <h2 className="text-xl font-heading font-semibold text-foreground mb-6 flex items-center gap-2">
                <Code2 size={22} className="text-primary" /> Skills
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {skillGroups.map((group) => (
                  <div key={group.id} className="p-4 rounded-lg bg-secondary">
                    <h4 className="font-medium text-primary mb-2">{group.group_name}</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {(group.skills || []).map((skill: string) => (
                        <span key={skill} className="px-2.5 py-0.5 text-xs rounded-full border border-primary/50 text-primary bg-primary/5">{skill}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {languages.length > 0 && (
            <div className="glass rounded-xl p-8">
              <h2 className="text-xl font-heading font-semibold text-foreground mb-6 flex items-center gap-2">
                <Globe size={22} className="text-primary" /> Languages
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {languages.map((lang) => (
                  <div key={lang.id} className="p-3 rounded-lg bg-secondary text-center">
                    <p className="font-medium text-foreground">{lang.language_name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{lang.proficiency}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {achievements.length > 0 && (
            <div className="glass rounded-xl p-8">
              <h2 className="text-xl font-heading font-semibold text-foreground mb-6 flex items-center gap-2">
                <Award size={22} className="text-primary" /> Achievements
              </h2>
              <div className="space-y-3">
                {achievements.map((ach) => (
                  <div key={ach.id} className="p-4 rounded-lg bg-secondary">
                    <h4 className="font-medium text-foreground">{ach.title}</h4>
                    {ach.description && <p className="text-sm text-muted-foreground mt-1">{ach.description}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

const PortfolioAbout = () => (
  <PortfolioLayout>
    <PortfolioAboutContent />
  </PortfolioLayout>
);

export default PortfolioAbout;
