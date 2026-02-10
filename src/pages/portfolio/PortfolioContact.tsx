import { useState } from "react";
import { motion } from "framer-motion";
import { Send, Github, Linkedin, Mail, MapPin, Facebook } from "lucide-react";
import { addMessage, DEMO_USERNAME, DEMO_SOCIAL_LINKS, getDeveloperAdminUid } from "@/lib/firestore";
import { useToast } from "@/hooks/use-toast";
import PortfolioLayout, { usePortfolioProfile } from "@/components/portfolio/PortfolioLayout";
import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Invalid email").max(255),
  subject: z.string().trim().min(1, "Subject is required").max(200),
  message: z.string().trim().min(1, "Message is required").max(2000),
});

const PortfolioContactContent = () => {
  const profile = usePortfolioProfile();
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const validated = contactSchema.parse(form);
      // If this is the demo page, messages must go to developer admin
      const isDemo = (profile.username || "").toLowerCase() === DEMO_USERNAME.toLowerCase();
      let targetUserId = profile.id;
      
      if (isDemo) {
        // Get developer admin UID for demo messages
        const devUid = await getDeveloperAdminUid();
        if (devUid) {
          targetUserId = devUid;
        }
      }
      
      await addMessage({
        user_id: targetUserId,
        name: validated.name,
        email: validated.email,
        subject: validated.subject,
        message: validated.message,
      });
      toast({ title: "Message sent!", description: "Thank you for reaching out." });
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err: any) {
      if (err instanceof z.ZodError) {
        toast({ title: "Validation error", description: err.errors[0].message, variant: "destructive" });
      } else {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const isDemo = (profile.username || "").toLowerCase() === DEMO_USERNAME.toLowerCase();
  const fbUrl = (profile as { facebook_url?: string })?.facebook_url || (isDemo ? DEMO_SOCIAL_LINKS.facebook : null);
  const liUrl = profile.linkedin_url || (isDemo ? DEMO_SOCIAL_LINKS.linkedin : null);
  const ghUrl = profile.github_url || (isDemo ? DEMO_SOCIAL_LINKS.github : null);

  const contactLinks = [
    ghUrl && { icon: <Github size={20} />, label: "GitHub", href: ghUrl },
    liUrl && { icon: <Linkedin size={20} />, label: "LinkedIn", href: liUrl },
    fbUrl && { icon: <Facebook size={20} />, label: "Facebook", href: fbUrl },
    profile.email_public && { icon: <Mail size={20} />, label: "Email", href: `mailto:${profile.email_public}` },
    profile.location && { icon: <MapPin size={20} />, label: "Location", href: "#" },
  ].filter(Boolean) as { icon: React.ReactNode; label: string; href: string }[];

  return (
    <section className="section-padding">
      <div className="container-narrow">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <h1 className="text-3xl font-heading font-bold text-foreground">Get in Touch</h1>
          <p className="text-muted-foreground mt-2">Send {profile.full_name} a message</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3">
            <form onSubmit={handleSubmit} className="glass rounded-xl p-8 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Name</label>
                  <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" placeholder="Your name" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-1.5">Email</label>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" placeholder="your@email.com" required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Subject</label>
                <input type="text" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" placeholder="Subject" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">Message</label>
                <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={5}
                  className="w-full px-4 py-2.5 rounded-lg bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none" placeholder="Your message..." required />
              </div>
              <button type="submit" disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
                <Send size={18} /> {submitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          </div>

          {contactLinks.length > 0 && (
            <div className="lg:col-span-2 space-y-4">
              {contactLinks.map((link) => (
                <a key={link.label} href={link.href} target={link.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer"
                  className="flex items-center gap-4 p-4 glass rounded-xl hover:border-primary/30 transition-all group">
                  <div className="p-2.5 rounded-lg bg-primary/10 text-primary group-hover:bg-primary/20 transition-colors">{link.icon}</div>
                  <span className="text-sm font-medium text-foreground">{link.label === "Location" ? profile.location : link.label}</span>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

const PortfolioContact = () => (
  <PortfolioLayout>
    <PortfolioContactContent />
  </PortfolioLayout>
);

export default PortfolioContact;
