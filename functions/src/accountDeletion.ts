import crypto from "node:crypto";
import type * as admin from "firebase-admin";

export const RECENT_LOGIN_MAX_SEC = 5 * 60;
export const DELETE_PAGE_SIZE = 200;

export function isAuthTimeRecent(
  decoded: { auth_time?: unknown; firebase?: { sign_in_provider?: string } } | null | undefined,
  nowSec = Math.floor(Date.now() / 1000),
): { ok: boolean; isAnonymous: boolean } {
  const isAnonymous = decoded?.firebase?.sign_in_provider === "anonymous";
  if (isAnonymous) return { ok: true, isAnonymous: true };
  const authTime = typeof decoded?.auth_time === "number" ? decoded.auth_time : 0;
  return { ok: Boolean(authTime && nowSec - authTime <= RECENT_LOGIN_MAX_SEC), isAnonymous: false };
}

export type DeletionCounts = {
  trips: number;
  follows: number;
  blocks: number;
  incomingFollows: number;
  deletedPosts: number;
  deletedOwnComments: number;
  deletedOwnLikes: number;
  redactedInquiries: number;
  deletedUsageDocs: number;
  deletedUsageReceipts: number;
  deletedUploads: number;
  failedUploads: number;
};

export type DeletionResult = {
  ok: boolean;
  status: "completed" | "partial";
  counts: DeletionCounts;
  failedStages: string[];
  failedUploadPaths: string[];
  errors: string[];
};

export const RETAINED_INQUIRY_ALLOWLIST = [
  "referenceNumber",
  "category",
  "status",
  "createdAt",
  "updatedAt",
  "redactedAt",
  "retentionPolicy",
] as const;

export const MINIMAL_RETENTION_POLICY_LABEL =
  "Your profile, saved trips, follows, blocks, daily usage counters, authored crowd posts, comments, likes, and uploads are deleted. Only a minimal anonymized booking-inquiry audit shell (referenceNumber, category, status, timestamps) is retained with all names, emails, phones, user IDs, free-text messages, item titles, and notes removed.";

function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex").toLowerCase();
}

export type StorageBucketLike = {
  getFiles: (opts: { prefix: string }) => Promise<[Array<{ name: string; delete: () => Promise<unknown> }>, ...unknown[]]>;
};

/**
 * Paginated, minimal-allowlist account deletion engine:
 * - Hard-deletes trips, follows, blocks, profile, entitlements, ai_usage_daily,
 *   authored crowd posts (+ nested likes/comments), comments (by SHA-256 authorHash)
 *   and likes authored on OTHER users' posts.
 * - Replaces `booking_inquiries` (`merge: false`) with ONLY the strict minimal allowlist
 *   so zero free-text messages, titles, URLs, notes, emails, phones, or UIDs survive.
 * - Counts Storage deletions ONLY when `file.delete()` actually succeeds; writes a
 *   durable `account_deletion_jobs/{uid}` document on partial failure so retry completes cleanly.
 */
