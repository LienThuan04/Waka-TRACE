const DEFAULT_FEEDBACK_URL = "https://github.com/LienThuan04";

/** Resolve `FEEDBACK_URL` server-side with strict http/https scheme validation. */
export function getFeedbackUrl(env: NodeJS.ProcessEnv = process.env): string {
  const raw = env.FEEDBACK_URL?.trim();
  if (!raw) return DEFAULT_FEEDBACK_URL;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    // Fall back to owner's GitHub profile.
  }
  return DEFAULT_FEEDBACK_URL;
}
