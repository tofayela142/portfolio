import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Check, Trash2 } from "lucide-react";

const CommentsModeration = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [comments, setComments] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    // Get all comments on the user's posts
    supabase
      .from("comments")
      .select("*, posts!inner(title, user_id)")
      .eq("posts.user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => setComments(data || []));
  }, [user]);

  const approveComment = async (id: string) => {
    const { error } = await supabase.from("comments").update({ approved: true }).eq("id", id);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else setComments((prev) => prev.map((c) => (c.id === id ? { ...c, approved: true } : c)));
  };

  const deleteComment = async (id: string) => {
    const { error } = await supabase.from("comments").delete().eq("id", id);
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else setComments((prev) => prev.filter((c) => c.id !== id));
  };

  const pending = comments.filter((c) => !c.approved);
  const approved = comments.filter((c) => c.approved);

  return (
    <AdminLayout title="Comments Moderation">
      {pending.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-heading font-semibold text-foreground mb-4">
            Pending ({pending.length})
          </h2>
          <div className="space-y-3">
            {pending.map((comment) => (
              <div key={comment.id} className="glass rounded-xl p-4 border-yellow-500/20">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground mb-1">
                      On: <span className="text-primary">{comment.posts?.title}</span>
                    </p>
                    <p className="text-sm font-medium text-foreground">{comment.author_name}</p>
                    <p className="text-sm text-muted-foreground mt-1">{comment.comment_text}</p>
                    <p className="text-xs text-muted-foreground/60 mt-2">{new Date(comment.created_at).toLocaleString()}</p>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <button onClick={() => approveComment(comment.id)} className="p-2 rounded-lg text-muted-foreground hover:text-green-400 hover:bg-green-500/10 transition-all">
                      <Check size={16} />
                    </button>
                    <button onClick={() => deleteComment(comment.id)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="text-lg font-heading font-semibold text-foreground mb-4">
          Approved ({approved.length})
        </h2>
        <div className="space-y-3">
          {approved.map((comment) => (
            <div key={comment.id} className="glass rounded-xl p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground mb-1">
                    On: <span className="text-primary">{comment.posts?.title}</span>
                  </p>
                  <p className="text-sm font-medium text-foreground">{comment.author_name}</p>
                  <p className="text-sm text-muted-foreground mt-1">{comment.comment_text}</p>
                </div>
                <button onClick={() => deleteComment(comment.id)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
          {approved.length === 0 && <p className="text-center text-muted-foreground py-8">No approved comments.</p>}
        </div>
      </div>
    </AdminLayout>
  );
};

export default CommentsModeration;
