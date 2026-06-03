import { api } from "@/services/api";

/**
 * Check trainer email status before OTP
 */
export const checkTrainerEmail = (data) =>
  api.post("/trainers/check-email", data);

/**
 * Trainer Registration - Step 1: email + password, sends OTP to that email only
 */
export const registrationInit = (data) =>
  api.post("/auth/register/trainer", data);

export const registerStudent = (data) =>
  api.post("/auth/register/student", data);

export const registerCompany = (data) =>
  api.post("/auth/register/company", data);

/**
 * Verify Trainer Registration OTP
 */
export const verifyOtp = (data) =>
  api.post("/auth/register/trainer/verify-otp", data);

/**
 * Legacy Registration Step 1
 */
export const registrationStep1 = (data) =>
  api.post("/auth/trainer-registration-step1", data);

/**
 * Register a new trainer (Legacy)
 */
export const signupTrainer = (data) => api.post("/auth/signup", data);
