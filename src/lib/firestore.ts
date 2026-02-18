import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  addDoc,
  deleteDoc,
  query,
  collectionGroup,
  where,
  orderBy,
  limit,
  writeBatch,
  increment,
  type DocumentData,
} from "firebase/firestore";
import { db } from "./firebase";
import { auth } from "./firebase";

const PROFILES = "profiles";
const MESSAGES = "messages";
const STATS = "stats";

// Profile: stored by userId. Query by username_lower for case-insensitive lookup.
export interface ProfileData {
  user_id: string;
  username: string | null;
  username_lower?: string | null; // for case-insensitive uniqueness
  full_name: string | null;
  headline: string | null;
  bio: string | null;
  avatar_url: string | null;
  location: string | null;
  github_url: string | null;
  linkedin_url: string | null;
  facebook_url?: string | null;
  email_public: string | null;
  created_at?: string;
  updated_at?: string;
  portfolio_published?: boolean;
  portfolioCreated?: boolean; // set true on first save from dashboard; used to increment portfoliosCreated
  lastVisitTimestamp?: number; // timestamp of last visit for 12h visit throttling across browsers
}

// Demo portfolio owner at "/" (home page). Try "Developer" first; fallback "Devloper" for existing data.
export const DEMO_USERNAME = "Developer";
export const DEMO_USERNAME_FALLBACK = "Devloper";
export const DEMO_EMAIL = "tofayela142@gmail.com";
export const DEMO_PASSWORD = "1411468703";
export const DEMO_SOCIAL_LINKS = {
  facebook: "https://www.facebook.com/skta2002",
  linkedin: "https://www.linkedin.com/in/sheikh-torikul-islam-86087523b/",
  github: "https://github.com/tofayela142",
};

/** Check if current user is the developer admin */
export function isDeveloperAdmin(userEmail: string | null | undefined): boolean {
  return userEmail === DEMO_EMAIL;
}

/** True if username is the demo owner (Developer or legacy Devloper) */
export function isDemoUsername(username: string | null | undefined): boolean {
  const u = (username || "").trim().toLowerCase();
  return u === DEMO_USERNAME.toLowerCase() || u === DEMO_USERNAME_FALLBACK.toLowerCase();
}

/** Get demo profile (home page owner). Tries DEMO_USERNAME then DEMO_USERNAME_FALLBACK so existing "Devloper" data works. */
export async function getDemoProfile(): Promise<(ProfileData & { id: string }) | null> {
  const p = await getProfileByUsername(DEMO_USERNAME);
  if (p) return p;
  return getProfileByUsername(DEMO_USERNAME_FALLBACK);
}

/** Get developer admin UID (for demo messages/comments). Returns null if not found. */
export async function getDeveloperAdminUid(): Promise<string | null> {
  const demoProfile = await getDemoProfile();
  return demoProfile?.id || null;
}

