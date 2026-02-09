import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { User, Camera } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const HeroAvatar = () => {
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchAvatar();
    checkAdmin();
  }, []);

  const checkAdmin = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
      setIsAdmin(true);
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAdmin(!!session?.user);
    });

    return () => subscription.unsubscribe();
  };

  const fetchAvatar = async () => {
    // Fetch the first admin profile's avatar
    const { data } = await supabase
      .from("profiles")
      .select("avatar_url")
      .limit(1)
      .maybeSingle();

    if (data?.avatar_url) {
      setAvatarUrl(data.avatar_url);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid file", description: "Please upload an image file.", variant: "destructive" });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "File too large", description: "Maximum file size is 5MB.", variant: "destructive" });
      return;
    }

    setUploading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        toast({ title: "Not authenticated", description: "Please log in first.", variant: "destructive" });
        return;
      }

      const userId = session.user.id;
      const fileExt = file.name.split(".").pop();
      const filePath = `${userId}/avatar.${fileExt}`;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from("avatars")
        .getPublicUrl(filePath);

      const publicUrl = `${urlData.publicUrl}?t=${Date.now()}`;

      // Update profile
      const { error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_url: publicUrl })
        .eq("user_id", userId);

      if (updateError) throw updateError;

      setAvatarUrl(publicUrl);
      toast({ title: "Photo updated!", description: "Your profile photo has been uploaded." });
    } catch (err: any) {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="flex justify-center md:justify-start"
    >
      <div className="relative group">
        {/* Outer glow ring */}
        <div className="absolute -inset-3 rounded-full bg-gradient-to-tr from-primary via-accent to-primary opacity-30 blur-xl animate-pulse" />

        {/* Animated border ring */}
        <div
          className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-primary via-accent to-primary"
          style={{ animation: "spin 8s linear infinite" }}
        />

        {/* Inner circle */}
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

        {/* Upload overlay for admins */}
        {isAdmin && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="absolute inset-0 rounded-full bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer z-10"
            >
              <div className="flex flex-col items-center gap-1 text-foreground">
                <Camera size={28} className="text-primary" />
                <span className="text-xs font-medium">
                  {uploading ? "Uploading..." : "Change Photo"}
                </span>
              </div>
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
};

export default HeroAvatar;
