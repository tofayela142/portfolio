import { useEffect, useState, useCallback } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getMessages, toggleMessageRead, deleteMessage } from "@/lib/firestore";
import { Trash2, Mail, MailOpen, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const Inbox = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMessages = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await getMessages(user.uid);
      setMessages(data);
    } catch (err: any) {
      console.error("Failed to load inbox messages", err);
      toast({
        title: "Failed to load messages",
        description: err?.message || "Please check your connection or Firestore rules.",
        variant: "destructive",
      });
      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const toggleRead = async (id: string, read: boolean) => {
    try {
      await toggleMessageRead(id, read);
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, read: !read } : m)));
    } catch (err: any) {
      console.error("Failed to toggle message read state", err);
      toast({
        title: "Update failed",
        description: err?.message || "Could not update message status.",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
    } catch (err: any) {
      console.error("Failed to delete message", err);
      toast({
        title: "Delete failed",
        description: err?.message || "Could not delete message.",
        variant: "destructive",
      });
    }
  };

  return (
    <AdminLayout title="Inbox">
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-muted-foreground">{messages.filter((m) => !m.read).length} unread messages</p>
        <button
          onClick={() => fetchMessages()}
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
      <div className="space-y-3">
        {messages.map((msg) => (
          <div key={msg.id} className={`glass rounded-xl p-5 ${!msg.read ? "border-primary/30" : ""}`}>
            <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-heading font-semibold text-foreground">{msg.subject}</h3>
                  {!msg.read && <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />}
                </div>
                <p className="text-sm text-muted-foreground mb-2">
                  From: <span className="text-foreground">{msg.name}</span> ({msg.email})
                </p>
                <p className="text-sm text-muted-foreground break-words whitespace-pre-wrap">{msg.message}</p>
                <p className="text-xs text-muted-foreground/60 mt-2">{msg.created_at ? new Date(msg.created_at).toLocaleString() : ""}</p>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0 mt-3 sm:mt-0">
                <button onClick={() => toggleRead(msg.id, msg.read)} className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all">
                  {msg.read ? <Mail size={16} /> : <MailOpen size={16} />}
                </button>
                <button onClick={() => handleDelete(msg.id)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all">
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
        {messages.length === 0 && !loading && <p className="text-center text-muted-foreground py-12">No messages yet.</p>}
      </div>
      )}
    </AdminLayout>
  );
};

export default Inbox;