export async function executePaginatedAccountDeletion(
  db: admin.firestore.Firestore,
  uid: string,
  serverTimestampFn: () => unknown,
  options?: {
    pageSize?: number;
    bucket?: StorageBucketLike | null;
    skipStorageForTestOnly?: boolean;
    onAfterPage?: (stage: string, pageNumber: number) => void;
    onAfterInquiryPage?: (pageNumber: number) => void;
  },
): Promise<DeletionResult> {
  const pageSize = options?.pageSize ?? DELETE_PAGE_SIZE;
  const authorHash = sha256Hex(uid);
  const failedStages: string[] = [];
  const failedUploadPaths: string[] = [];
  const errors: string[] = [];

  const counts: DeletionCounts = {
    trips: 0,
    follows: 0,
    blocks: 0,
    incomingFollows: 0,
    deletedPosts: 0,
    deletedOwnComments: 0,
    deletedOwnLikes: 0,
    redactedInquiries: 0,
    deletedUsageDocs: 0,
    deletedUsageReceipts: 0,
    deletedUploads: 0,
    failedUploads: 0,
  };

  const runStage = async (stage: string, fn: () => Promise<void>) => {
    try {
      await fn();
    } catch (err) {
      failedStages.push(stage);
      errors.push(`${stage}: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const deleteCollectionPaged = async (
    stage: string,
    colPath: string,
    onDeleted: (n: number) => void,
  ) => {
    let page = 0;
    while (true) {
      const snap = await db.collection(colPath).limit(pageSize).get();
      if (snap.empty) break;
      const batch = db.batch();
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
      page += 1;
      onDeleted(snap.size);
      options?.onAfterPage?.(stage, page);
      if (snap.size < pageSize) break;
    }
  };

  await runStage("trips", () =>
    deleteCollectionPaged("trips", `user_trips/${uid}/trips`, (n) => {
      counts.trips += n;
    }),
  );

  await runStage("follows", () =>
    deleteCollectionPaged("follows", `crowd_follows/${uid}/following`, (n) => {
      counts.follows += n;
    }),
  );

  await runStage("blocks", () =>
    deleteCollectionPaged("blocks", `crowd_blocks/${uid}/blocked`, (n) => {
      counts.blocks += n;
    }),
  );

  // Delete daily AI usage docs & UID-linked AI idempotency receipts belonging to this UID.
  await runStage("ai_usage_daily", async () => {
    let page = 0;
    while (true) {
      const snap = await db.collection("ai_usage_daily").where("uid", "==", uid).limit(pageSize).get();
      if (snap.empty) break;
      const batch = db.batch();
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
      page += 1;
      counts.deletedUsageDocs += snap.size;
      options?.onAfterPage?.("ai_usage_daily", page);
      if (snap.size < pageSize) break;
    }
  });

  await runStage("ai_usage_receipts", async () => {
    while (true) {
      const snap = await db.collection("ai_usage_receipts").where("uid", "==", uid).limit(pageSize).get();
      if (snap.empty) break;
      const batch = db.batch();
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
      counts.deletedUsageReceipts += snap.size;
      if (snap.size < pageSize) break;
    }
  });

  // Delete authored crowd posts (along with their nested likes & comments so zero text/URLs remain).
  await runStage("authored_posts", async () => {
    let page = 0;
    while (true) {
      const postsSnap = await db.collection("crowd_posts").where("authorId", "==", uid).limit(pageSize).get();
      if (postsSnap.empty) break;
      for (const postDoc of postsSnap.docs) {
        await deleteCollectionPaged("post_likes", `crowd_posts/${postDoc.id}/likes`, () => undefined);
        await deleteCollectionPaged("post_comments", `crowd_posts/${postDoc.id}/comments`, () => undefined);
      }
      const batch = db.batch();
      postsSnap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
      page += 1;
      counts.deletedPosts += postsSnap.size;
      options?.onAfterPage?.("authored_posts", page);
      if (postsSnap.size < pageSize) break;
    }
  });

  // Remove this user's authorHash-bound comments and likes on OTHER users' posts.
  await runStage("other_post_engagement", async () => {
    let lastDoc: admin.firestore.QueryDocumentSnapshot | null = null;
    while (true) {
      let q = db.collection("crowd_posts").limit(pageSize);
      if (lastDoc) q = q.startAfter(lastDoc);
      const snap = await q.get();
      if (snap.empty) break;

      for (const postDoc of snap.docs) {
        const likeRef = db.collection(`crowd_posts/${postDoc.id}/likes`).doc(uid);
        const likeSnap = await likeRef.get();
        if (likeSnap.exists) {
          await likeRef.delete();
          counts.deletedOwnLikes += 1;
        }

        while (true) {
          const cmtSnap = await db
            .collection(`crowd_posts/${postDoc.id}/comments`)
            .where("authorHash", "==", authorHash)
            .limit(pageSize)
            .get();
          if (cmtSnap.empty) break;
          const batch = db.batch();
          cmtSnap.docs.forEach((c) => batch.delete(c.ref));
          await batch.commit();
          counts.deletedOwnComments += cmtSnap.size;
          if (cmtSnap.size < pageSize) break;
        }
      }

      lastDoc = snap.docs[snap.docs.length - 1];
      if (snap.size < pageSize) break;
    }
  });

  // Remove incoming follows targeting this UID (requires collectionGroup index in production).
  await runStage("incoming_follows", async () => {
    while (true) {
      const snap = await db.collectionGroup("following").where("targetUid", "==", uid).limit(pageSize).get();
      if (snap.empty) break;
      const batch = db.batch();
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
      counts.incomingFollows += snap.size;
      if (snap.size < pageSize) break;
    }
  });

  // Replace booking_inquiries with STRICT minimal allowlist (`merge: false` strips all free text,
  // contact info, names, emails, phones, UIDs, item titles, notes, URLs, and status history).
  await runStage("booking_inquiries", async () => {
    let page = 0;
    while (true) {
      const inqSnap = await db.collection("booking_inquiries").where("userId", "==", uid).limit(pageSize).get();
      if (inqSnap.empty) break;
      const batch = db.batch();
      inqSnap.docs.forEach((d) => {
        const data = d.data() || {};
        batch.set(d.ref, {
          referenceNumber: typeof data.referenceNumber === "string" ? data.referenceNumber : d.id,
          category: typeof data.category === "string" ? data.category : "general",
          status: typeof data.status === "string" ? data.status : "closed",
          createdAt: data.createdAt ?? serverTimestampFn(),
          updatedAt: serverTimestampFn(),
          redactedAt: serverTimestampFn(),
          retentionPolicy: "minimal_audit_shell_v2",
        });
      });
      await batch.commit();
      page += 1;
      counts.redactedInquiries += inqSnap.size;
      options?.onAfterPage?.("booking_inquiries", page);
      options?.onAfterInquiryPage?.(page);
      if (inqSnap.size < pageSize) break;
    }
  });

  // Hard-delete user root/container documents (surface failures — never swallow).
  await runStage("root_docs", async () => {
    const refs = [
      db.collection("users").doc(uid),
      db.collection("user_entitlements").doc(uid),
      db.collection("user_trips").doc(uid),
      db.collection("crowd_follows").doc(uid),
      db.collection("crowd_blocks").doc(uid),
    ];
    const batch = db.batch();
    refs.forEach((ref) => batch.delete(ref));
    await batch.commit();
  });

  // Storage uploads: NEVER silently skip when a bucket is unavailable in real execution.
  // Only isolated Firestore-only tests may opt out via `skipStorageForTestOnly: true`.
  if (options?.bucket) {
    await runStage("storage_uploads", async () => {
      for (const prefix of [`users/${uid}/`, `crowd_uploads/${uid}/`]) {
        const [files] = await options.bucket!.getFiles({ prefix });
        for (const file of files) {
          try {
            await file.delete();
            counts.deletedUploads += 1;
          } catch (err) {
            counts.failedUploads += 1;
            failedUploadPaths.push(file.name);
            errors.push(`upload(${file.name}): ${err instanceof Error ? err.message : String(err)}`);
          }
        }
      }
      if (failedUploadPaths.length > 0) {
        throw new Error(`${failedUploadPaths.length} file(s) failed to delete`);
      }
    });
  } else if (!options?.skipStorageForTestOnly) {
    failedStages.push("storage_uploads");
    errors.push("storage_uploads: Storage bucket unavailable — retry cleanup once Storage is reachable.");
  }

  const isComplete = failedStages.length === 0 && failedUploadPaths.length === 0;
  const jobRef = db.collection("account_deletion_jobs").doc(uid);

  if (isComplete) {
    await jobRef.delete().catch(() => undefined);
  } else {
    await jobRef.set(
      {
        uid,
        status: "partial",
        failedStages,
        failedUploadPaths,
        errors,
        counts,
        updatedAt: serverTimestampFn(),
      },
      { merge: true },
    );
  }

  return {
    ok: isComplete,
    status: isComplete ? "completed" : "partial",
    counts,
    failedStages,
    failedUploadPaths,
    errors,
  };
}
