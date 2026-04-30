import type { LoginInput } from "./auth.types";

export function parseLoginInput(input: unknown): LoginInput {
  const data = input as Partial<LoginInput>;

  if (!data?.email || !data?.password) {
    throw new Error("Invalid login payload");
  }

  return {
    email: data.email,
    password: data.password
  };
}
