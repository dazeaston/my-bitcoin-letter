import { track as vercelTrack } from "@vercel/analytics";

/**
 * Anonymous product events only.
 * Never pass anything the user typed or a selected personal value.
 * Enum keys such as a step number, a choice name, or a recommendation id are allowed.
 */
export function track(name: string, properties?: Record<string, string | number>) {
  vercelTrack(name, properties);
}
