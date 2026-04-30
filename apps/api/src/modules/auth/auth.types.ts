export type LoginInput = {
  email: string;
  password: string;
};

export type AuthResult = {
  accessToken: string;
  refreshToken: string;
};
