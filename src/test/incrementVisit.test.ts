import { beforeEach, describe, it, expect, vi } from "vitest";

// Provide a mock factory for firebase/firestore. The factory must define
// mocks inside the function (vitest hoisting requirement).
vi.mock("firebase/firestore", () => {
  const getFirestore = vi.fn(() => ({}));
  const getDoc = vi.fn();
  const setDoc = vi.fn();
  const updateDoc = vi.fn();
  const doc = vi.fn();
  const increment = vi.fn((n: number) => ({ _inc: n }));
  return { getFirestore, getDoc, setDoc, updateDoc, doc, increment };
});

import * as firestoreMock from "firebase/firestore";
import { incrementSiteVisit } from "@/lib/firestore";

describe("incrementSiteVisit (device 12h throttle)", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
    // Ensure doc() returns a stable ref object so setDoc/updateDoc receive it
    (firestoreMock.doc as any).mockReturnValue({ _ref: "global" });
  });

  it("creates stats doc when none exists and records timestamp", async () => {
    (firestoreMock.getDoc as any).mockResolvedValueOnce({ exists: () => false, data: () => ({}) });
    (firestoreMock.setDoc as any).mockResolvedValue(undefined);

    await incrementSiteVisit();

    expect(firestoreMock.getDoc).toHaveBeenCalled();
    expect(firestoreMock.setDoc).toHaveBeenCalledWith(expect.anything(), { visits: 1, portfoliosCreated: 0 });
    const ts = localStorage.getItem("portfolio_last_visit");
    expect(ts).toBeTruthy();
  });

  it("throttles when last visit is within 12 hours", async () => {
    // set last visit to now
    localStorage.setItem("portfolio_last_visit", Date.now().toString());

    await incrementSiteVisit();

    expect(firestoreMock.getDoc).not.toHaveBeenCalled();
    expect(firestoreMock.setDoc).not.toHaveBeenCalled();
    expect(firestoreMock.updateDoc).not.toHaveBeenCalled();
  });

  it("increments existing stats when last visit is older than 12 hours", async () => {
    const old = Date.now() - 13 * 60 * 60 * 1000; // 13 hours ago
    localStorage.setItem("portfolio_last_visit", old.toString());

    (firestoreMock.getDoc as any).mockResolvedValueOnce({ exists: () => true, data: () => ({ visits: 5 }) });
    (firestoreMock.updateDoc as any).mockResolvedValue(undefined);

    await incrementSiteVisit();

    expect(firestoreMock.getDoc).toHaveBeenCalled();
    expect(firestoreMock.updateDoc).toHaveBeenCalledWith(expect.anything(), { visits: { _inc: 1 } });
    const ts = localStorage.getItem("portfolio_last_visit");
    expect(ts).toBeTruthy();
  });
});
