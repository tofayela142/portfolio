import { useState, useRef, useEffect } from "react";
import AdminLayout from "@/components/admin/AdminLayout";
import { useAuth } from "@/contexts/AuthContext";
import { setProfile, isUsernameAvailable, isDeveloperAdmin, DEMO_USERNAME } from "@/lib/firestore";
import { uploadAvatar } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { Camera, Save, User } from "lucide-react";

const ProfileEditor = () => {
  const { user, profile, refreshProfile } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    username: profile?.username || "",
    full_name: profile?.full_name || "",
    headline: profile?.headline || "",
    bio: profile?.bio || "",
    location: profile?.location || "",
    github_url: profile?.github_url || "",
    linkedin_url: profile?.linkedin_url || "",
    facebook_url: (profile as { facebook_url?: string })?.facebook_url || "",
    email_public: profile?.email_public || "",
  });

  useEffect(() => {
    if (profile) {
      const p = profile as { facebook_url?: string };
      setForm({
        username: profile.username || "",
        full_name: profile.full_name || "",
        headline: profile.headline || "",
        bio: profile.bio || "",
        location: profile.location || "",
        github_url: profile.github_url || "",
        linkedin_url: profile.linkedin_url || "",
        facebook_url: p.facebook_url || "",
        email_public: profile.email_public || "",
      });
    }
  }, [profile]);

  const handleSave = async () => {
    if (!user) return;
    
    // Check if trying to edit demo profile - only developer admin can edit
    const isDemoProfile = (profile?.username || "").toLowerCase() === DEMO_USERNAME.toLowerCase() ||
                          form.username.toLowerCase() === DEMO_USERNAME.toLowerCase();
    if (isDemoProfile && !isDeveloperAdmin(user.email)) {
      toast({
        title: "Access denied",
        description: "Only the developer admin can edit the demo profile.",
        variant: "destructive",
      });
      return;
    }
    
    const trimmedUsername = form.username.trim();
    if (trimmedUsername && trimmedUsername.length >= 2) {
      const available = await isUsernameAvailable(trimmedUsername, user.uid);
      if (!available) {
        toast({
          title: "Save failed",
          description: "Username is already taken by another user.",
          variant: "destructive",
        });
        return;
      }
    }
    setSaving(true);
    try {
      await setProfile(user.uid, form, user.email);
      toast({ title: "Profile saved!" });
      await refreshProfile();
    } catch (err: any) {
      toast({
        title: "Save failed",
        description: err?.message?.includes("duplicate") ? "Username is already taken." : err?.message,
        variant: "destructive",
      });
    }
    setSaving(false);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    
    // Check if trying to edit demo profile - only developer admin can edit
    const isDemoProfile = (profile?.username || "").toLowerCase() === DEMO_USERNAME.toLowerCase();
    if (isDemoProfile && !isDeveloperAdmin(user.email)) {
      toast({
        title: "Access denied",
        description: "Only the developer admin can edit the demo profile.",
        variant: "destructive",
      });
      return;
    }
    
    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid file", description: "Please upload an image.", variant: "destructive" });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast({ title: "Too large", description: "Max 2MB.", variant: "destructive" });
      return;
    }

    setUploading(true);
    try {
      const publicUrl = await uploadAvatar(user.uid, file);
      await setProfile(user.uid, { avatar_url: publicUrl }, user.email);
      toast({ title: "Avatar updated!" });
      await refreshProfile();
    } catch (err: any) {
      console.error("Avatar upload failed", err);
      toast({
        title: "Upload failed",
        description: err?.message || "Something went wrong while uploading your avatar.",
        variant: "destructive",
      });
    }
    setUploading(false);
  };

  const inputClass = "w-full px-4 py-2.5 rounded-lg bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary";

  return (
    <AdminLayout title="Profile Editor">
      <div className="max-w-2xl space-y-8">
        <div className="flex items-center gap-6">
          <div className="relative group">
            <div className="w-24 h-24 rounded-full bg-card border-2 border-primary/30 overflow-hidden flex items-center justify-center">
              {(profile?.username || "").toLowerCase() === DEMO_USERNAME.toLowerCase() ? (
                <img src="/Pro.png" alt="Avatar" className="w-full h-full object-cover" />
              ) : profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <User size={36} className="text-muted-foreground" />
              )}
            </div>
            {(profile?.username || "").toLowerCase() !== DEMO_USERNAME.toLowerCase() && (
              <>
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="absolute inset-0 rounded-full bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                >
                  <Camera size={20} className="text-primary" />
                </button>
              </>
            )}
          </div>
          <div>
            <h3 className="font-heading font-semibold text-foreground">Profile Photo</h3>
            <p className="text-xs text-muted-foreground">
              {(profile?.username || "").toLowerCase() === DEMO_USERNAME.toLowerCase() ? "Demo profile (fixed)" : uploading ? "Uploading..." : "Click to change"}
            </p>
          </div>
        </div>

        <div className="glass rounded-xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Username</label>
              <input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className={inputClass} placeholder="your-username" />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Full Name</label>
              <input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className={inputClass} placeholder="Sheikh Torikul Islam" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Headline</label>
            <input value={form.headline} onChange={(e) => setForm({ ...form, headline: e.target.value })} className={inputClass} placeholder="Android Developer & IoT Specialist" />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Bio</label>
            <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={4} className={`${inputClass} resize-none`} placeholder="Tell the world about yourself..." />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Location</label>
            <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className={inputClass} placeholder="Noakhali, Bangladesh" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">GitHub URL</label>
              <input value={form.github_url} onChange={(e) => setForm({ ...form, github_url: e.target.value })} className={inputClass} placeholder="https://github.com/..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">LinkedIn URL</label>
              <input value={form.linkedin_url} onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })} className={inputClass} placeholder="https://linkedin.com/in/..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Facebook URL</label>
              <input value={form.facebook_url} onChange={(e) => setForm({ ...form, facebook_url: e.target.value })} className={inputClass} placeholder="https://facebook.com/..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Public Email</label>
              <input value={form.email_public} onChange={(e) => setForm({ ...form, email_public: e.target.value })} className={inputClass} placeholder="you@email.com" />
            </div>
          </div>

          <button onClick={handleSave} disabled={saving} className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
            <Save size={18} />
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </div>
    </AdminLayout>
  );
};

export default ProfileEditor;
