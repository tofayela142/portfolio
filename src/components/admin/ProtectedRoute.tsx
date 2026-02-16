import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { sendEmailVerification } from "firebase/auth";
import { deleteDoc, doc } from "firebase/firestore";
import { useAuth } from "@/contexts/AuthContext";
import { db } from "@/lib/firebase";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [sendingVerification, setSendingVerification] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  const handleResend = async () => {
    if (!user) return;
    setSendingVerification(true);
    try {
      await sendEmailVerification(user);
      alert("Verification email sent. Please check your inbox.");
    } catch (err: any) {
      console.error("Failed to resend verification email", err);
      alert(err?.message || "Failed to resend verification email.");
    } finally {
      setSendingVerification(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!user) return;
    const ok = window.confirm('Delete your account? This will remove your profile and cannot be undone. Continue?');
    if (!ok) return;
    setDeletingAccount(true);
    try {
      try {
        await deleteDoc(doc(db, "profiles", user.uid));
      } catch (e) {
        console.warn("Failed to delete profile doc (continuing):", e);
      }
      try {
        await user.delete();
      } catch (err: any) {
        console.error("Failed to delete auth user:", err);
        // If deletion requires recent login, sign out and direct user to re-login
        if (err.code === "auth/requires-recent-login") {
          alert("Please sign in again to delete your account.");
          await signOut();
          navigate("/auth");
          return;
        }
        alert(err?.message || "Failed to delete account.");
        return;
      }
      await signOut();
      navigate("/");
    } finally {
      setDeletingAccount(false);
    }
  };

  useEffect(() => {
    let interval: number | undefined;
    if (user && !user.emailVerified) {
      interval = window.setInterval(async () => {
        try {
          await user.reload();
          if (user.emailVerified) {
            window.location.reload();
          }
        } catch (err) {
          // ignore
        }
      }, 4000);
    }
    return () => {
      if (interval) window.clearInterval(interval);
    };
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  if (!user.emailVerified) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="max-w-md w-full glass rounded-2xl p-8 text-center">
          <h1 className="text-2xl font-heading font-bold text-foreground mb-3">Verify your email</h1>
          <p className="text-sm text-muted-foreground mb-4">
            We&apos;ve sent a verification link to <span className="font-medium text-foreground">{user.email}</span>.
            <br />
            You need to verify your email before accessing the admin dashboard.
          </p>
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 mb-6">
            <p className="text-xs text-amber-100">
              💡 <strong>Tip:</strong> If you don&apos;t see the email, please check your <strong>Spam</strong> or <strong>Promotions</strong> folder and mark it as "Not spam".
            </p>
          </div>
          <p className="text-xs text-muted-foreground mb-6">
            After you verify, this page will automatically detect it and continue.
          </p>
          <button
            onClick={handleResend}
            disabled={sendingVerification}
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {sendingVerification ? "Sending..." : "Resend verification email"}
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;
