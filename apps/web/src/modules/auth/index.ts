export type AuthUser = {
  id: string;
  email: string;
  role: "admin" | "spoc" | "trainer";
};
