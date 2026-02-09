import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Shield, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";

const ModeSwitch = () => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isAdminRoute = location.pathname.startsWith("/admin");

  // Fetch unread message count for logged-in users
  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      return;
    }
    const fetchUnread = async () => {
      const { count } = await supabase
        .from("contact_messages")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("read", false);
      setUnreadCount(count ?? 0);
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, [user]);

  // Close tooltip on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        tooltipRef.current &&
        !tooltipRef.current.contains(e.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target as Node)
      ) {
        setShowTooltip(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleAdminClick = () => {
    setShowTooltip(false);
    if (user) {
      navigate("/admin");
    } else {
      navigate("/auth");
    }
  };

  const handleToggleTooltip = () => {
    setShowTooltip((v) => !v);
  };

  return (
    <div className="fixed top-20 right-4 z-50 flex flex-col items-end gap-3">
      {/* 3D Premium Button */}
      <motion.button
        ref={buttonRef}
        onClick={handleToggleTooltip}
        className="group relative"
        whileHover={{ scale: 1.08, y: -2 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: "spring", stiffness: 400, damping: 17 }}
      >
        {/* Outer glow ring */}
        <span className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-primary via-accent to-primary opacity-60 blur-md group-hover:opacity-90 transition-opacity duration-300" />

        {/* Button body with 3D depth */}
        <span
          className="relative flex items-center gap-2.5 px-5 py-3 rounded-2xl font-heading font-semibold text-sm tracking-wide
            bg-gradient-to-br from-primary to-accent text-primary-foreground
            shadow-[0_6px_20px_-4px_hsl(var(--primary)/0.55),0_2px_4px_-2px_hsl(var(--primary)/0.3),inset_0_1px_0_hsl(0_0%_100%/0.2)]
            group-hover:shadow-[0_8px_30px_-4px_hsl(var(--primary)/0.7),0_4px_8px_-2px_hsl(var(--primary)/0.4),inset_0_1px_0_hsl(0_0%_100%/0.25)]
            transition-shadow duration-300"
        >
          <Shield size={18} className="drop-shadow-sm" />
          <span className="drop-shadow-sm">
            Admin Mode{unreadCount > 0 ? ` (${unreadCount})` : ""}
          </span>
        </span>

        {/* Unread notification badge */}
        {unreadCount > 0 && (
          <motion.span
            className="absolute -top-1 -right-1 min-w-5 h-5 flex items-center justify-center rounded-full bg-destructive text-destructive-foreground text-xs font-bold px-1"
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            {unreadCount}
          </motion.span>
        )}
      </motion.button>

      {/* Tooltip / Info Card - ONLY shown on click */}
      <AnimatePresence>
        {showTooltip && (
          <motion.div
            ref={tooltipRef}
            initial={{ opacity: 0, y: -12, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.92 }}
            transition={{ type: "spring", stiffness: 350, damping: 22 }}
            className="w-72 rounded-2xl overflow-hidden
              bg-card/90 backdrop-blur-2xl border border-border/60
              shadow-[0_12px_40px_-8px_hsl(var(--primary)/0.25),0_4px_12px_-4px_hsl(0_0%_0%/0.3)]"
          >
            {/* Header strip */}
            <div className="h-1 w-full bg-gradient-to-r from-primary via-accent to-primary" />

            <div className="p-5 relative">
              {/* Close button */}
              <button
                onClick={() => setShowTooltip(false)}
                className="absolute top-3 right-3 p-1 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors"
              >
                <X size={14} />
              </button>

              <p className="text-xs font-medium text-primary mb-2 tracking-wider uppercase">
                Live Demo Portfolio
              </p>
              <p className="text-sm text-foreground/90 leading-relaxed mb-4">
                This is a live demo portfolio.
                <br />
                <span className="text-muted-foreground">
                  Want your own portfolio like this?
                </span>
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed mb-5">
                Switch to <span className="text-primary font-semibold">Admin Mode</span> to create, build, and customize your own portfolio.
              </p>

              {/* CTA Button */}
              <motion.button
                onClick={handleAdminClick}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-heading font-semibold text-sm
                  bg-gradient-to-r from-primary to-accent text-primary-foreground
                  shadow-[0_4px_14px_-3px_hsl(var(--primary)/0.5)]
                  hover:shadow-[0_6px_20px_-3px_hsl(var(--primary)/0.65)]
                  transition-shadow duration-200"
              >
                <Shield size={16} />
                {user ? "Go to Dashboard" : "Create Your Portfolio"}
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ModeSwitch;
