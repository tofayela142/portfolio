import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Save, GraduationCap, Briefcase, Code2, Globe, Award } from "lucide-react";

type SectionType = "education" | "experience" | "skill_groups" | "languages" | "achievements";

const ResumeManager = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<SectionType>("education");
  const [data, setData] = useState<Record<SectionType, any[]>>({
    education: [], experience: [], skill_groups: [], languages: [], achievements: [],
  });
  const [saving, setSaving] = useState(false);

  const tabs = [
    { key: "education" as SectionType, label: "Education", icon: GraduationCap },
    { key: "experience" as SectionType, label: "Experience", icon: Briefcase },
    { key: "skill_groups" as SectionType, label: "Skills", icon: Code2 },
    { key: "languages" as SectionType, label: "Languages", icon: Globe },
    { key: "achievements" as SectionType, label: "Achievements", icon: Award },
  ];

  useEffect(() => {
    if (!user) return;
    const fetchAll = async () => {
      const results = await Promise.all(
        (["education", "experience", "skill_groups", "languages", "achievements"] as SectionType[]).map(
          (table) => supabase.from(table).select("*").eq("user_id", user.id).order("sort_order")
        )
      );
      setData({
        education: results[0].data || [],
        experience: results[1].data || [],
        skill_groups: results[2].data || [],
        languages: results[3].data || [],
        achievements: results[4].data || [],
      });
    };
    fetchAll();
  }, [user]);

  const addItem = async () => {
    if (!user) return;
    let newItem: any = { user_id: user.id, sort_order: data[activeTab].length };

    switch (activeTab) {
      case "education": newItem = { ...newItem, institution: "", degree: "", field_of_study: "" }; break;
      case "experience": newItem = { ...newItem, company: "", position: "", location: "" }; break;
      case "skill_groups": newItem = { ...newItem, group_name: "", skills: [] }; break;
      case "languages": newItem = { ...newItem, language_name: "", proficiency: "intermediate" }; break;
      case "achievements": newItem = { ...newItem, title: "", description: "" }; break;
    }

    const { data: inserted, error } = await supabase.from(activeTab).insert(newItem).select().single();
    if (error) {
      toast({ title: "Failed to add", description: error.message, variant: "destructive" });
    } else if (inserted) {
      setData((prev) => ({ ...prev, [activeTab]: [...prev[activeTab], inserted] }));
    }
  };

  const deleteItem = async (id: string) => {
    const { error } = await supabase.from(activeTab).delete().eq("id", id);
    if (error) {
      toast({ title: "Failed to delete", description: error.message, variant: "destructive" });
    } else {
      setData((prev) => ({ ...prev, [activeTab]: prev[activeTab].filter((i) => i.id !== id) }));
    }
  };

  const updateItem = (id: string, field: string, value: any) => {
    setData((prev) => ({
      ...prev,
      [activeTab]: prev[activeTab].map((i) => (i.id === id ? { ...i, [field]: value } : i)),
    }));
  };

  const saveAll = async () => {
    setSaving(true);
    for (const item of data[activeTab]) {
      const { id, created_at, updated_at, ...rest } = item;
      await supabase.from(activeTab).update(rest).eq("id", id);
    }
    toast({ title: "Saved!" });
    setSaving(false);
  };

  const inputClass = "w-full px-3 py-2 rounded-lg bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm";

  const renderFields = (item: any) => {
    switch (activeTab) {
      case "education":
        return (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input value={item.institution} onChange={(e) => updateItem(item.id, "institution", e.target.value)} className={inputClass} placeholder="Institution" />
            <input value={item.degree} onChange={(e) => updateItem(item.id, "degree", e.target.value)} className={inputClass} placeholder="Degree" />
            <input value={item.field_of_study || ""} onChange={(e) => updateItem(item.id, "field_of_study", e.target.value)} className={inputClass} placeholder="Field of Study" />
          </div>
        );
      case "experience":
        return (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input value={item.company} onChange={(e) => updateItem(item.id, "company", e.target.value)} className={inputClass} placeholder="Company" />
            <input value={item.position} onChange={(e) => updateItem(item.id, "position", e.target.value)} className={inputClass} placeholder="Position" />
            <input value={item.location || ""} onChange={(e) => updateItem(item.id, "location", e.target.value)} className={inputClass} placeholder="Location" />
          </div>
        );
      case "skill_groups":
        return (
          <div className="space-y-2">
            <input value={item.group_name} onChange={(e) => updateItem(item.id, "group_name", e.target.value)} className={inputClass} placeholder="Group Name (e.g. Frontend)" />
            <input
              value={(item.skills || []).join(", ")}
              onChange={(e) => updateItem(item.id, "skills", e.target.value.split(",").map((s: string) => s.trim()).filter(Boolean))}
              className={inputClass}
              placeholder="Skills (comma separated): React, TypeScript, Tailwind"
            />
          </div>
        );
      case "languages":
        return (
          <div className="grid grid-cols-2 gap-3">
            <input value={item.language_name} onChange={(e) => updateItem(item.id, "language_name", e.target.value)} className={inputClass} placeholder="Language" />
            <select value={item.proficiency} onChange={(e) => updateItem(item.id, "proficiency", e.target.value)} className={inputClass}>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="fluent">Fluent</option>
              <option value="native">Native</option>
            </select>
          </div>
        );
      case "achievements":
        return (
          <div className="space-y-2">
            <input value={item.title} onChange={(e) => updateItem(item.id, "title", e.target.value)} className={inputClass} placeholder="Title" />
            <textarea value={item.description || ""} onChange={(e) => updateItem(item.id, "description", e.target.value)} className={`${inputClass} resize-none`} rows={2} placeholder="Description" />
          </div>
        );
    }
  };

  return (
    <AdminLayout title="Resume / CV Manager">
      {/* Tabs */}
      <div className="flex flex-wrap gap-1 mb-6 p-1 glass rounded-xl w-fit">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                activeTab === tab.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Items */}
      <div className="space-y-3">
        {data[activeTab].map((item) => (
          <div key={item.id} className="glass rounded-xl p-4 flex gap-3 items-start">
            <div className="flex-1">{renderFields(item)}</div>
            <button onClick={() => deleteItem(item.id)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      <div className="flex gap-3 mt-6">
        <button onClick={addItem} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg glass text-foreground font-medium hover:border-primary/30 transition-all">
          <Plus size={16} /> Add {activeTab === "skill_groups" ? "Skill Group" : activeTab.slice(0, -1).replace(/_/g, " ")}
        </button>
        <button onClick={saveAll} disabled={saving} className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
          <Save size={16} /> {saving ? "Saving..." : "Save All"}
        </button>
      </div>
    </AdminLayout>
  );
};

export default ResumeManager;
