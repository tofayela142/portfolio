import { useEffect, useState, useCallback } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getAllCommentsForUser, approveComment, deleteComment } from "@/lib/firestore";
import { useToast } from "@/hooks/use-toast";
import { Check, Trash2, RefreshCw } from "lucide-react";

const CommentsModeration = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [comments, setComments] = useState<{ comment: any; postTitle: string; postId: string }[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchComments = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await getAllCommentsForUser(user.uid);
      setComments(data);
    } catch (err: any) {
      console.error("Failed to load comments", err);
      toast({ title: "Failed to load comments", description: err?.message, variant: "destructive" });
      setComments([]);
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const approve = async (postId: string, commentId: string) => {
    try {
      await approveComment(user!.uid, postId, commentId);
      setComments((prev) => prev.map((c) => (c.comment.id === commentId ? { ...c, comment: { ...c.comment, approved: true } } : c)));
    } catch (err: any) {
      toast({ title: "Error", description: err?.message, variant: "destructive" });
    }
  };

  const handleDelete = async (postId: string, commentId: string) => {
    try {
      await deleteComment(user!.uid, postId, commentId);
      setComments((prev) => prev.filter((c) => !(c.comment.id === commentId && c.postId === postId)));
    } catch (err: any) {
      toast({ title: "Error", description: err?.message, variant: "destructive" });
    }
  };

  const pending = comments.filter((c) => !c.comment.approved);
  const approved = comments.filter((c) => c.comment.approved);

  return (
    <AdminLayout title="Comments Moderation">
      <div className="flex items-center justify-end mb-6">
        <button
          onClick={fetchComments}
          disabled={loading}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary transition-all disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
      <>
      {pending.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-heading font-semibold text-foreground mb-4">
            Pending ({pending.length})
          </h2>
          <div className="space-y-3">
            {pending.map(({ comment, postTitle, postId }) => (
              <div key={comment.id + postId} className="glass rounded-xl p-4 border-yellow-500/20">
                <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                  <div className="flex-1">
                    <p className="text-xs text-muted-foreground mb-1">
                      On: <span className="text-primary">{postTitle}</span>
                    </p>
                    <p className="text-sm font-medium text-foreground">{comment.author_name}</p>
                    <p className="text-sm text-muted-foreground mt-1 break-words whitespace-pre-wrap">{comment.comment_text}</p>
                    <p className="text-xs text-muted-foreground/60 mt-2">{comment.created_at ? new Date(comment.created_at).toLocaleString() : ""}</p>
                  </div>
                  <div className="flex gap-1 flex-shrink-0 mt-3 sm:mt-0">
                    <button onClick={() => approve(postId, comment.id)} className="p-2 rounded-lg text-muted-foreground hover:text-green-400 hover:bg-green-500/10 transition-all">
                      <Check size={16} />
                    </button>
                    <button onClick={() => handleDelete(postId, comment.id)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all">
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
          {approved.map(({ comment, postTitle, postId }) => (
            <div key={comment.id + postId} className="glass rounded-xl p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground mb-1">
                    On: <span className="text-primary">{postTitle}</span>
                  </p>
                  <p className="text-sm font-medium text-foreground">{comment.author_name}</p>
                  <p className="text-sm text-muted-foreground mt-1">{comment.comment_text}</p>
                </div>
                <button onClick={() => handleDelete(postId, comment.id)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
          {approved.length === 0 && !loading && <p className="text-center text-muted-foreground py-8">No approved comments.</p>}
        </div>
      </div>
      </>
      )}
    </AdminLayout>
  );
};

export default CommentsModeration;
