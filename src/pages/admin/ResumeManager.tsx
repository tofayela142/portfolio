import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getAllResumeSections, addResumeItem, deleteResumeItem, saveAllResumeItems, type ResumeSection } from "@/lib/firestore";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Save, GraduationCap, Briefcase, Code2, Globe, Award } from "lucide-react";
import { Combobox } from "@/components/ui/combobox";
import { universities, departments, educationStatuses } from "@/data/educationSuggestions";

type SectionType = ResumeSection;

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
    getAllResumeSections(user.uid).then(setData);
  }, [user]);

  const addItem = async () => {
    if (!user) return;
    let newItem: any = { user_id: user.uid, sort_order: data[activeTab].length };

    switch (activeTab) {
      case "education": newItem = { ...newItem, institution: "", status: "", department: "", startYear: new Date().getFullYear(), endYear: new Date().getFullYear(), cgpa: null, others: "" }; break;
      case "experience": newItem = { ...newItem, company: "", position: "", location: "", start_date: "", end_date: "", is_current: false, description: "" }; break;
      case "skill_groups": newItem = { ...newItem, group_name: "", skills: [] }; break;
      case "languages": newItem = { ...newItem, language_name: "", proficiency: "intermediate" }; break;
      case "achievements": newItem = { ...newItem, title: "", description: "" }; break;
    }

    try {
      const id = await addResumeItem(user.uid, activeTab, newItem);
      setData((prev) => ({ ...prev, [activeTab]: [...prev[activeTab], { ...newItem, id }] }));
    } catch (err: any) {
      toast({ title: "Failed to add", description: err?.message, variant: "destructive" });
    }
  };

  const deleteItem = async (id: string) => {
    try {
      await deleteResumeItem(user!.uid, activeTab, id);
      setData((prev) => ({ ...prev, [activeTab]: prev[activeTab].filter((i) => i.id !== id) }));
    } catch (err: any) {
      toast({ title: "Failed to delete", description: err?.message, variant: "destructive" });
    }
  };

  const updateItem = (id: string, field: string, value: any) => {
    setData((prev) => ({
      ...prev,
      [activeTab]: prev[activeTab].map((i) => (i.id === id ? { ...i, [field]: value } : i)),
    }));
  };

  const saveAll = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await saveAllResumeItems(user.uid, activeTab, data[activeTab]);
      toast({ title: "Saved!" });
    } catch (err: any) {
      toast({ title: "Error", description: err?.message, variant: "destructive" });
    }
    setSaving(false);
  };

  const inputClass = "w-full px-3 py-2 rounded-lg bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm";

  const renderFields = (item: any) => {
    switch (activeTab) {
      case "education":
        return (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Combobox 
                value={item.institution} 
                onValueChange={(e) => updateItem(item.id, "institution", e)} 
                suggestions={universities}
                placeholder="University (searchable)"
              />
              <Combobox 
                value={item.status} 
                onValueChange={(e) => updateItem(item.id, "status", e)} 
                suggestions={educationStatuses}
                placeholder="Degree/Status (BSc, MSc, etc.)"
              />
            </div>
            <div className="grid grid-cols-1 gap-3">
              <Combobox 
                value={item.department || ""} 
                onValueChange={(e) => updateItem(item.id, "department", e)} 
                suggestions={departments}
                placeholder="Department/Major (searchable)"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input type="number" value={item.startYear || ""} onChange={(e) => updateItem(item.id, "startYear", e.target.value ? parseInt(e.target.value) : "")} className={inputClass} placeholder="Start Year" />
              <input type="number" value={item.endYear || ""} onChange={(e) => updateItem(item.id, "endYear", e.target.value ? parseInt(e.target.value) : "")} className={inputClass} placeholder="End Year" />
              <input type="number" step="0.01" value={item.cgpa || ""} onChange={(e) => updateItem(item.id, "cgpa", e.target.value ? parseFloat(e.target.value) : null)} className={inputClass} placeholder="CGPA (optional)" />
              <input value={item.others || ""} onChange={(e) => updateItem(item.id, "others", e.target.value)} className={inputClass} placeholder="Additional Info (optional)" />
            </div>
          </div>
        );
      case "experience":
        return (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input value={item.company} onChange={(e) => updateItem(item.id, "company", e.target.value)} className={inputClass} placeholder="Company" />
              <input value={item.position} onChange={(e) => updateItem(item.id, "position", e.target.value)} className={inputClass} placeholder="Position" />
              <input value={item.location || ""} onChange={(e) => updateItem(item.id, "location", e.target.value)} className={inputClass} placeholder="Location" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input type="date" value={item.start_date || ""} onChange={(e) => updateItem(item.id, "start_date", e.target.value)} className={inputClass} placeholder="Start Date" />
              <input type="date" value={item.end_date || ""} onChange={(e) => updateItem(item.id, "end_date", e.target.value)} className={inputClass} placeholder="End Date" disabled={item.is_current} />
              <label className="flex items-center gap-2 px-3 py-2">
                <input type="checkbox" checked={item.is_current || false} onChange={(e) => updateItem(item.id, "is_current", e.target.checked)} className="w-4 h-4 rounded" />
                <span className="text-sm text-muted-foreground">Currently working</span>
              </label>
            </div>
            <textarea value={item.description || ""} onChange={(e) => updateItem(item.id, "description", e.target.value)} className={`${inputClass} resize-none`} rows={2} placeholder="Description (what did you do?)" />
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
      <div className="flex gap-1 mb-6 p-1 glass rounded-xl overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-5 py-2 whitespace-nowrap min-w-[120px] text-sm font-medium rounded-lg transition-all ${
                activeTab === tab.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        {data[activeTab].map((item) => (
          <div key={item.id} className="glass rounded-xl p-4 flex flex-col sm:flex-row gap-3 items-start">
            <div className="flex-1">{renderFields(item)}</div>
            <div className="flex-shrink-0 mt-3 sm:mt-0">
              <button onClick={() => deleteItem(item.id)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mt-6">
        <button onClick={addItem} className="w-full sm:w-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-lg glass text-foreground font-medium hover:border-primary/30 transition-all">
          <Plus size={16} /> Add {activeTab === "skill_groups" ? "Skill Group" : activeTab.slice(0, -1).replace(/_/g, " ")}
        </button>
        <button onClick={saveAll} disabled={saving} className="w-full sm:w-auto inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
          <Save size={16} /> {saving ? "Saving..." : "Save All"}
        </button>
      </div>
    </AdminLayout>
  );
};

export default ResumeManager;