export async function getProfileByUserId(userId: string): Promise<(ProfileData & { id: string }) | null> {
  const ref = doc(db, PROFILES, userId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as ProfileData & { id: string };
}

/** Case-insensitive username lookup. Falls back to exact username match for legacy profiles. */
export async function getProfileByUsername(username: string): Promise<(ProfileData & { id: string }) | null> {
  const trimmed = username.trim();
  if (!trimmed) return null;
  const lower = trimmed.toLowerCase();
  // Try username_lower first (case-insensitive)
  const q = query(
    collection(db, PROFILES),
    where("username_lower", "==", lower),
    limit(1)
  );
  const snap = await getDocs(q);
  if (!snap.empty) {
    const d = snap.docs[0];
    return { id: d.id, ...d.data() } as ProfileData & { id: string };
  }
  // Fallback: exact match for legacy profiles without username_lower
  const q2 = query(
    collection(db, PROFILES),
    where("username", "==", trimmed),
    limit(1)
  );
  const snap2 = await getDocs(q2);
  if (snap2.empty) return null;
  const d = snap2.docs[0];
  return { id: d.id, ...d.data() } as ProfileData & { id: string };
}

/** Check if username is available (case-insensitive). Returns true if available. Pass exceptUserId to allow keeping own username. */
export async function isUsernameAvailable(username: string, exceptUserId?: string): Promise<boolean> {
  const trimmed = username.trim();
  if (!trimmed || trimmed.length < 2) return false;
  const lower = trimmed.toLowerCase();
  const q = query(
    collection(db, PROFILES),
    where("username_lower", "==", lower),
    limit(1)
  );
  const snap = await getDocs(q);
  if (snap.empty) return true;
  if (exceptUserId && snap.docs[0].id === exceptUserId) return true;
  return false;
}

export async function setProfile(userId: string, data: Partial<ProfileData>, userEmail?: string | null): Promise<void> {
  const ref = doc(db, PROFILES, userId);
  const existing = await getDoc(ref);
  const existingData = existing.exists() ? existing.data() : null;
  
  // Check if trying to edit demo profile - only developer admin can edit
  const isDemoProfile = isDemoUsername(existingData?.username) || isDemoUsername(data.username);
  if (isDemoProfile && !isDeveloperAdmin(userEmail)) {
    throw new Error("Only the developer admin can edit the demo profile.");
  }
  
  const payload: Record<string, unknown> = {
    ...data,
    updated_at: new Date().toISOString(),
  };
  if (existing.exists()) {
    // Username is immutable after creation: never overwrite it on update
    delete payload.username;
    delete payload.username_lower;
  } else {
    if (data.username != null) {
      payload.username_lower = data.username.trim().toLowerCase() || null;
    }
  }
  if (existing.exists()) {
    const data_ = existing.data();
    const hadPublished = data_?.portfolio_published === true;
    const hadPortfolioCreated = data_?.portfolioCreated === true;
    if (!hadPublished) {
      payload.portfolio_published = true;
    }
    if (!hadPortfolioCreated) {
      payload.portfolioCreated = true;
    }
    await updateDoc(ref, payload);
  } else {
    if (payload.username_lower == null && payload.username != null) {
      payload.username_lower = String(payload.username).trim().toLowerCase() || null;
    }
    await setDoc(ref, { user_id: userId, created_at: new Date().toISOString(), portfolio_published: false, portfolioCreated: true, ...payload });
  }
}

/** Returns the first profile (e.g. for landing hero). */
export async function getFirstProfile(): Promise<(ProfileData & { id: string }) | null> {
  const q = query(collection(db, PROFILES), limit(1));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() } as ProfileData & { id: string };
}

// Subcollections under profiles/{userId}
const sub = (userId: string) => ({
  projects: () => collection(db, PROFILES, userId, "projects"),
  posts: () => collection(db, PROFILES, userId, "posts"),
  education: () => collection(db, PROFILES, userId, "education"),
  experience: () => collection(db, PROFILES, userId, "experience"),
  skill_groups: () => collection(db, PROFILES, userId, "skill_groups"),
  languages: () => collection(db, PROFILES, userId, "languages"),
  achievements: () => collection(db, PROFILES, userId, "achievements"),
  theme: () => doc(db, PROFILES, userId, "theme", "settings"),
  postComments: (postId: string) => collection(db, PROFILES, userId, "posts", postId, "comments"),
});

export async function getProjects(userId: string, onlyPublished = false): Promise<any[]> {
  const coll = sub(userId).projects();
  try {
    const snap = onlyPublished
      ? await getDocs(query(coll, where("status", "==", "published"), orderBy("created_at", "desc")))
      : await getDocs(query(coll, orderBy("created_at", "desc")));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err: any) {
    // Log the failure (often due to missing composite index) and fallback to client-side filtering
    console.error("getProjects query failed for:", `profiles/${userId}/projects`, { onlyPublished, error: err?.message || err });
    try {
      // Fallback: fetch without where/orderBy and do client-side filter/sort
      const snap = await getDocs(sub(userId).projects());
      let docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      if (onlyPublished) docs = docs.filter((d) => d.status === "published");
      docs.sort((a, b) => (new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()));
      return docs;
    } catch (e: any) {
      console.error("getProjects fallback failed for:", `profiles/${userId}/projects`, e?.message || e);
      return [];
    }
  }
}

