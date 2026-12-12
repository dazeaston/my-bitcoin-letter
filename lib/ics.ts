import { SITE_URL } from "@/lib/site";

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function formatUtc(date: Date): string {
  return (
    date.getUTCFullYear().toString() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    "T" +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    "Z"
  );
}

function formatLocal(date: Date): string {
  return (
    date.getFullYear().toString() +
    pad(date.getMonth() + 1) +
    pad(date.getDate()) +
    "T" +
    pad(date.getHours()) +
    pad(date.getMinutes()) +
    "00"
  );
}

/** Builds a yearly review reminder. The event contains no personal details. */
export function buildReviewReminderIcs(date: Date, siteUrl = SITE_URL): string {
  const start = new Date(date.getTime());
  start.setFullYear(start.getFullYear() + 1);
  start.setHours(9, 0, 0, 0);
  const stamp = formatUtc(date);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Bitcoin Inheritance Planner//Review//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:review-${stamp}@bitcoin-inheritance-planner`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${formatLocal(start)}`,
    "RRULE:FREQ=YEARLY",
    "SUMMARY:Review your Bitcoin inheritance letter",
    `DESCRIPTION:Check the letter, the backup, and that the trusted person still applies. ${siteUrl}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return `${lines.join("\r\n")}\r\n`;
}
