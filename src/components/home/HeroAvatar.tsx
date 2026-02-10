import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { User, Camera } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { getFirstProfile, setProfile, isDemoUsername } from "@/lib/firestore";
import { uploadAvatar } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";

const HeroAvatar = () => {
  const { user, profile } = useAuth();
  const location = useLocation();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const { toast } = useToast();

  // Demo home page (route "/"): always fixed /Pro.png, no upload - view only
  const isDemoHomePage = location.pathname === "/";

  useEffect(() => {
    if (isDemoHomePage) {
      setAvatarUrl("/Pro.png");
      return;
    }
    if (user && profile?.avatar_url) {
      const isDemoProfile = isDemoUsername(profile?.username);
      if (isDemoProfile) {
        setAvatarUrl("/Pro.png");
      } else {
        setAvatarUrl(profile.avatar_url);
      }
    }
  }, [isDemoHomePage, user, profile?.avatar_url, profile?.username]);

  useEffect(() => {
    if (isDemoHomePage) return;
    if (!user) getFirstProfile().then((p) => setAvatarUrl(p?.avatar_url ?? null));
  }, [isDemoHomePage, user]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid file", description: "Please upload an image file.", variant: "destructive" });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast({ title: "File too large", description: "Maximum file size is 2MB.", variant: "destructive" });
      return;
    }

    setUploading(true);
    try {
      const publicUrl = await uploadAvatar(user.uid, file);
      await setProfile(user.uid, { avatar_url: publicUrl });
      setAvatarUrl(publicUrl);
      toast({ title: "Photo updated!", description: "Your profile photo has been uploaded." });
    } catch (err: any) {
      toast({ title: "Upload failed", description: err?.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const isAdmin = !!user;
  const isDemoProfile = isDemoUsername(profile?.username);
  // On demo home page "/" or when showing demo profile: view-only, no Change Photo
  const showChangePhoto = isAdmin && !isDemoProfile && !isDemoHomePage;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="flex justify-center md:justify-start"
    >
      <div className="relative group">
        <div className="absolute -inset-3 rounded-full bg-gradient-to-tr from-primary via-accent to-primary opacity-30 blur-xl animate-pulse" />
        <div
          className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-primary via-accent to-primary"
          style={{ animation: "spin 8s linear infinite" }}
        />
        <div className="relative w-48 h-48 md:w-56 md:h-56 rounded-full bg-card border-2 border-primary/30 overflow-hidden flex items-center justify-center">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt="Profile"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center gap-2 text-muted-foreground">
              <User size={64} className="text-primary/40" />
            </div>
          )}
        </div>

        {showChangePhoto && (
          <>
            <input
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="hidden"
              id="hero-avatar-upload"
            />
            <label
              htmlFor="hero-avatar-upload"
              className={`absolute inset-0 rounded-full bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer z-10 ${uploading ? "pointer-events-none" : ""}`}
            >
              <div className="flex flex-col items-center gap-1 text-foreground">
                <Camera size={28} className="text-primary" />
                <span className="text-xs font-medium">
                  {uploading ? "Uploading..." : "Change Photo"}
                </span>
              </div>
            </label>
          </>
        )}
      </div>
    </motion.div>
  );
};

export default HeroAvatar;
