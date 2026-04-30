export const AUTH_ROLES = {
  SUPER_ADMIN: "SuperAdmin",
  SPOC: "SPOCAdmin",
  TRAINER: "Trainer",
};

const normalizeToken = (value = "") =>
  String(value).trim().toLowerCase().replace(/[\s_-]+/g, "");

const inferRoleFromEmail = (email = "") => {
  const token = normalizeToken(email.split("@")[0] || email);
  if (!token) return null;
  if (token.includes("superadmin") || token.startsWith("super")) return AUTH_ROLES.SUPER_ADMIN;
  if (token.includes("spoc")) return AUTH_ROLES.SPOC;
  if (token.includes("trainer")) return AUTH_ROLES.TRAINER;
  return null;
};

export const normalizeAuthRole = (role, email = "") => {
  const token = normalizeToken(role);

  if (token.includes("superadmin")) return AUTH_ROLES.SUPER_ADMIN;
  if (token.includes("spocadmin") || token === "spoc") return AUTH_ROLES.SPOC;
  if (token.includes("trainer")) return AUTH_ROLES.TRAINER;

  // Legacy/system mappings into the 3-role model.
  if (token.includes("collegeadmin") || token.includes("companyadmin")) return AUTH_ROLES.SPOC;
  if (token.includes("accountant") || token === "admin") return AUTH_ROLES.SUPER_ADMIN;

  const inferred = inferRoleFromEmail(email);
  return inferred || AUTH_ROLES.TRAINER;
};

export const normalizeAuthUser = (user) => {
  if (!user || typeof user !== "object") return user;
  const email = user.email || user.mail || "";
  const roleCandidate =
    user.role ||
    user.portalRole ||
    user.portal_role ||
    user.portalRoleLabel ||
    user.roleLabel ||
    "";
  return {
    ...user,
    role: normalizeAuthRole(roleCandidate, email),
  };
};

export const isTrainerRole = (role, email = "") =>
  normalizeAuthRole(role, email) === AUTH_ROLES.TRAINER;

export const getDashboardRouteByRole = (role, email = "") => {
  const normalized = normalizeAuthRole(role, email);
  if (normalized === AUTH_ROLES.TRAINER) return "/trainer/dashboard";
  if (normalized === AUTH_ROLES.SPOC) return "/spoc/dashboard";
  return "/dashboard";
};

export const roleToLoginType = (role, email = "") => {
  const normalized = normalizeAuthRole(role, email);
  if (normalized === AUTH_ROLES.SUPER_ADMIN) return "admin";
  if (normalized === AUTH_ROLES.SPOC) return "spoc";
  return "trainer";
};

