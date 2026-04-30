import type { AuthResult } from "./auth.types";

export function mapToAuthResponse(result: AuthResult) {
  return {
    accessToken: result.accessToken,
    refreshToken: result.refreshToken
  };
}
