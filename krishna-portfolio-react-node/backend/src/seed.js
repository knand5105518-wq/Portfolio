import { Admin } from "./models/Admin.js";
import { Profile } from "./models/Profile.js";
import { Experience } from "./models/Experience.js";
import { Project } from "./models/Project.js";
import { Skill } from "./models/Skill.js";
import { env } from "./config/env.js";

const PROFILE = {
  name: "Krishna Nand Vishwakarma",
  role: "Software Developer | MERN Stack Developer",
  about:
    "Computer Science Engineering graduate with hands-on experience across the MERN stack, a live client project, an ML-integrated web application and web development internship experience.",
  location: "Ghaziabad, India",
  email: "knand5105518@gmail.com",
  phone: "+91 6307911747",
  linkedin: "https://www.linkedin.com/in/krishna-nand-vishwakarma-b0561b2a2/",
  github: "https://github.com/knand5105518-wq",
};

const EXPERIENCES = [
  {
    company: "Datasoft Technology",
    position: "Software Developer",
    startDate: new Date("2025-10-01"),
    endDate: null,
    isCurrent: true,
    description:
      "Working on the BMS project: development, debugging, backend/API work, existing-module improvements and collaborative delivery.",
    technologies: ["BMS", "Node.js", "Express", "REST APIs", "Debugging"],
    order: 1,
  },
  {
    company: "Elevate Labs",
    position: "Web Development Intern",
    startDate: new Date("2025-08-01"),
    endDate: new Date("2025-09-30"),
    isCurrent: false,
    description:
      "Developed responsive frontend interfaces and backend features and worked on testing, debugging and application workflows.",
    technologies: ["HTML", "CSS", "JavaScript", "Node.js"],
    order: 2,
  },
];

const PROJECTS = [
  {
    name: "BMS — Datasoft Technology",
    description:
      "Current professional project: development, debugging, backend/API work and existing-module improvements.",
    technologies: ["BMS", "Backend", "API", "Debugging"],
    featured: true,
    order: 1,
  },
  {
    name: "Ashoka Homoeopathic",
    description: "Responsive client website with a complete development and deployment workflow.",
    technologies: ["HTML", "CSS", "JavaScript", "Bootstrap"],
    liveUrl: "https://ashokahomoeopathic.com/",
    featured: true,
    order: 2,
  },
  {
    name: "Fingerprint Blood Group Detection",
    description:
      "ML-integrated web application combining a web interface with a Python-based model workflow.",
    technologies: ["Python", "ML", "Node.js", "Express", "JWT"],
    liveUrl: "https://web-based-fingerprint-blood-group-0pfl.onrender.com",
    featured: false,
    order: 3,
  },
  {
    name: "Spotify Clone",
    description: "Full-stack music application with authentication, playlist management and search.",
    technologies: ["React.js", "Node.js", "Express", "MongoDB", "JWT"],
    featured: false,
    order: 4,
  },
];

const SKILLS = [
  ["React.js", "Frontend"], ["HTML5", "Frontend"], ["CSS3", "Frontend"],
  ["Bootstrap", "Frontend"], ["Tailwind CSS", "Frontend"],
  ["Node.js", "Backend"], ["Express.js", "Backend"], ["REST APIs", "Backend"],
  ["JWT", "Backend"], ["Flask", "Backend"], ["Nodemailer", "Backend"], ["Multer", "Backend"],
  ["MongoDB", "Database"], ["Mongoose", "Database"],
  ["JavaScript", "Programming"], ["TypeScript", "Programming"], ["Python", "Programming"],
  ["Git", "Tools"], ["GitHub", "Tools"], ["Postman", "Tools"], ["ImageKit", "Tools"],
];

/**
 * Idempotent seed: creates the admin account and starter content only when the
 * collections are empty, so it is safe to run on every boot.
 */
export async function seedDatabase({ verbose = true } = {}) {
  const log = (...args) => verbose && console.log(...args);
  const created = [];

  if ((await Admin.countDocuments()) === 0) {
    await Admin.create({
      name: "Krishna Nand Vishwakarma",
      email: env.seedAdminEmail,
      password: env.seedAdminPassword,
    });
    created.push(`admin (${env.seedAdminEmail})`);
  }

  if ((await Profile.countDocuments()) === 0) {
    await Profile.create(PROFILE);
    created.push("profile");
  }

  if ((await Experience.countDocuments()) === 0) {
    await Experience.insertMany(EXPERIENCES);
    created.push(`${EXPERIENCES.length} experiences`);
  }

  if ((await Project.countDocuments()) === 0) {
    await Project.insertMany(PROJECTS);
    created.push(`${PROJECTS.length} projects`);
  }

  if ((await Skill.countDocuments()) === 0) {
    await Skill.insertMany(
      SKILLS.map(([name, category], index) => ({ name, category, order: index }))
    );
    created.push(`${SKILLS.length} skills`);
  }

  log(created.length ? `Seeded: ${created.join(", ")}` : "Database already seeded — nothing to do.");
  return created;
}
