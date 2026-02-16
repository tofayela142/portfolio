import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getAllPortfolioUsers } from "@/lib/firestore";
import Layout from "@/components/layout/Layout";

interface PortfolioUser {
  username: string;
  full_name: string;
  created_at: string;
}

const AllUsers = () => {
  const [users, setUsers] = useState<PortfolioUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const fetchedUsers = await getAllPortfolioUsers();
        setUsers(fetchedUsers);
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
      return date.toLocaleString();
    } catch {
      return dateString;
    }
  };

  return (
    <Layout>
      <section className="section-padding min-h-[80vh]">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-heading font-bold mb-4">All Portfolio Users</h1>

          {loading ? (
            <p className="text-muted-foreground">Loading users...</p>
          ) : users.length === 0 ? (
            <p className="text-muted-foreground">No portfolio users yet.</p>
          ) : (
            <ul className="space-y-3">
              {users.map((u) => (
                <li
                  key={u.username}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div>
                    <div className="font-medium text-foreground">{u.full_name}</div>
                    <div className="text-xs text-muted-foreground">@{u.username}</div>
                  </div>

                  <div className="text-right">
                    <Link
                      to={`/u/${u.username}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary"
                    >
                      View
                    </Link>
                    <div className="text-xs text-muted-foreground">{formatDate(u.created_at)}</div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </Layout>
  );
};

export default AllUsers;
