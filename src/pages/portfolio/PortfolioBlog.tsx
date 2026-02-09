import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import PortfolioLayout, { usePortfolioProfile } from "@/components/portfolio/PortfolioLayout";

const PortfolioBlogContent = () => {
  const profile = usePortfolioProfile();
  const [posts, setPosts] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);

  useEffect(() => {
    supabase.from("posts").select("*").eq("user_id", profile.user_id).eq("published", true)
      .order("created_at", { ascending: false })
      .then(({ data }) => setPosts(data || []));
  }, [profile.user_id]);

  const allTags = Array.from(new Set(posts.flatMap((p) => p.tags || [])));
  const filtered = posts.filter((post) => {
    const matchesSearch = !searchQuery || post.title.toLowerCase().includes(searchQuery.toLowerCase()) || (post.excerpt || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTag = !activeTag || (post.tags || []).includes(activeTag);
    return matchesSearch && matchesTag;
  });

  return (
    <section className="section-padding">
      <div className="container-narrow">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <h1 className="text-3xl font-heading font-bold text-foreground">Blog</h1>
        </motion.div>

        <div className="max-w-md mx-auto mb-8">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input type="text" placeholder="Search articles..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg glass text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
          </div>
        </div>

        {allTags.length > 0 && (
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            <button onClick={() => setActiveTag(null)} className={`px-3 py-1.5 text-sm rounded-lg transition-all ${!activeTag ? "bg-primary text-primary-foreground" : "glass text-muted-foreground hover:text-foreground"}`}>All</button>
            {allTags.map((tag) => (
              <button key={tag} onClick={() => setActiveTag(tag)} className={`px-3 py-1.5 text-sm rounded-lg transition-all ${activeTag === tag ? "bg-primary text-primary-foreground" : "glass text-muted-foreground hover:text-foreground"}`}>{tag}</button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((post, i) => (
            <motion.div key={post.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Link to={`/u/${profile.username}/blog/${post.slug}`} className="glass rounded-xl p-6 hover:border-primary/30 transition-all block h-full">
                <div className="flex flex-wrap gap-1 mb-3">
                  {(post.tags || []).map((tag: string) => (
                    <span key={tag} className="px-2 py-0.5 text-xs rounded bg-primary/10 text-primary">{tag}</span>
                  ))}
                </div>
                <h3 className="font-heading font-semibold text-foreground mb-2">{post.title}</h3>
                <p className="text-sm text-muted-foreground line-clamp-2">{post.excerpt}</p>
                <div className="flex items-center gap-3 mt-4 text-xs text-muted-foreground/60">
                  <span>{new Date(post.created_at).toLocaleDateString()}</span>
                  <span>{post.reading_time}</span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
        {filtered.length === 0 && <p className="text-center text-muted-foreground py-12">No articles found.</p>}
      </div>
    </section>
  );
};

const PortfolioBlog = () => (
  <PortfolioLayout>
    <PortfolioBlogContent />
  </PortfolioLayout>
);

export default PortfolioBlog;
