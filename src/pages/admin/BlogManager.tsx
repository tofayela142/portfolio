import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getPosts, addPost, updatePost, deletePost } from "@/lib/firestore";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Save, Eye, EyeOff } from "lucide-react";

interface PostForm {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  tags: string[];
  reading_time: string;
  published: boolean;
}

const emptyPost: PostForm = {
  title: "", slug: "", excerpt: "", content: "", tags: [], reading_time: "5 min read", published: false,
};

const BlogManager = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [posts, setPosts] = useState<any[]>([]);
  const [editing, setEditing] = useState<PostForm | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    getPosts(user.uid, false).then(setPosts);
  }, [user]);

  const handleSave = async () => {
    if (!editing || !user) return;
    setSaving(true);
    const slug = editing.slug || editing.title.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
    const payload = { ...editing, slug, user_id: user.uid };

    try {
      if (editing.id) {
        const { id, ...rest } = payload;
        await updatePost(user.uid, id!, rest);
        setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, ...rest } : p)));
        toast({ title: "Post updated!" });
        setEditing(null);
      } else {
        const { id, ...rest } = payload;
        const newId = await addPost(user.uid, rest);
        setPosts((prev) => [{ id: newId, ...rest, created_at: new Date().toISOString() }, ...prev]);
        toast({ title: "Post created!" });
        setEditing(null);
      }
    } catch (err: any) {
      toast({ title: "Error", description: err?.message, variant: "destructive" });
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    try {
      await deletePost(user!.uid, id);
      setPosts((prev) => prev.filter((p) => p.id !== id));
    } catch (err: any) {
      toast({ title: "Error", description: err?.message, variant: "destructive" });
    }
  };

  const togglePublished = async (id: string, current: boolean) => {
    try {
      await updatePost(user!.uid, id, { published: !current });
      setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, published: !current } : p)));
    } catch (err: any) {
      toast({ title: "Error", description: err?.message, variant: "destructive" });
    }
  };

  const inputClass = "w-full px-4 py-2.5 rounded-lg bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary";

  if (editing) {
    return (
      <AdminLayout title={editing.id ? "Edit Post" : "New Post"}>
        <div className="max-w-2xl space-y-4">
          <div className="glass rounded-xl p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Title</label>
              <input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className={inputClass} placeholder="Post Title" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Excerpt</label>
              <textarea value={editing.excerpt} onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })} className={`${inputClass} resize-none`} rows={2} placeholder="Short summary..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Content (Markdown)</label>
              <textarea value={editing.content} onChange={(e) => setEditing({ ...editing, content: e.target.value })} className={`${inputClass} resize-none font-mono text-sm`} rows={15} placeholder="Write your post..." />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Tags (comma separated)</label>
                <input value={editing.tags.join(", ")} onChange={(e) => setEditing({ ...editing, tags: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Reading Time</label>
                <input value={editing.reading_time} onChange={(e) => setEditing({ ...editing, reading_time: e.target.value })} className={inputClass} />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
              <input type="checkbox" checked={editing.published} onChange={(e) => setEditing({ ...editing, published: e.target.checked })} className="accent-primary" />
              Published
            </label>
          </div>
          <div className="flex gap-3">
            <button onClick={handleSave} disabled={saving} className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
              <Save size={16} /> {saving ? "Saving..." : "Save"}
            </button>
            <button onClick={() => setEditing(null)} className="px-6 py-2.5 rounded-lg glass text-muted-foreground hover:text-foreground transition-all">Cancel</button>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Blog Manager">
      <button onClick={() => setEditing({ ...emptyPost })} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors mb-6">
        <Plus size={16} /> New Post
      </button>

      <div className="space-y-3">
        {posts.map((post) => (
          <div key={post.id} className="glass rounded-xl p-4 flex items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h3 className="font-heading font-semibold text-foreground truncate">{post.title}</h3>
              <div className="flex items-center gap-2 mt-1">
                <span className={`px-2 py-0.5 text-xs rounded ${post.published ? "bg-green-500/10 text-green-400" : "bg-yellow-500/10 text-yellow-400"}`}>
                  {post.published ? "Published" : "Draft"}
                </span>
                <span className="text-xs text-muted-foreground">{post.created_at ? new Date(post.created_at).toLocaleDateString() : ""}</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => togglePublished(post.id, post.published)} className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-all">
                {post.published ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
              <button onClick={() => setEditing(post)} className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all">
                <Save size={16} />
              </button>
              <button onClick={() => handleDelete(post.id)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
        {posts.length === 0 && <p className="text-center text-muted-foreground py-12">No blog posts yet.</p>}
      </div>
    </AdminLayout>
  );
};

export default BlogManager;
