import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock firebase/firestore used by src/lib/firestore.ts
vi.mock("firebase/firestore", () => {
  let call = 0;
  return {
    getFirestore: vi.fn(() => ({})),
    collection: vi.fn(),
    query: vi.fn(),
    where: vi.fn(),
    orderBy: vi.fn(),
    limit: vi.fn(),
    getDocs: vi.fn(async () => {
      call++;
      if (call === 1) throw new Error("missing index");
      return {
        docs: [
          { id: "p1", data: () => ({ title: "Proj A", status: "published", created_at: "2024-01-01" }) },
        ],
      };
    }),
    addDoc: vi.fn(async () => ({ id: "newid" })),
    updateDoc: vi.fn(async () => ({})),
    deleteDoc: vi.fn(async () => ({})),
    doc: vi.fn(),
    setDoc: vi.fn(),
  };
});

import { getProjects, addProject, updateProject } from "@/lib/firestore";

describe("Projects acceptance flow (mocked Firestore)", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("getProjects falls back when query fails and returns published projects", async () => {
    const res = await getProjects("uid123", true);
    expect(Array.isArray(res)).toBe(true);
    expect(res.length).toBe(1);
    expect(res[0].id).toBe("p1");
    expect(res[0].status).toBe("published");
  });

  it("addProject returns new id", async () => {
    const id = await addProject("uid123", { title: "New" } as any);
    expect(id).toBe("newid");
  });

  it("updateProject resolves without error", async () => {
    await expect(updateProject("uid123", "p1", { status: "published" })).resolves.toBeUndefined();
  });
});
