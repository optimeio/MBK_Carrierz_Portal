import { api } from "@/services/api";

/**
 * Check trainer email status before OTP
 */
export const checkTrainerEmail = (data) =>
  api.post("/trainers/check-email", data);

/**
 * Trainer Registration - Step 1: Initialize email OTP
 */
export const registrationInit = (data) =>
  api.post("/auth/trainer-reg-init", data);

/**
 * Verify Trainer Registration OTP
 */
export const verifyOtp = (data) =>
  api.post("/auth/verify-registration-otp", data);

/**
 * Legacy Registration Step 1
 */
export const registrationStep1 = (data) =>
  api.post("/auth/trainer-registration-step1", data);

/**
 * Register a new trainer (Legacy)
 */
export const signupTrainer = (data) => api.post("/auth/signup", data);
