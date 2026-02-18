import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, User, LogIn, UserPlus, AtSign } from "lucide-react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  onAuthStateChanged,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { setProfile, isUsernameAvailable, incrementPortfolioCreationCount, getProfileByUserId } from "@/lib/firestore";
import { useToast } from "@/hooks/use-toast";
import Layout from "@/components/layout/Layout";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().trim().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const usernameSchema = z
  .string()
  .trim()
  .min(2, "Username must be at least 2 characters")
  .max(30, "Username must be 30 characters or less")
  .regex(/^[a-zA-Z0-9_-]+$/, "Only letters, numbers, hyphens and underscores allowed");

const signupSchema = loginSchema.extend({
  name: z.string().trim().min(1, "Name is required").max(100, "Name too long"),
  username: usernameSchema,
});

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) return;
      (async () => {
        try {
          const profile = await getProfileByUserId(user.uid);
          if (profile && profile.username) {
            window.location.href = "/admin";
          }
        } catch (e) {
          console.error("Auth redirect check failed:", e);
        }
      })();
    });
    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    try {
      if (isLogin) {
        const validated = loginSchema.parse({ email, password });
        await signInWithEmailAndPassword(auth, validated.email, validated.password);
        // After sign-in, navigate to admin so ProtectedRoute can show verification state if needed
        window.location.href = "/admin";
      } else {
        const validated = signupSchema.parse({ email, password, name, username });
        const available = await isUsernameAvailable(validated.username);
        if (!available) {
          setErrors({ username: "This username is already taken." });
          return;
        }
        const { user: newUser } = await createUserWithEmailAndPassword(
          auth,
          validated.email,
          validated.password
        );
        await sendEmailVerification(newUser);
        await setProfile(newUser.uid, {
          user_id: newUser.uid,
          full_name: validated.name,
          username: validated.username,
          username_lower: validated.username.toLowerCase(),
          headline: null,
          bio: null,
          avatar_url: null,
          location: null,
          github_url: null,
          linkedin_url: null,
          email_public: null,
          portfolioCreated: true,
          created_at: new Date().toISOString(),
        });
        // Count new portfolio creation on signup
        console.log(`[Auth] New signup: ${validated.username} (${newUser.uid}). Incrementing portfolio count...`);
        await incrementPortfolioCreationCount();
        console.log(`[Auth] Portfolio count incremented for user: ${validated.username}`);
        toast({
          title: "Account created!",
          description: "Please check your email to verify your account before logging in.",
        });
        // Redirect to admin so the verification page is shown (ProtectedRoute will detect verification)
        window.location.href = "/admin";
      }
    } catch (err: any) {
      if (err instanceof z.ZodError) {
        const fieldErrors: Record<string, string> = {};
        err.errors.forEach((e) => {
          if (e.path[0]) fieldErrors[String(e.path[0])] = e.message;
        });
        setErrors(fieldErrors);
      } else {
        const msg = err?.message || "Something went wrong";
        if (msg.includes("auth/invalid-credential") || msg.includes("Invalid login"))
          toast({ title: "Login failed", description: "Invalid email or password.", variant: "destructive" });
        else if (msg.includes("auth/email-already-in-use"))
          toast({ title: "Sign up failed", description: "This email is already registered. Try logging in.", variant: "destructive" });
        else if (msg.includes("auth/weak-password"))
          toast({ title: "Sign up failed", description: "Password is too weak. Use at least 6 characters.", variant: "destructive" });
        else
          toast({ title: isLogin ? "Login failed" : "Sign up failed", description: msg, variant: "destructive" });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <section className="section-padding min-h-[80vh] flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="glass rounded-2xl p-8">
            <div className="text-center mb-8">
              <h1 className="text-2xl font-heading font-bold text-foreground">
                {isLogin ? "Admin Login" : "Create Account"}
              </h1>
              <p className="text-sm text-muted-foreground mt-2">
                {isLogin
                  ? "Sign in to manage your portfolio"
                  : "Sign up to start building your portfolio"}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">
                      Full Name
                    </label>
                    <div className="relative">
                      <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                        placeholder="Sheikh Torikul Islam"
                      />
                    </div>
                    {errors.name && <p className="text-xs text-destructive mt-1">{errors.name}</p>}
                  </div>
                  <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 mb-4">
                    <p className="text-sm text-foreground font-medium">Username cannot be changed after signup. Choose carefully.</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-1.5">
                      Username <span className="text-muted-foreground">(for /u/username)</span>
                    </label>
                    <div className="relative">
                      <AtSign size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="text"
                        value={username}
                        onChange={(e) => {
                          setUsername(e.target.value.replace(/\s/g, ""));
                          if (errors.username) setErrors((prev) => ({ ...prev, username: "" }));
                        }}
                        className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                        placeholder="Torikul"
                        autoComplete="username"
                      />
                    </div>
                    {errors.username && <p className="text-xs text-destructive mt-1">{errors.username}</p>}
                    <p className="text-xs text-muted-foreground mt-1">Letters, numbers, hyphens and underscores only. Must be unique. <strong>Cannot be changed after signup.</strong></p>
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="you@example.com"
                  />
                </div>
                {errors.email && <p className="text-xs text-destructive mt-1">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="••••••••"
                  />
                </div>
                {errors.password && <p className="text-xs text-destructive mt-1">{errors.password}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
              >
                {loading ? (
                  "Please wait..."
                ) : isLogin ? (
                  <>
                    <LogIn size={18} />
                    Sign In
                  </>
                ) : (
                  <>
                    <UserPlus size={18} />
                    Create Account
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <button
                onClick={() => {
                  setIsLogin(!isLogin);
                  setErrors({});
                }}
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                {isLogin
                  ? "Don't have an account? Sign up"
                  : "Already have an account? Sign in"}
              </button>
            </div>
          </div>
        </motion.div>
      </section>
    </Layout>
  );
};

export default Auth;
