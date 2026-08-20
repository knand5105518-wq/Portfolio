import { Project } from "../models/Project.js";
import { Skill } from "../models/Skill.js";
import { Experience } from "../models/Experience.js";
import { Message } from "../models/Message.js";
import { Resume } from "../models/Resume.js";
import { Profile } from "../models/Profile.js";
import { asyncHandler } from "../utils/ApiError.js";

/** Total months of professional experience across all recorded roles. */
function totalMonths(roles) {
  return roles.reduce((sum, role) => {
    const end = role.isCurrent || !role.endDate ? new Date() : role.endDate;
    const months =
      (end.getFullYear() - role.startDate.getFullYear()) * 12 +
      (end.getMonth() - role.startDate.getMonth());
    return sum + Math.max(months, 0);
  }, 0);
}

export const getStats = asyncHandler(async (req, res) => {
  const [projects, skills, experiences, totalMessages, unreadMessages, resume, profile] =
    await Promise.all([
      Project.find().sort({ featured: -1, createdAt: -1 }),
      Skill.find(),
      Experience.find().sort({ isCurrent: -1, startDate: -1 }),
      Message.countDocuments(),
      Message.countDocuments({ isRead: false }),
      Resume.findOne().sort({ createdAt: -1 }),
      Profile.getSingleton(),
    ]);

  const months = totalMonths(experiences);
  const skillsByCategory = skills.reduce((acc, skill) => {
    acc[skill.category] = (acc[skill.category] || 0) + 1;
    return acc;
  }, {});

  res.json({
    success: true,
    data: {
      totals: {
        projects: projects.length,
        featuredProjects: projects.filter((p) => p.featured).length,
        skills: skills.length,
        experiences: experiences.length,
        experienceMonths: months,
        experienceLabel:
          months >= 12
            ? `${Math.floor(months / 12)}y ${months % 12}m`
            : `${months} month${months === 1 ? "" : "s"}`,
        messages: totalMessages,
        unreadMessages,
      },
      skillsByCategory,
      recentProjects: projects.slice(0, 5),
      recentMessages: await Message.find().sort({ createdAt: -1 }).limit(5),
      currentRole: experiences.find((e) => e.isCurrent) || experiences[0] || null,
      resume: resume ? { url: resume.url, originalName: resume.originalName, uploadedAt: resume.uploadedAt } : null,
      profile: { name: profile.name, role: profile.role, photo: profile.photo },
    },
  });
});
