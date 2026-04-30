import { findUserByCredentials } from "./auth.repository";
import type { AuthResult, LoginInput } from "./auth.types";

export async function login(input: LoginInput): Promise<AuthResult> {
  const user = await findUserByCredentials(input);

  if (!user) {
    throw new Error("Invalid credentials");
  }

  return {
    accessToken: "stub-access-token",
    refreshToken: "stub-refresh-token"
  };
}
