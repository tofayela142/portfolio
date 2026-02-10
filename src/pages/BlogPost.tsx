import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Layout from "@/components/layout/Layout";
import { ArrowLeft, Calendar, Clock, Send, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  getProfileByUsername,
  getPostBySlug,
  getComments,
  addComment,
  incrementPostView,
} from "@/lib/firestore";

const DEMO_USERNAME = "Devloper";

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const { toast } = useToast();
  const [post, setPost] = useState<any | null>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentName, setCommentName] = useState("");
  const [commentText, setCommentText] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [lastSubmit, setLastSubmit] = useState(0);

  useEffect(() => {
    if (!slug) return;
    const load = async () => {
      try {
        const profile = await getProfileByUsername(DEMO_USERNAME);
        if (!profile) {
          setPost(null);
          return;
        }
        const data = await getPostBySlug(profile.id, slug);
        setPost(data);
        if (data) {
          const comm = await getComments(profile.id, data.id);
          setComments(comm);
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [slug]);

  // Increment view count with per-session throttling (demo blog)
  useEffect(() => {
    if (!post) return;
    if (typeof window === "undefined") return;
    const key = `viewed_demo_post_${post.id}`;
    if (sessionStorage.getItem(key)) return;
    getProfileByUsername(DEMO_USERNAME)
      .then((profile) => {
        if (!profile) return;
        return incrementPostView(profile.id, post.id);
      })
      .catch((err) => console.error("Failed to increment demo post view", err));
    sessionStorage.setItem(key, "1");
  }, [post]);

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) return;
    if (Date.now() - lastSubmit < 30000) {
      toast({
        title: "Too fast",
        description: "Please wait before submitting another comment.",
        variant: "destructive",
      });
      return;
    }
    if (!commentName.trim() || !commentText.trim() || !post) return;

    try {
      const profile = await getProfileByUsername(DEMO_USERNAME);
      if (!profile) return;
      await addComment(profile.id, post.id, {
        author_name: commentName.trim().slice(0, 100),
        comment_text: commentText.trim().slice(0, 1000),
      });
      toast({
        title: "Comment submitted!",
        description: "Your comment is awaiting moderation.",
      });
      setCommentName("");
      setCommentText("");
      setLastSubmit(Date.now());
    } catch (err: any) {
      toast({
        title: "Error",
        description: err?.message || "Failed to submit comment.",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="section-padding container-narrow text-center">
          <p className="text-muted-foreground">Loading post...</p>
        </div>
      </Layout>
    );
  }

  if (!post) {
    return (
      <Layout>
        <div className="section-padding container-narrow text-center">
          <h1 className="text-2xl font-heading font-bold text-foreground">
            Post not found
          </h1>
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 mt-4 text-primary hover:underline"
          >
            <ArrowLeft size={16} /> Back to Blog
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <article className="section-padding">
        <div className="container-narrow max-w-3xl">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-8"
          >
            <ArrowLeft size={16} /> Back to Blog
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex flex-wrap gap-1.5 mb-4">
              {(post.tags || []).map((tag: string) => (
                <span
                  key={tag}
                  className="px-2.5 py-1 text-xs rounded-md bg-primary/10 text-primary border border-primary/20"
                >
                  {tag}
                </span>
              ))}
            </div>

            {post.image_url && (
              <div className="mb-6">
                <img
                  src={post.image_url}
                  alt={post.title}
                  className="w-full rounded-xl border border-border/50 object-cover max-h-80"
                />
              </div>
            )}

            <h1 className="text-3xl md:text-4xl font-heading font-bold text-foreground mb-4">
              {post.title}
            </h1>

            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-10">
              <span className="flex items-center gap-1.5">
                <Calendar size={14} />
                {post.created_at
                  ? new Date(post.created_at).toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })
                  : ""}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock size={14} />
                {post.reading_time || "5 min read"}
              </span>
              <span className="flex items-center gap-1.5">
                <Eye size={14} />
                {(post.views as number | undefined) ?? 0} views
              </span>
            </div>

            {/* Content */}
            <div className="prose prose-invert prose-cyan max-w-none">
              {String(post.content || "")
                .split("\n\n")
                .map((paragraph: string, i: number) => {
                  if (paragraph.startsWith("## ")) {
                    return (
                      <h2
                        key={i}
                        className="text-xl font-heading font-semibold text-foreground mt-8 mb-4"
                      >
                        {paragraph.replace("## ", "")}
                      </h2>
                    );
                  }
                  return (
                    <p
                      key={i}
                      className="text-muted-foreground leading-relaxed mb-4"
                    >
                      {paragraph.trim()}
                    </p>
                  );
                })}
            </div>

            {/* Comments Section */}
            {comments.length > 0 && (
              <div className="mt-16 pt-10 border-t border-border/50">
                <h3 className="text-xl font-heading font-semibold text-foreground mb-6">
                  Comments ({comments.length})
                </h3>
                <div className="space-y-4 mb-8">
                  {comments.map((c) => (
                    <div key={c.id} className="glass rounded-lg p-4">
                      <p className="text-sm font-medium text-foreground">
                        {c.author_name}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {c.comment_text}
                      </p>
                      <p className="text-xs text-muted-foreground/60 mt-2">
                        {c.created_at
                          ? new Date(c.created_at).toLocaleDateString()
                          : ""}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-10 pt-8 border-t border-border/50">
              <h3 className="text-xl font-heading font-semibold text-foreground mb-6">
                Leave a Comment
              </h3>
              <form onSubmit={handleCommentSubmit} className="space-y-4">
                <input
                  type="text"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                />
                <input
                  type="text"
                  placeholder="Your name"
                  value={commentName}
                  onChange={(e) => setCommentName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg glass text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  required
                />
                <textarea
                  placeholder="Write your comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  rows={4}
                  className="w-full px-4 py-2.5 rounded-lg glass text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                  required
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
                >
                  <Send size={16} />
                  Submit Comment
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      </article>
    </Layout>
  );
};

export default BlogPost;
