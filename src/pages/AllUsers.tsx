import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { getAllPortfolioUsers } from "@/lib/firestore";
import { Button } from "@/components/ui/button";
import Layout from "@/components/layout/Layout";

interface PortfolioUser {
  username: string;
  full_name: string;
  created_at: string;
}

const AllUsers = () => {
  const [users, setUsers] = useState<PortfolioUser[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const fetchedUsers = await getAllPortfolioUsers();
        console.log('[AllUsers] fetchedUsers count:', fetchedUsers.length);     
        console.log('[AllUsers] fetchedUsers sample:', fetchedUsers.slice(0, 8))
;                                                                                       setUsers(fetchedUsers);
      } catch (err) {
        console.error("[AllUsers] Error fetching users:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateString;
    }
  };

  return (
    <Layout>
      <section className="section-padding min-h-[80vh] space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-6"
        >
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm text-muted-foreground hov
er:text-foreground transition-colors"                                                     >
            <ArrowLeft size={16} />
            Back
          </button>

          <div className="space-y-2">
            <h1 className="text-4xl md:text-5xl font-heading font-bold text-fore
ground">                                                                                      All Portfolio Users
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl">
              Discover all the talented developers who created their portfolios 
on our platform                                                                             </p>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.1 }}
              className="glass rounded-xl px-6 py-4 border border-border/50"    
            >
              <p className="text-xs text-muted-foreground uppercase tracking-wid
er mb-2">                                                                                       Total Portfolios Created
              </p>
              <p className="text-3xl md:text-4xl font-heading font-bold text-pri
mary">                                                                                          {users.length}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.2 }}
              className="glass rounded-xl px-6 py-4 border border-border/50"    
            >
              <p className="text-xs text-muted-foreground uppercase tracking-wid
er mb-2">                                                                                       Platform Growth
              </p>
              <p className="text-3xl md:text-4xl font-heading font-bold text-pri
mary">                                                                                          {users.length > 0 ? "+100%" : "0%"}
              </p>
            </motion.div>
          </div>
        </motion.div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 b
order-b-2 border-primary"></div>                                                              <p className="mt-4 text-muted-foreground">Loading users...</p>    
            </div>
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-lg text-muted-foreground">
              No portfolio users yet. Be the first to create one!
            </p>
            <Button onClick={() => navigate("/auth")} className="mt-4">
              Create Your Portfolio
            </Button>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="hidden md:block"
            >
              <div className="glass rounded-xl border border-border/50 overflow-
hidden">                                                                                        <table className="w-full">
                  <thead className="bg-muted/20 border-b border-border/50">     
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold t
ext-foreground">                                                                                        Name
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold t
ext-foreground">                                                                                        Portfolio Link
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold t
ext-foreground">                                                                                        Created Date
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user, index) => (
                      <motion.tr
                        key={user.username}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}     
                        className="border-b border-border/30 hover:bg-muted/10 t
ransition-colors"                                                                                     >
                        <td className="px-6 py-4">
                          <p className="text-sm font-medium text-foreground">   
                            {user.full_name}
                          </p>
                          <p className="text-xs text-muted-foreground">@{user.us
ername}</p>                                                                                             </td>
                        <td className="px-6 py-4">
                          <a
                            href={`/u/${user.username}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 text-sm te
xt-primary hover:text-primary/80 transition-colors"                                                       >
                            /u/{user.username}
                            <ExternalLink size={14} />
                          </a>
                        </td>
                        <td className="px-6 py-4">
                          <p className="text-sm text-muted-foreground">
                            {formatDate(user.created_at)}
                          </p>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>

            {/* Mobile Card View */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="md:hidden space-y-4"
            >
              {users.map((user, index) => (
                <motion.div
                  key={user.username}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="glass rounded-xl p-5 border border-border/50 space-
y-3"                                                                                            >
                  <div>
                    <p className="font-medium text-foreground">{user.full_name}<
/p>                                                                                                 <p className="text-xs text-muted-foreground">@{user.username
}</p>                                                                                             </div>
                  <a
                    href={`/u/${user.username}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-prima
ry hover:text-primary/80 transition-colors"                                                       >
                    View Portfolio
                    <ExternalLink size={14} />
                  </a>
                  <p className="text-xs text-muted-foreground">
                    Created: {formatDate(user.created_at)}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </>
        )}
      </section>
    </Layout>
  );
};

export default AllUsers;
