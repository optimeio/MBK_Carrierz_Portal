import BadgeCheck from "lucide-react/dist/esm/icons/badge-check";
import Building2 from "lucide-react/dist/esm/icons/building-2";
import CalendarClock from "lucide-react/dist/esm/icons/calendar-clock";
import Clock3 from "lucide-react/dist/esm/icons/clock-3";
import FileText from "lucide-react/dist/esm/icons/file-text";
import HandCoins from "lucide-react/dist/esm/icons/hand-coins";
import Home from "lucide-react/dist/esm/icons/home";
import MapPin from "lucide-react/dist/esm/icons/map-pin";
import Megaphone from "lucide-react/dist/esm/icons/megaphone";
import MessageSquareMore from "lucide-react/dist/esm/icons/message-square-more";
import ShieldCheck from "lucide-react/dist/esm/icons/shield-check";
import UserCog from "lucide-react/dist/esm/icons/user-cog";
import Users from "lucide-react/dist/esm/icons/users";

export const roleLinks = {
  SuperAdmin: [
    { label: "Dashboard", href: "/dashboard", icon: Home },
    { label: "Companies", href: "/dashboard/companies", icon: Building2 },
    { label: "Trainers", href: "/dashboard/trainers", icon: Users },
    { label: "Verify Documents", href: "/dashboard/documents", icon: BadgeCheck },
    { label: "Trainer Activity", href: "/dashboard/trainer-activity", icon: Clock3 },
    { label: "Overall Attendance", href: "/dashboard/attendance", icon: CalendarClock },
    { label: "City Management", href: "/dashboard/cities", icon: MapPin },
    { label: "Salary Management", href: "/dashboard/salary", icon: HandCoins },
    { label: "NDA", href: "/dashboard/nda", icon: ShieldCheck },
    { label: "User Account", href: "/dashboard/accounts", icon: UserCog },
  ],
  SPOCAdmin: [
    { label: "Dashboard", href: "/spoc/dashboard", icon: Home },
    { label: "Scheduler", href: "/spoc/schedule", icon: CalendarClock },
    { label: "Trainers", href: "/spoc/trainers", icon: Users },
    { label: "Check-In Verify", href: "/spoc/attendance", icon: BadgeCheck },
    { label: "Check-Out Status", href: "/spoc/geo-verification", icon: MapPin },
    { label: "Overall Attendance", href: "/spoc/overall-attendance", icon: Clock3 },
  ],
  CollegeAdmin: [
    { label: "Dashboard", href: "/spoc/dashboard", icon: Home },
    { label: "Scheduler", href: "/spoc/schedule", icon: CalendarClock },
    { label: "Trainers", href: "/spoc/trainers", icon: Users },
    { label: "Check-In Verify", href: "/spoc/attendance", icon: BadgeCheck },
    { label: "Check-Out Status", href: "/spoc/geo-verification", icon: MapPin },
    { label: "Overall Attendance", href: "/spoc/overall-attendance", icon: Clock3 },
  ],
  Trainer: [
    { label: "Dashboard", href: "/trainer/dashboard", icon: Home },
    { label: "Schedule", href: "/trainer/schedule", icon: CalendarClock },
  ],
};

export const chatLinksByRole = {
  SuperAdmin: [
    { label: "Broadcasts", href: "/chat", icon: Megaphone, tab: "broadcasts" },
    { label: "Groups", href: "/chat", icon: Users, tab: "groups" },
    { label: "Chats", href: "/chat", icon: MessageSquareMore, tab: "chats" },
  ],
  SPOCAdmin: [
    { label: "Groups", href: "/chat", icon: Users, tab: "groups" },
    { label: "Chats", href: "/chat", icon: MessageSquareMore, tab: "chats" },
    { label: "Broadcasts", href: "/chat", icon: Megaphone, tab: "broadcasts" },
  ],
  CollegeAdmin: [
    { label: "Groups", href: "/chat", icon: Users, tab: "groups" },
    { label: "Chats", href: "/chat", icon: MessageSquareMore, tab: "chats" },
    { label: "Broadcasts", href: "/chat", icon: Megaphone, tab: "broadcasts" },
  ],
  Trainer: [
    { label: "Chats", href: "/chat", icon: MessageSquareMore, tab: "chats" },
    { label: "Groups", href: "/chat", icon: Users, tab: "groups" },
    { label: "Broadcasts", href: "/chat", icon: Megaphone, tab: "broadcasts" },
  ],
};

export const homeLinksByRole = {
  SuperAdmin: "/dashboard",
  SPOCAdmin: "/spoc/dashboard",
  CollegeAdmin: "/spoc/dashboard",
  Trainer: "/trainer/dashboard",
};

export const complaintsLinksByRole = {
  SuperAdmin: "/dashboard/complaints",
  SPOCAdmin: "/spoc/complaints",
  CollegeAdmin: "/spoc/complaints",
  Trainer: "/trainer/complaints",
};

export const resolveSidebarRole = (role = "", pathname = "") => {
  const normalized = String(role || "").trim().toLowerCase();
  if (normalized === "superadmin" || normalized === "admin") return "SuperAdmin";
  if (normalized === "spocadmin" || normalized === "spoc" || normalized === "collegeadmin") {
    return normalized === "collegeadmin" ? "CollegeAdmin" : "SPOCAdmin";
  }
  if (normalized === "trainer") return "Trainer";
  if (pathname.startsWith("/spoc")) return "SPOCAdmin";
  if (pathname.startsWith("/trainer")) return "Trainer";
  return "SuperAdmin";
};

export const resolvePortalTitle = (activeRole, isChatActive) => {
  if (isChatActive) return "Chat Portal";
  if (activeRole === "SPOCAdmin") return "SPOC Portal";
  if (activeRole === "CollegeAdmin") return "College Portal";
  if (activeRole === "Trainer") return "Trainer Portal";
  return "Admin Portal";
};

export const resolveNavLinks = ({ activeRole, isChatActive }) =>
  isChatActive
    ? chatLinksByRole[activeRole] || chatLinksByRole.SuperAdmin
    : roleLinks[activeRole] || roleLinks.SuperAdmin;

export const sidebarRailIcons = {
  complaints: FileText,
  home: Home,
  logout: MessageSquareMore,
};