/** Get featured projects - projects marked as featured (true) by user */
export async function getFeaturedProjects(userId: string, count: number): Promise<any[]> {
  try {
    const q = query(
      sub(userId).projects(),
      where("status", "==", "published"),
      where("featured", "==", true),
      orderBy("created_at", "desc"),
      limit(count)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch {
    // If where clause fails (no index), return empty
    return [];
  }
}

/** Get recent projects (latest published, max count) - for portfolio homepage */
export async function getRecentProjects(userId: string, count: number = 4): Promise<any[]> {
  try {
    const q = query(
      sub(userId).projects(),
      where("status", "==", "published"),
      orderBy("created_at", "desc"),
      limit(count)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err: any) {
    console.error("getRecentProjects query failed for:", `profiles/${userId}/projects`, { count, error: err?.message || err });
    try {
      const snap = await getDocs(sub(userId).projects());
      let docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      docs = docs.filter((d) => d.status === "published");
      docs.sort((a, b) => (new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()));
      return docs.slice(0, count);
    } catch (e: any) {
      console.error("getRecentProjects fallback failed for:", `profiles/${userId}/projects`, e?.message || e);
      return [];
    }
  }
}

/** Get recent published projects across all users (site-wide) */
export async function getRecentProjectsGlobal(count: number = 6): Promise<any[]> {
  console.log("[getRecentProjectsGlobal] Starting query with count =", count);
  try {
    // Query without orderBy to avoid requiring composite index
    // Fetch extra docs to account for client-side sorting and filtering
    const fetchLimit = Math.max(count * 3, 50);
    console.log("[getRecentProjectsGlobal] Using collectionGroup query with limit:", fetchLimit);
    
    const q = query(
      collectionGroup(db, "projects"),
      where("status", "==", "published"),
      limit(fetchLimit)
    );
    const snap = await getDocs(q);
    
    console.log("[getRecentProjectsGlobal] collectionGroup query returned", snap.size, "documents");
    
    if (snap.empty) {
      console.warn("[getRecentProjectsGlobal] collectionGroup query returned 0 documents, trying fallback...");
      // Try fallback immediately
      throw new Error("collectionGroup returned empty");
    }
    
    let docs = snap.docs.map((d) => ({ 
      id: d.id, 
      status: d.data()?.status,
      created_at: d.data()?.created_at,
      title: d.data()?.title,
      ...(d.data() as any) 
    }));
    console.log("[getRecentProjectsGlobal] Fetched docs, sorting by created_at DESC");
    
    // Sort by created_at descending, newest first
    docs.sort((a, b) => {
      const dateA = new Date(a.created_at || 0).getTime();
      const dateB = new Date(b.created_at || 0).getTime();
      return dateB - dateA;
    });
    
    const result = docs.slice(0, count);
    console.log("[getRecentProjectsGlobal] Returning", result.length, "of", docs.length, "total fetched");
    return result;
  } catch (err: any) {
    console.error("[getRecentProjectsGlobal] collectionGroup query failed:", err?.message || err);
    try {
      console.log("[getRecentProjectsGlobal] Attempting fallback: scanning all profiles...");
      // Fallback: iterate all profiles and gather projects client-side
      const profilesSnap = await getDocs(collection(db, PROFILES));
      console.log("[getRecentProjectsGlobal] Found", profilesSnap.docs.length, "profiles");
      
      let all: any[] = [];
      for (const p of profilesSnap.docs) {
        try {
          const projSnap = await getDocs(sub(p.id).projects());
          const projectsForUser = projSnap.docs.map((d) => ({ 
            id: d.id, 
            user_id: p.id, 
            status: d.data()?.status,
            created_at: d.data()?.created_at,
            title: d.data()?.title,
            ...(d.data() as any) 
          }));
          all = all.concat(projectsForUser);
          if (projectsForUser.length > 0) {
            console.log("[getRecentProjectsGlobal] Profile", p.data()?.username || p.id, "has", projectsForUser.length, "projects");
          }
        } catch (e) {
          console.warn("[getRecentProjectsGlobal] Error reading projects for profile:", p.id);
        }
      }
      
      console.log("[getRecentProjectsGlobal] Total projects across all profiles:", all.length);
      
      const beforeFilter = all.length;
      all = all.filter((d) => d.status === "published");
      console.log("[getRecentProjectsGlobal] After filtering: published =", all.length, "of", beforeFilter);
      
      all.sort((a, b) => {
        const dateA = new Date(a.created_at || 0).getTime();
        const dateB = new Date(b.created_at || 0).getTime();
        return dateB - dateA;
      });
      
      const result = all.slice(0, count);
      console.log("[getRecentProjectsGlobal] Fallback returning", result.length, "projects");
      return result;
    } catch (e: any) {
      console.error("[getRecentProjectsGlobal] Fallback completely failed:", e?.message || e);
      return [];
    }
  }
}

export async function getProject(userId: string, projectId: string): Promise<any | null> {
  const ref = doc(db, PROFILES, userId, "projects", projectId);
  const snap = await getDoc(ref);
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function addProject(userId: string, data: DocumentData): Promise<string> {
  const ref = await addDoc(sub(userId).projects(), {
    ...data,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
  console.debug("addProject wrote to:", `profiles/${userId}/projects/${ref.id}`);
  return ref.id;
}

export async function updateProject(userId: string, projectId: string, data: Partial<DocumentData>): Promise<void> {
  const ref = doc(db, PROFILES, userId, "projects", projectId);
  await updateDoc(ref, { ...data, updated_at: new Date().toISOString() });
  console.debug("updateProject wrote to:", `profiles/${userId}/projects/${projectId}`, data);
}

export async function deleteProject(userId: string, projectId: string): Promise<void> {
  await deleteDoc(doc(db, PROFILES, userId, "projects", projectId));
  console.debug("deleteProject removed:", `profiles/${userId}/projects/${projectId}`);
}

// Posts
export async function getPosts(userId: string, onlyPublished = false): Promise<any[]> {
  const coll = sub(userId).posts();
  const snap = onlyPublished
    ? await getDocs(query(coll, orderBy("created_at", "desc")))
    : await getDocs(query(coll, orderBy("created_at", "desc")));
  const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  // Filter published on client-side to avoid requiring composite index
  return onlyPublished ? docs.filter((d) => d.published === true) : docs;
}

export async function getPostBySlug(userId: string, slug: string): Promise<any | null> {
  const q = query(sub(userId).posts(), where("slug", "==", slug), limit(1));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...d.data() };
}

export async function getPostById(userId: string, postId: string): Promise<any | null> {
  const ref = doc(db, PROFILES, userId, "posts", postId);
  const snap = await getDoc(ref);
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function addPost(userId: string, data: DocumentData): Promise<string> {
  const ref = await addDoc(sub(userId).posts(), {
    ...data,
    user_id: userId,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
  return ref.id;
}

export async function updatePost(userId: string, postId: string, data: Partial<DocumentData>): Promise<void> {
  const ref = doc(db, PROFILES, userId, "posts", postId);
  await updateDoc(ref, { ...data, updated_at: new Date().toISOString() });
}

export async function deletePost(userId: string, postId: string): Promise<void> {
  await deleteDoc(doc(db, PROFILES, userId, "posts", postId));
}

// Comments (subcollection of post)
export async function getComments(userId: string, postId: string): Promise<any[]> {
  const q = query(
    sub(userId).postComments(postId),
    orderBy("created_at", "asc")
  );
  const snap = await getDocs(q);
  // Filter approved on client-side to avoid requiring composite index
  return snap.docs
    .filter((d) => d.data().approved === true)
    .map((d) => ({ id: d.id, ...d.data() }));
}

export async function addComment(userId: string, postId: string, data: { author_name: string; comment_text: string }): Promise<void> {
  await addDoc(sub(userId).postComments(postId), {
    ...data,
    approved: false,
    created_at: new Date().toISOString(),
  });
}

export async function approveComment(userId: string, postId: string, commentId: string): Promise<void> {
  const ref = doc(db, PROFILES, userId, "posts", postId, "comments", commentId);
  await updateDoc(ref, { approved: true });
}

export async function deleteComment(userId: string, postId: string, commentId: string): Promise<void> {
  await deleteDoc(doc(db, PROFILES, userId, "posts", postId, "comments", commentId));
}

// Get all comments for moderation (all posts by user): we need to list all posts then for each post get comments
export async function getAllCommentsForUser(userId: string): Promise<{ comment: any; postTitle: string; postId: string }[]> {
  const posts = await getPosts(userId, false);
  const result: { comment: any; postTitle: string; postId: string }[] = [];
  for (const post of posts) {
    const q = query(sub(userId).postComments(post.id), orderBy("created_at", "desc"));
    const snap = await getDocs(q);
    snap.docs.forEach((d) => {
      result.push({ comment: { id: d.id, ...d.data() }, postTitle: post.title, postId: post.id });
    });
  }
  result.sort((a, b) => new Date(b.comment.created_at).getTime() - new Date(a.comment.created_at).getTime());
  return result;
}

// Education, experience, skill_groups, languages, achievements
const resumeCollections = ["education", "experience", "skill_groups", "languages", "achievements"] as const;
export type ResumeSection = (typeof resumeCollections)[number];

export async function getResumeSection(userId: string, section: ResumeSection): Promise<any[]> {
  const coll = (sub(userId) as any)[section]?.();
  if (!coll) return [];
  const q = query(coll, orderBy("sort_order", "asc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getAllResumeSections(userId: string): Promise<Record<ResumeSection, any[]>> {
  const out = { education: [], experience: [], skill_groups: [], languages: [], achievements: [] } as Record<ResumeSection, any[]>;
  await Promise.all(
    resumeCollections.map(async (section) => {
      const coll = (sub(userId) as any)[section]?.();
      if (!coll) return;
      const q = query(coll, orderBy("sort_order", "asc"));
      const snap = await getDocs(q);
      out[section] = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    })
  );
  return out;
}

export async function addResumeItem(userId: string, section: ResumeSection, data: DocumentData): Promise<string> {
  const coll = (sub(userId) as any)[section]?.();
  if (!coll) throw new Error("Invalid section");
  const ref = await addDoc(coll, { ...data, user_id: userId, sort_order: 0 });
  return ref.id;
}

export async function updateResumeItem(userId: string, section: ResumeSection, itemId: string, data: Partial<DocumentData>): Promise<void> {
  const ref = doc(db, PROFILES, userId, section, itemId);
  await updateDoc(ref, data);
}

export async function deleteResumeItem(userId: string, section: ResumeSection, itemId: string): Promise<void> {
  await deleteDoc(doc(db, PROFILES, userId, section, itemId));
}

export async function saveAllResumeItems(userId: string, section: ResumeSection, items: any[]): Promise<void> {
  const batch = writeBatch(db);
  items.forEach((item, idx) => {
    const ref = doc(db, PROFILES, userId, section, item.id);
    const { id, created_at, ...rest } = item;
    batch.update(ref, { ...rest, sort_order: idx });
  });
  await batch.commit();
}

// Theme
export async function getTheme(userId: string): Promise<any | null> {
  const ref = sub(userId).theme();
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}

export async function setTheme(userId: string, data: DocumentData): Promise<void> {
  const ref = sub(userId).theme();
  await setDoc(ref, { user_id: userId, ...data }, { merge: true });
}

// Messages
export async function getMessages(userId: string): Promise<any[]> {
  // Use a minimal query so we don't depend on created_at existing on all legacy docs.
  // We'll sort client-side by created_at when present.
  const q = query(collection(db, MESSAGES), where("user_id", "==", userId));
  const snap = await getDocs(q);
  const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return items.sort((a, b) => {
    const aTime = a.created_at ? new Date(a.created_at).getTime() : 0;
    const bTime = b.created_at ? new Date(b.created_at).getTime() : 0;
    return bTime - aTime;
  });
}

export async function getUnreadMessagesCount(userId: string): Promise<number> {
  const q = query(
    collection(db, MESSAGES),
    where("user_id", "==", userId),
    where("read", "==", false)
  );
  const snap = await getDocs(q);
  return snap.size;
}

export async function addMessage(data: { user_id: string; name: string; email: string; subject: string; message: string }): Promise<void> {
  await addDoc(collection(db, MESSAGES), {
    ...data,
    read: false,
    created_at: new Date().toISOString(),
  });
}

export async function toggleMessageRead(messageId: string, read: boolean): Promise<void> {
  const ref = doc(db, MESSAGES, messageId);
  await updateDoc(ref, { read: !read });
}

export async function deleteMessage(messageId: string): Promise<void> {
  await deleteDoc(doc(db, MESSAGES, messageId));
}

// Dashboard counts
export async function getDashboardCounts(userId: string): Promise<{
  projects: number;
  posts: number;
  messages: number;
  comments: number;
  postViews: number;
  followers: number;
}> {
  const [projectsSnap, postsSnap, messagesSnap, allComments, profileSnap] = await Promise.all([
    getDocs(collection(db, PROFILES, userId, "projects")),
    getDocs(collection(db, PROFILES, userId, "posts")),
    getDocs(query(collection(db, MESSAGES), where("user_id", "==", userId))),
    getAllCommentsForUser(userId),
    getDoc(doc(db, PROFILES, userId)),
  ]);

  const postViews = postsSnap.docs.reduce((sum, d) => {
    const data = d.data();
    return sum + (typeof data.views === "number" ? data.views : 0);
  }, 0);

  const followers = (() => {
    const data = profileSnap.data();
    return data && typeof data.followers === "number" ? data.followers : 0;
  })();

  return {
    projects: projectsSnap.size,
    posts: postsSnap.size,
    messages: messagesSnap.size,
    comments: allComments.length,
    postViews,
    followers,
  };
}

// Analytics
export async function incrementPostView(userId: string, postId: string): Promise<void> {
  const ref = doc(db, PROFILES, userId, "posts", postId);
  await updateDoc(ref, { views: increment(1) });
}

export async function incrementPortfolioFollow(userId: string): Promise<void> {
  const ref = doc(db, PROFILES, userId);
  await updateDoc(ref, { followers: increment(1) });
}

export async function getGlobalStats(): Promise<{ visits: number; portfoliosCreated: number }> {
  try {
    // Get visit count from stats doc
    const statsRef = doc(db, STATS, "global");
    const statsSnap = await getStatsDoc(statsRef);
    const visits = typeof statsSnap.visits === "number" ? statsSnap.visits : 0;
    console.log("[getGlobalStats] Visits from stats doc:", visits);

    // Count actual users from profiles collection - either marked with portfolioCreated=true OR have a username set
    console.log("[getGlobalStats] Attempting to count users with portfolios...");
    try {
      const allProfilesRef = collection(db, PROFILES);
      console.log("[getGlobalStats] Fetching all profiles from collection:", PROFILES);
      
      const snapshot = await getDocs(allProfilesRef);
      console.log("[getGlobalStats] Snapshot received, total docs:", snapshot.size);
      
      // Count profiles that have been created (have username or portfolioCreated flag)
      const portfoliosCreated = snapshot.docs.filter(doc => {
        const data = doc.data();
        const hasUsername = !!data.username;
        const hasPortfolioFlag = data.portfolioCreated === true;
        if (hasUsername || hasPortfolioFlag) {
          console.log(`[getGlobalStats] Counting profile: ${data.username || data.user_id}, portfolioCreated=${hasPortfolioFlag}`);
        }
        return hasUsername || hasPortfolioFlag;
      }).length;

      console.log("[getGlobalStats] Total portfolios counted:", portfoliosCreated);
      console.log("[getGlobalStats] Loaded stats:", { visits, portfoliosCreated });
      return { visits, portfoliosCreated };
    } catch (profilesErr) {
      console.error("[getGlobalStats] Error counting profiles:", profilesErr);
      console.error("[getGlobalStats] Error details:", {
        message: (profilesErr as any).message,
        code: (profilesErr as any).code,
        stack: (profilesErr as any).stack,
      });
      // Fallback to returning just visits if profiles read fails
      return { visits, portfoliosCreated: 0 };
    }
  } catch (err) {
    console.error("[getGlobalStats] Failed to fetch global stats:", err);
    return { visits: 0, portfoliosCreated: 0 };
  }
}

/** Helper to safely get stats doc with backward compatibility */
async function getStatsDoc(ref: any) {
  try {
    const snap = await getDoc(ref);
    const data = snap.data() || {};
    return {
      visits: typeof data.visits === "number" ? data.visits : (typeof (data as any).siteVisits === "number" ? (data as any).siteVisits : 0),
      portfoliosCreated: typeof data.portfoliosCreated === "number" ? data.portfoliosCreated : (typeof (data as any).portfolioCount === "number" ? (data as any).portfolioCount : 0),
    };
  } catch {
    return { visits: 0, portfoliosCreated: 0 };
  }
}

/** 
 * Generate or retrieve unique visitor ID from localStorage
 * This identifies a device/browser for visit throttling
 */
function getOrCreateVisitorId(): string {
  if (typeof window === "undefined") return "";
  
  const key = "portfolio_visitor_id";
  let visitorId = localStorage.getItem(key);
  
  if (!visitorId) {
    // Generate a simple unique ID (timestamp + random)
    visitorId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem(key, visitorId);
  }
  
  return visitorId;
}

/** Increment total site visits (throttle: max once per device/user per 12 hours) */
export async function incrementSiteVisit(): Promise<void> {
  if (typeof window === "undefined") return;

  const now = Date.now();
  // Client-side throttle window for counting visits (default: 1 hour)
  const throttleMs = 1 * 60 * 60 * 1000; // 1 hour in milliseconds
  const key = "portfolio_last_visit";

  try {
    // Device-based throttle: check localStorage timestamp
    const lastVisit = localStorage.getItem(key);
    if (lastVisit) {
      const timeSinceLast = now - parseInt(lastVisit, 10);
      if (!isNaN(timeSinceLast) && timeSinceLast < throttleMs) {
        console.log(`[incrementSiteVisit] Throttled: ${Math.round(timeSinceLast / 1000 / 60)} min since last visit (need >60 min)`);
        return;
      }
    }

    // Record this visit timestamp (so subsequent calls within 12h are throttled)
    try {
      localStorage.setItem(key, now.toString());
      console.log("[incrementSiteVisit] Recorded visit timestamp");
    } catch (e) {
      console.warn("[incrementSiteVisit] Could not write localStorage:", e);
    }

    // Increment the global visit counter
    const ref = doc(db, STATS, "global");
    const snap = await getDoc(ref);
    if (snap.exists()) {
      console.log("[incrementSiteVisit] Incrementing visits. Current:", snap.data().visits);
      await updateDoc(ref, { visits: increment(1) });
      console.log("[incrementSiteVisit] Successfully incremented visits");
    } else {
      console.log("[incrementSiteVisit] Creating new stats doc with visits: 1");
      await setDoc(ref, { visits: 1, portfoliosCreated: 0 });
      console.log("[incrementSiteVisit] Created new stats doc");
    }
  } catch (err) {
    console.error("[incrementSiteVisit] Failed to increment site visit:", err);
  }
}

/** Increment portfolio creation count when a new account is created */
export async function incrementPortfolioCreationCount(): Promise<void> {
  try {
    console.log("[incrementPortfolioCreationCount] Starting...");
    const ref = doc(db, STATS, "global");
    const snap = await getDoc(ref);
    if (snap.exists()) {
      console.log("[incrementPortfolioCreationCount] Stats doc exists. Current portfoliosCreated:", snap.data().portfoliosCreated);
      await updateDoc(ref, { portfoliosCreated: increment(1) });
      console.log("[incrementPortfolioCreationCount] Successfully incremented portfoliosCreated");
    } else {
      console.log("[incrementPortfolioCreationCount] Stats doc doesn't exist. Creating with portfoliosCreated: 1");
      await setDoc(ref, { portfoliosCreated: 1, visits: 0 });
      console.log("[incrementPortfolioCreationCount] Created new stats doc");
    }
  } catch (err) {
    console.error("[incrementPortfolioCreationCount] Failed:", err);
  }
}

/** Fetch all portfolio users sorted by creation date (newest first) */
export async function getAllPortfolioUsers(): Promise<
  Array<{
    username: string;
    full_name: string;
    created_at: string;
    completion: number;
  }>
> {
  try {
    console.log("[getAllPortfolioUsers] Fetching all users with completion...");
    const allProfilesRef = collection(db, PROFILES);
    const snapshot = await getDocs(allProfilesRef);
    console.log("[getAllPortfolioUsers] Snapshot received, total docs:", snapshot.size);

    const users = await Promise.all(
      snapshot.docs.map(async (d) => {
        const data = d.data() as ProfileData;
        const userId = d.id;
        console.log(`[getAllPortfolioUsers] Processing doc: ${userId}, username: ${data.username}`);

        const username = data.username || "";
        if (!username) return null;

        const created_at = data.created_at || new Date().toISOString();

        // Compute completion checks
        const basicInfo = !!(data.full_name && data.full_name.trim() && ((data.headline && data.headline.trim()) || (data.bio && data.bio.trim())));
        const hasAvatar = !!data.avatar_url;

        // Read resume and content subcollections (client-side filtering to avoid composite index requirements)
        let educationCount = 0;
        let experienceCount = 0;
        let skillGroupsCount = 0;
        let projectsCount = 0;
        let publishedProjects = 0;
        let postsCount = 0;
        let publishedPosts = 0;

        try {
          const eduSnap = await getDocs(sub(userId).education());
          educationCount = eduSnap.size;
        } catch (e) {
          console.warn(`[getAllPortfolioUsers] Failed to read education for ${userId}`, e);
        }
        try {
          const expSnap = await getDocs(sub(userId).experience());
          experienceCount = expSnap.size;
        } catch (e) {
          console.warn(`[getAllPortfolioUsers] Failed to read experience for ${userId}`, e);
        }
        try {
          const skillSnap = await getDocs(sub(userId).skill_groups());
          skillGroupsCount = skillSnap.size;
        } catch (e) {
          console.warn(`[getAllPortfolioUsers] Failed to read skill_groups for ${userId}`, e);
        }
        try {
          const projSnap = await getDocs(sub(userId).projects());
          projectsCount = projSnap.size;
          publishedProjects = projSnap.docs.filter((p) => (p.data() as any).status === "published").length;
        } catch (e) {
          console.warn(`[getAllPortfolioUsers] Failed to read projects for ${userId}`, e);
        }
        try {
          const postSnap = await getDocs(sub(userId).posts());
          postsCount = postSnap.size;
          publishedPosts = postSnap.docs.filter((p) => (p.data() as any).published === true).length;
        } catch (e) {
          console.warn(`[getAllPortfolioUsers] Failed to read posts for ${userId}`, e);
        }

        // Build checks array (blog/posts optional)
        const checks: boolean[] = [];
        checks.push(basicInfo);
        checks.push(hasAvatar);
        checks.push(educationCount >= 1);
        checks.push(experienceCount >= 1);
        checks.push((skillGroupsCount >= 1));
        checks.push(publishedProjects >= 1);

        let totalChecks = 6; // default without blog
        if (postsCount > 0) {
          totalChecks = 7;
          checks.push(publishedPosts >= 1);
        }

        const completedChecks = checks.filter(Boolean).length;
        const completion = totalChecks > 0 ? Math.round((completedChecks / totalChecks) * 100) : 0;

        return {
          username,
          full_name: data.full_name || "Unknown",
          created_at,
          completion,
        };
      })
    );

    const filtered = users.filter((u): u is { username: string; full_name: string; created_at: string; completion: number } => u !== null);
    filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    console.log(`[getAllPortfolioUsers] Fetched and processed ${filtered.length} users`);
    return filtered;
  } catch (err) {
    console.error("[getAllPortfolioUsers] Failed to fetch users:", err);
    return [];
  }
}
