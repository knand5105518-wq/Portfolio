/**
 * Static site configuration only.
 *
 * All portfolio content — profile, photo, experience, projects, skills and the
 * resume — now comes from the API and is managed in the Admin Dashboard.
 * Nothing here is content the admin can edit.
 */

export const navItems = ["about", "experience", "projects", "skills", "contact"];

// Education has no admin screen or API endpoint, so it stays in the site config.
export const education = {
  period: "2022 — 2026",
  degree: "Bachelor of Technology",
  detail: "Computer Science & Engineering · BBDIT, Ghaziabad",
  score: "8.18",
  outOf: "/10",
  statLabel: "B.Tech CSE",
  statValue: "2022–26",
};

/**
 * Shown only until the admin uploads their own. Once a photo or resume exists
 * in the database the API values win, so the page never renders a broken image
 * or a dead download link on a fresh install.
 */
export const fallbacks = {
  photo: "/assets/krishna-profile.png",
  resume: "/assets/Krishna-Nand-Vishwakarma-Resume.pdf",
};
