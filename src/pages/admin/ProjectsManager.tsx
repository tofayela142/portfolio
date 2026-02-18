import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getProjects, addProject, updateProject, deleteProject } from "@/lib/firestore";
import { formatCategory } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Save, Star, Eye, EyeOff, ExternalLink } from "lucide-react";

interface ProjectForm {
  id?: string;
  title: string;
  slug: string;
  description: string;
  long_description: string;
  category: string;
  tech_stack: string[];
  github_url: string;
  live_url: string;
  featured: boolean;
  status: string;
}

const emptyProject: ProjectForm = {
  title: "", slug: "", description: "", long_description: "", category: "web",
  tech_stack: [], github_url: "", live_url: "", featured: false, status: "draft",
};

const ProjectsManager = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [projects, setProjects] = useState<any[]>([]);
  const [editing, setEditing] = useState<ProjectForm | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    getProjects(user.uid, false).then(setProjects);
  }, [user]);

  const handleSave = async () => {
    if (!editing || !user) return;
    setSaving(true);
    const slug = editing.slug || editing.title.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    const payload = { ...editing, slug, user_id: user.uid };

    try {
      if (editing.id) {
        const { id, ...rest } = payload;
        await updateProject(user.uid, id!, rest);
        setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...rest } : p)));
        toast({ title: "Project updated!", description: `Wrote to profiles/${user.uid}/projects/${id}` });
        setEditing(null);
      } else {
        const { id, ...rest } = payload;
        const newId = await addProject(user.uid, rest);
        setProjects((prev) => [{ id: newId, ...rest, created_at: new Date().toISOString() }, ...prev]);
        toast({ title: "Project created!", description: `Wrote to profiles/${user.uid}/projects/${newId}` });
        setEditing(null);
      }
    } catch (err: any) {
      toast({ title: "Error", description: err?.message, variant: "destructive" });
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteProject(user!.uid, id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
    } catch (err: any) {
      toast({ title: "Error", description: err?.message, variant: "destructive" });
    }
  };

  const toggleStatus = async (id: string, current: string) => {
    const newStatus = current === "published" ? "draft" : "published";
    try {
      await updateProject(user!.uid, id, { status: newStatus });
      setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, status: newStatus } : p)));
      toast({ title: newStatus === "published" ? "Published" : "Unpublished", description: `Updated profiles/${user!.uid}/projects/${id} -> status=${newStatus}` });
    } catch (err: any) {
      toast({ title: "Error", description: err?.message, variant: "destructive" });
    }
  };

  const inputClass = "w-full px-4 py-2.5 rounded-lg bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary";

  if (editing) {
    return (
      <AdminLayout title={editing.id ? "Edit Project" : "New Project"}>
        <div className="max-w-2xl space-y-4">
          <div className="glass rounded-xl p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Title</label>
                <input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className={inputClass} placeholder="Project Title" />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Category</label>
                <select value={editing.category?.startsWith("custom:") ? "custom" : editing.category} onChange={(e) => {
                  if (e.target.value === "custom") {
                    setEditing({ ...editing, category: "custom:" });
                  } else {
                    setEditing({ ...editing, category: e.target.value });
                  }
                }} className={inputClass}>
                  <option value="web">Web</option>
                  <option value="mobile">Mobile</option>
                  <option value="iot">IoT</option>
                  <option value="ml">Machine Learning</option>
                  <option value="research">Research</option>
                  <option value="custom">Custom Category</option>
                </select>
              </div>
            </div>
            {editing.category?.startsWith("custom:") && (
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Custom Category Name</label>
                <input 
                  value={editing.category.slice(7)} 
                  onChange={(e) => setEditing({ ...editing, category: `custom:${e.target.value}` })} 
                  className={inputClass} 
                  placeholder="e.g., Game Development, Data Science, DevOps" 
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Short Description</label>
              <textarea value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className={`${inputClass} resize-none`} rows={2} />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Long Description</label>
              <textarea value={editing.long_description} onChange={(e) => setEditing({ ...editing, long_description: e.target.value })} className={`${inputClass} resize-none`} rows={5} />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Tech Stack (comma separated)</label>
              <input value={editing.tech_stack.join(", ")} onChange={(e) => setEditing({ ...editing, tech_stack: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} className={inputClass} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">GitHub URL</label>
                <input value={editing.github_url} onChange={(e) => setEditing({ ...editing, github_url: e.target.value })} className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Live URL</label>
                <input value={editing.live_url} onChange={(e) => setEditing({ ...editing, live_url: e.target.value })} className={inputClass} />
              </div>
            </div>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
                <input type="checkbox" checked={editing.featured} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} className="accent-primary" />
                Featured
              </label>
              <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
                <input type="checkbox" checked={editing.status === "published"} onChange={(e) => setEditing({ ...editing, status: e.target.checked ? "published" : "draft" })} className="accent-primary" />
                Published
              </label>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button onClick={handleSave} disabled={saving} className="w-full sm:w-auto inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
              <Save size={16} /> {saving ? "Saving..." : "Save"}
            </button>
            <button onClick={() => setEditing(null)} className="w-full sm:w-auto px-6 py-2.5 rounded-lg glass text-muted-foreground hover:text-foreground transition-all">Cancel</button>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Projects Manager">
      <button onClick={() => setEditing({ ...emptyProject })} className="w-full sm:w-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors mb-6">
        <Plus size={16} /> New Project
      </button>

      <div className="space-y-3">
        {projects.map((project) => (
          <div key={project.id} className="glass rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-heading font-semibold text-foreground truncate">{project.title}</h3>
                {project.featured && <Star size={14} className="text-yellow-500 fill-yellow-500 flex-shrink-0" />}
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 text-xs rounded bg-secondary text-muted-foreground">{formatCategory(project.category)}</span>
                <span className={`px-2 py-0.5 text-xs rounded ${project.status === "published" ? "bg-green-500/10 text-green-400" : "bg-yellow-500/10 text-yellow-400"}`}>
                  {project.status}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1 mt-3 sm:mt-0">
              <button onClick={() => toggleStatus(project.id, project.status)} className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-all" title={project.status === "published" ? "Unpublish" : "Publish"}>
                {project.status === "published" ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
              <button onClick={() => setEditing(project)} className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all">
                <ExternalLink size={16} />
              </button>
              <button onClick={() => handleDelete(project.id)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
        {projects.length === 0 && (
          <p className="text-center text-muted-foreground py-12">No projects yet. Create your first one!</p>
        )}
      </div>
    </AdminLayout>
  );
};

export default ProjectsManager;
