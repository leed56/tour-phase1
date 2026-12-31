export type AdminTokenClaims = {
  admin?: unknown;
  email_verified?: unknown;
  email?: unknown;
  [key: string]: unknown;
};

export type AdminClaimCheck = {
  allowed: boolean;
  reason?: 'MISSING_CLAIMS' | 'ADMIN_CLAIM_MISSING' | 'EMAIL_UNVERIFIED';
};

/**
 * Single authoritative admin gate mirrored in firestore.rules, storage.rules,
 * and Cloud Functions `moderateCrowdReport`: requires BOTH `admin === true`
 * custom claim AND `email_verified === true`. Email-list fallback is prohibited.
 */
export function evaluateAdminTokenClaims(claims: AdminTokenClaims | null | undefined): AdminClaimCheck {
  if (!claims || typeof claims !== 'object') {
    return { allowed: false, reason: 'MISSING_CLAIMS' };
  }
  if (claims.admin !== true) {
    return { allowed: false, reason: 'ADMIN_CLAIM_MISSING' };
  }
  if (claims.email_verified !== true) {
    return { allowed: false, reason: 'EMAIL_UNVERIFIED' };
  }
  return { allowed: true };
}
