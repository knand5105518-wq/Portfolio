/**
 * Shapes raw API documents into the strings the existing design expects, so the
 * markup stays exactly as it was while the data behind it is dynamic.
 */

const MONTH_YEAR = { month: "short", year: "numeric" };

export function formatMonth(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-US", MONTH_YEAR);
}

/** "Current · Datasoft Technology" / "Aug 2025 — Sep 2025 · Elevate Labs" */
export function experiencePeriod(job) {
  const company = job.company || "";
  if (job.isCurrent) return company ? `Current · ${company}` : "Current";

  const range = [formatMonth(job.startDate), formatMonth(job.endDate)].filter(Boolean).join(" — ");
  return [range, company].filter(Boolean).join(" · ");
}

/** "KN" from "Krishna Nand Vishwakarma". */
export function initials(name = "") {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "KN"
  );
}

/** "Krishna Nand" — the brand shows the first two words of the full name. */
export function shortName(name = "") {
  return name.split(" ").filter(Boolean).slice(0, 2).join(" ") || name;
}

/** The eyebrow separates segments with a middot, whatever the admin typed. */
export function eyebrowRole(role = "") {
  return role.replace(/\s*[|/]\s*/g, " · ").toUpperCase();
}

/** Ticker items come from the skill list, falling back to a sensible default. */
export function tickerItemsFrom(skills, limit = 8) {
  const names = skills.map((skill) => skill.name?.toUpperCase()).filter(Boolean);
  return names.length
    ? [...new Set(names)].slice(0, limit)
    : ["REACT.JS", "NODE.JS", "EXPRESS.JS", "MONGODB", "REST APIs", "JAVASCRIPT"];
}
