import type { LoginInput } from "./auth.types";

export async function findUserByCredentials(input: LoginInput) {
  return Promise.resolve({ id: "1", email: input.email, role: "admin" as const });
}
