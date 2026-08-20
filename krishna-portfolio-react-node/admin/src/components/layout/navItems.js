import {
  LayoutDashboard,
  User,
  Briefcase,
  FolderKanban,
  Wrench,
  Mail,
  FileText,
  Settings,
} from "lucide-react";

export const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/experience", label: "Experience", icon: Briefcase },
  { to: "/projects", label: "Projects", icon: FolderKanban },
  { to: "/skills", label: "Skills", icon: Wrench },
  { to: "/messages", label: "Messages", icon: Mail, badge: "unread" },
  { to: "/resume", label: "Resume", icon: FileText },
  { to: "/settings", label: "Settings", icon: Settings },
];
