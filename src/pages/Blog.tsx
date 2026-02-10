import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import SectionHeading from "@/components/shared/SectionHeading";
import { Search, Calendar, Clock } from "lucide-react";
import { getProfileByUsername, getPosts } from "@/lib/firestore";
import { motion } from "framer-motion";

const DEMO_USERNAME = "Devloper";

const Blog = () => {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const profile = await getProfileByUsername(DEMO_USERNAME);
        if (!profile) {
          setPosts([]);
          return;
        }
        const data = await getPosts(profile.id, true);
        setPosts(data);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const allTags = Array.from(new Set(posts.flatMap((p) => p.tags || [])));

  const filteredPosts = posts.filter((post) => {
    const title = (post.title || "").toString();
    const excerpt = (post.excerpt || "").toString();
    const matchesSearch =
      !searchQuery ||
      title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      excerpt.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTag = !activeTag || (post.tags || []).includes(activeTag);
    return matchesSearch && matchesTag;
  });

  return (
    <Layout>
      <section className="section-padding">
        <div className="container-narrow">
          <SectionHeading
            label="Blog"
            title="Articles & Insights"
            description="Sharing my knowledge and experiences in Android development, IoT, and research."
          />

          {/* Search */}
          <div className="max-w-md mx-auto mb-8">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="text"
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg glass text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          {/* Tags */}
          {allTags.length > 0 && (
            <div className="flex flex-wrap justify-center gap-2 mb-10">
              <button
                onClick={() => setActiveTag(null)}
                className={`px-3 py-1.5 text-sm rounded-lg transition-all ${
                  !activeTag
                    ? "bg-primary text-primary-foreground"
                    : "glass text-muted-foreground hover:text-foreground"
                }`}
              >
                All
              </button>
              {allTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => setActiveTag(tag)}
                  className={`px-3 py-1.5 text-sm rounded-lg transition-all ${
                    activeTag === tag
                      ? "bg-primary text-primary-foreground"
                      : "glass text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}

          {/* Posts Grid */}
          {loading ? (
            <p className="text-center text-muted-foreground py-12">Loading posts...</p>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredPosts.map((post, index) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                  >
                    <Link
                      to={`/blog/${post.slug}`}
                      className="group block h-full rounded-xl glass overflow-hidden hover:border-primary/30 transition-all duration-300 hover:glow-border"
                    >
                      {post.image_url && (
                        <div className="w-full h-40 overflow-hidden">
                          <img
                            src={post.image_url}
                            alt={post.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="p-6">
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {(post.tags || []).map((tag: string) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 text-xs rounded-md bg-primary/10 text-primary border border-primary/20"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>

                        <h3 className="text-lg font-heading font-semibold text-foreground group-hover:text-primary transition-colors mb-2">
                          {post.title}
                        </h3>

                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                          {post.excerpt}
                        </p>

                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <div className="flex items-center gap-3">
                            <span className="flex items-center gap-1">
                              <Calendar size={12} />
                              {post.created_at
                                ? new Date(post.created_at).toLocaleDateString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                  })
                                : ""}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock size={12} />
                              {post.reading_time || "5 min read"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>

              {filteredPosts.length === 0 && (
                <p className="text-center text-muted-foreground py-12">
                  No articles found.
                </p>
              )}
            </>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default Blog;
