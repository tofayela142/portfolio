import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { useAuth } from "@/contexts/AuthContext";
import { getMessages, toggleMessageRead, deleteMessage } from "@/lib/firestore";
import { Trash2, Mail, MailOpen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const Inbox = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [messages, setMessages] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    getMessages(user.uid)
      .then(setMessages)
      .catch((err: any) => {
        console.error("Failed to load inbox messages", err);
        toast({
          title: "Failed to load messages",
          description: err?.message || "Please check your connection or Firestore rules.",
          variant: "destructive",
        });
      });
  }, [user, toast]);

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
      <p className="text-sm text-muted-foreground mb-6">{messages.filter((m) => !m.read).length} unread messages</p>

      <div className="space-y-3">
        {messages.map((msg) => (
          <div key={msg.id} className={`glass rounded-xl p-5 ${!msg.read ? "border-primary/30" : ""}`}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-heading font-semibold text-foreground">{msg.subject}</h3>
                  {!msg.read && <span className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />}
                </div>
                <p className="text-sm text-muted-foreground mb-2">
                  From: <span className="text-foreground">{msg.name}</span> ({msg.email})
                </p>
                <p className="text-sm text-muted-foreground">{msg.message}</p>
                <p className="text-xs text-muted-foreground/60 mt-2">{msg.created_at ? new Date(msg.created_at).toLocaleString() : ""}</p>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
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
        {messages.length === 0 && <p className="text-center text-muted-foreground py-12">No messages yet.</p>}
      </div>
    </AdminLayout>
  );
};

export default Inbox;
