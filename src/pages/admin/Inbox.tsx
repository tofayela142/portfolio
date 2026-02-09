import { useEffect, useState } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Trash2, Mail, MailOpen } from "lucide-react";

const Inbox = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    supabase.from("contact_messages").select("*").eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => setMessages(data || []));
  }, [user]);

  const toggleRead = async (id: string, read: boolean) => {
    await supabase.from("contact_messages").update({ read: !read }).eq("id", id);
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, read: !read } : m)));
  };

  const deleteMessage = async (id: string) => {
    await supabase.from("contact_messages").delete().eq("id", id);
    setMessages((prev) => prev.filter((m) => m.id !== id));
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
                <p className="text-xs text-muted-foreground/60 mt-2">{new Date(msg.created_at).toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <button onClick={() => toggleRead(msg.id, msg.read)} className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all">
                  {msg.read ? <Mail size={16} /> : <MailOpen size={16} />}
                </button>
                <button onClick={() => deleteMessage(msg.id)} className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all">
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
