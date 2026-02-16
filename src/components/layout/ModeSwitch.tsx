import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Shield, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { getUnreadMessagesCount } from "@/lib/firestore";

const ModeSwitch = () => {
  const [showTooltip, setShowTooltip] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Hide Admin Mode switch when inside admin dashboard routes
  if (location.pathname.startsWith("/admin")) return null;

  useEffect(() => {
    if (!user) {
      setUnreadCount(0);
      return;
    }
    const fetchUnread = () => getUnreadMessagesCount(user.uid).then(setUnreadCount);
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, [user]);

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
      // Force full-page navigation to avoid SPA hooks-order issues when entering admin
      window.location.href = "/admin";
    } else {
      navigate("/auth");
    }
  };

  return (
    <div className="fixed top-20 right-4 z-50 flex flex-col items-end gap-3">
      <motion.button
        ref={buttonRef}
        onClick={() => setShowTooltip((v) => !v)}
        className="group relative"
        whileHover={{ scale: 1.08, y: -2 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: "spring", stiffness: 400, damping: 17 }}
      >
        <span className="absolute -inset-1 rounded-2xl bg-primary/20 group-hover:opacity-90 transition-opacity duration-200" />
        <span
          className={"relative flex items-center gap-2.5 px-4 py-2 rounded-xl font-heading font-semibold text-sm tracking-wide bg-primary/90 text-primary-foreground transition-shadow duration-200"}
        >
          <Shield size={18} className="drop-shadow-sm" />
          <span className="drop-shadow-sm">
            Admin Mode{unreadCount > 0 ? ` (${unreadCount})` : ""}
          </span>
        </span>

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

      <AnimatePresence>
        {showTooltip && (
          <motion.div
            ref={tooltipRef}
            initial={{ opacity: 0, y: -12, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.92 }}
            transition={{ type: "spring", stiffness: 350, damping: 22 }}
            className="w-72 rounded-2xl overflow-hidden bg-card/95 border border-border/60 shadow-md"
          >
            <div className="h-1 w-full bg-gradient-to-r from-primary via-accent to-primary" />
            <div className="p-5 relative">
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
