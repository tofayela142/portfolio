import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Calendar, Clock, ArrowRight, Share2 } from "lucide-react";
import type { BlogPost } from "@/data/blogPosts";

interface BlogCardProps {
  post: BlogPost;
  index: number;
}

const BlogCard = ({ post, index }: BlogCardProps) => {
  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const shareUrl = `${window.location.origin}/u/Developer/blog/${post.slug}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      alert("Blog link copied to clipboard!");
    }).catch(() => {
      // Fallback: try the Share API if available
      if (navigator.share) {
        navigator.share({
          title: post.title,
          text: post.excerpt,
          url: shareUrl,
        }).catch(err => console.error("Share failed:", err));
      }
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <div
        className="group block h-full rounded-xl glass p-6 hover:border-primary/30 transition-all duration-300 hover:glow-border relative"
      >
        <Link
          to={`/blog/${post.slug}`}
          className="block h-full"
        >
          <div className="flex flex-wrap gap-1.5 mb-3">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-0.5 text-xs rounded-full bg-primary/10 text-primary border border-primary/50"
              >
                {tag}
              </span>
            ))}
          </div>

          <h3 className="text-lg font-heading font-semibold text-white group-hover:text-primary transition-colors mb-2">
            {post.title}
          </h3>

          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {post.excerpt}
          </p>

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <Calendar size={12} />
                {new Date(post.date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
              <span className="flex items-center gap-1">
                <Clock size={12} />
                {post.readingTime}
              </span>
            </div>
            <span className="flex items-center gap-1 text-primary opacity-0 group-hover:opacity-100 transition-opacity">
              Read <ArrowRight size={12} />
            </span>
          </div>
        </Link>

        <button
          onClick={handleShare}
          className="absolute top-4 right-4 p-2 rounded-lg bg-primary/10 text-primary border border-primary/30 hover:bg-primary/20 transition-all opacity-0 group-hover:opacity-100"
          title="Share blog post"
        >
          <Share2 size={16} />
        </button>
      </div>
    </motion.div>
  );
};

export default BlogCard;
