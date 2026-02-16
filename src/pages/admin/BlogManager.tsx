import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getPosts, addPost, updatePost, deletePost } from "@/lib/firestore";
import { uploadBlogImage } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Save, Eye, EyeOff, Image as ImageIcon } from "lucide-react";

// Convert Bangla and other non-ASCII text to transliterated slug (e.g. "আগামী" -> "agami")
function generateSlug(title: string): string {
  // Bangla to English transliteration map (common Bangla phonemes)
  const banglaMap: Record<string, string> = {
    'আ': 'a', 'অ': 'o', 'ই': 'i', 'ঈ': 'ee', 'উ': 'u', 'ঊ': 'oo', 'ঋ': 'ri',
    'এ': 'e', 'ঐ': 'oi', 'ও': 'o', 'ঔ': 'ou',
    'ক': 'k', 'খ': 'kh', 'গ': 'g', 'ঘ': 'gh', 'ঙ': 'ng',
    'চ': 'ch', 'ছ': 'chh', 'জ': 'j', 'ঝ': 'jh', 'ঞ': 'ny',
    'ট': 't', 'ঠ': 'th', 'ড': 'd', 'ঢ': 'dh', 'ণ': 'n',
    'ত': 't', 'থ': 'th', 'দ': 'd', 'ধ': 'dh', 'ন': 'n',
    'প': 'p', 'ফ': 'ph', 'ব': 'b', 'ভ': 'bh', 'ম': 'm',
    'য': 'y', 'র': 'r', 'ল': 'l', 'শ': 'sh', 'ষ': 'sh', 'স': 's', 'হ': 'h',
    'ড়': 'd', 'ঢ়': 'dh', 'য়': 'y', 'ৎ': 't',
    'ঃ': 'h', 'ঁ': 'n', '়': '',
  };
  
  let transliterated = '';
  for (const char of title) {
    transliterated += banglaMap[char] || char;
  }
  
  // Convert to lowercase, replace spaces and non-ASCII with hyphens
  return transliterated
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'untitled';
}

interface PostForm {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  tags: string[];
  reading_time: string;
  published: boolean;
   image_url?: string;
}

const emptyPost: PostForm = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  tags: [],
  reading_time: "5 min read",
  published: false,
  image_url: "",
};

const BlogManager = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [posts, setPosts] = useState<any[]>([]);
  const [editing, setEditing] = useState<PostForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    if (!user) return;
    getPosts(user.uid, false).then(setPosts);
  }, [user]);

  const handleSave = async () => {
    if (!editing || !user) return;
    setSaving(true);
    const slug = editing.slug || generateSlug(editing.title);
    const basePayload = { ...editing, slug, user_id: user.uid };

    try {
      if (editing.id) {
        const { id, ...rest } = basePayload;
        let imageUrl = editing.image_url || null;
        if (imageFile) {
          imageUrl = await uploadBlogImage(user.uid, id!, imageFile);
        }
        await updatePost(user.uid, id!, { ...rest, image_url: imageUrl });
        setPosts((prev) =>
          prev.map((p) => (p.id === id ? { ...p, ...rest, image_url: imageUrl, updated_at: new Date().toISOString() } : p))
        );
        toast({ title: "Post updated!" });
        setEditing(null);
        setImageFile(null);
      } else {
        const { id, ...rest } = basePayload;
        // First create the post without image to get postId
        const newId = await addPost(user.uid, { ...rest, image_url: null });
        let imageUrl: string | null = null;
        if (imageFile) {
          imageUrl = await uploadBlogImage(user.uid, newId, imageFile);
          await updatePost(user.uid, newId, { image_url: imageUrl });
        }
        setPosts((prev) => [
          { id: newId, ...rest, image_url: imageUrl, created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
          ...prev,
        ]);
        toast({ title: "Post created!" });
        setEditing(null);
        setImageFile(null);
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
              <label className="block text-sm font-medium text-foreground mb-1.5">Featured Image (optional)</label>
              <div className="flex items-center gap-3">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;
                    setImageFile(file);
                  }}
                  className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                />
                {(editing.image_url || imageFile) && (
                  <div className="w-16 h-16 rounded-md overflow-hidden border border-border/50 flex items-center justify-center bg-card">
                    {imageFile ? (
                      <ImageIcon size={20} className="text-primary" />
                    ) : (
                      <img src={editing.image_url} alt="Post" className="w-full h-full object-cover" />
                    )}
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground mt-1">This image will appear on your blog cards and post header.</p>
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
    <AdminLayout title="Blog Manager">
      <button onClick={() => setEditing({ ...emptyPost })} className="w-full sm:w-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary/80 text-primary-foreground font-medium hover:bg-primary/90 transition-colors mb-6 shadow-sm">
        <Plus size={16} /> New Post
      </button>

      <div className="space-y-3">
        {posts.map((post) => (
          <div key={post.id} className="glass rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex-1 min-w-0">
              <h3 className="font-heading font-semibold text-foreground truncate">{post.title}</h3>
              <div className="flex items-center gap-2 mt-1">
                <span className={`px-2 py-0.5 text-xs rounded ${post.published ? "bg-green-500/10 text-green-400" : "bg-yellow-500/10 text-yellow-400"}`}>
                  {post.published ? "Published" : "Draft"}
                </span>
                <span className="text-xs text-muted-foreground">{post.created_at ? new Date(post.created_at).toLocaleDateString() : ""}</span>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Eye size={12} /> {(post.views as number) ?? 0} views
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1 mt-3 sm:mt-0">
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
