import { assistantUrl } from "@/assistant/config";

/** What visitors do with the opening scene. The Worker keeps one number per event and day, and nothing about the visitor. */
export type Count = "1_opening_shown" | "2_chose_watch" | "3_chose_portfolio" | "4_scrolled_past" | "5_left_alone" | "6_replay_skipped" | "7_replay_finished";

export function count(event: Count) {
  // Only on the live site, so work on it is not counted.
  if (!assistantUrl || !location.hostname.endsWith(".github.io")) return;
  try {
    navigator.sendBeacon(`${assistantUrl}/count`, event);
  } catch {}
}
