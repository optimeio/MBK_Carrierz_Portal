"use client";

import { useEffect, useState } from "react";
import mbkLogo from "@/assets/mbk_tech_cyan.png";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from 'next/navigation';

import { User, Lock } from "lucide-react";
import MSG91OTP from "@/features/auth/components/MSG91OTP";
import { API_BASE_URL } from "@/services/api";
import CaptchaBox from "@/components/common/CaptchaBox";
import CTAButton from "@/components/common/CTAButton";
import OptimizedImage from "@/components/common/OptimizedImage";
import {
  AUTH_ROLES,
  normalizeAuthRole,
  normalizeAuthUser,
  getDashboardRouteByRole,
  roleToLoginType,
} from "@/utils/authRoles";
import { prefetchPortalRoutes } from "@/utils/portalPrefetch";
import { warmPortalDataBundle } from "@/utils/portalDataPrefetch";

const Login = ({ specificRole, inModal = false, onSuccess }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [captcha, setCaptcha] = useState({ value: "", token: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [queryLoginType, setQueryLoginType] = useState("");
  const [queryRedirect, setQueryRedirect] = useState("");
  const { login, setAuthUser, currentUser, loading: authLoading } = useAuth();
  const router = useRouter();

  const resolvePostLoginRoute = (role, userEmail) => {
    if (
      queryRedirect &&
      queryRedirect.startsWith("/") &&
      !queryRedirect.startsWith("//") &&
      !["/login", "/signup", "/forgot-password", "/trainer-signup"].some(
        (route) => queryRedirect === route || queryRedirect.startsWith(`${route}/`),
      )
    ) {
      return queryRedirect;
    }

    return getDashboardRouteByRole(role, userEmail);
  };

  const navigateAfterLogin = async (route, role, email) => {
    prefetchPortalRoutes(router, role, email);
    try {
      await warmPortalDataBundle();
    } catch (error) {
      console.warn("Portal data warmup failed before navigation:", error);
    }
    router.replace(route);
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    setQueryLoginType(params.get("type") || "");
    setQueryRedirect(params.get("redirect") || "");
  }, []);

  useEffect(() => {
    if (authLoading || !currentUser) return;
    void navigateAfterLogin(
      resolvePostLoginRoute(currentUser.role, currentUser.email),
      currentUser.role,
      currentUser.email,
    );
  }, [authLoading, currentUser, queryRedirect, router]);

  // Determine login type
  let loginType = "trainer"; // Default
  if (specificRole) {
    loginType = roleToLoginType(specificRole);
  } else if (queryLoginType === "admin") {
    loginType = roleToLoginType(AUTH_ROLES.SUPER_ADMIN);
  } else if (queryLoginType === "spoc") {
    loginType = roleToLoginType(AUTH_ROLES.SPOC);
  } else if (queryLoginType === "trainer") {
    loginType = roleToLoginType(AUTH_ROLES.TRAINER);
  }
  const showGoogleSignIn =
    inModal || loginType === "trainer" || loginType === "admin";

  // Toggle between Email/Password and OTP Login
  const [useOtpLogin, setUseOtpLogin] = useState(false);

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      setError("");
      const { signInWithGoogle } = await import("@/services/firebase");
      const googleUser = await signInWithGoogle();

      // Backend exchange
      const response = await fetch(`${API_BASE_URL}/auth/google`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: googleUser.email,
          name: googleUser.displayName,
          googleId: googleUser.uid,
          photoURL: googleUser.photoURL,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Google Login failed");
      }

      // Success
      const normalizedUser = normalizeAuthUser(data.user);
      localStorage.setItem("accessToken", data.accessToken);
      setAuthUser({ ...normalizedUser, accessToken: data.accessToken });

      // Redirect
      await navigateAfterLogin(
        resolvePostLoginRoute(normalizedUser.role, normalizedUser.email),
        normalizedUser.role,
        normalizedUser.email,
      );
      onSuccess?.();
    } catch (err) {
      console.error("Google Login Error:", err);
      setError(err.message || "Failed to sign in with Google");
    } finally {
      setLoading(false);
    }
  };

  // --- THEME STYLES (Kept from original) ---
  const styles = {
    coNDAiner: {
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px",
      backgroundImage: "url('/dark-bg.png')",
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundRepeat: "no-repeat",
      backgroundAttachment: "fixed",
    },
    glassCard: {
      background: "rgba(255, 255, 255, 0.05)",
      backdropFilter: "blur(10px)",
      border: "2px solid rgba(0, 255, 255, 0.3)",
      borderRadius: "20px",
      padding: "40px",
      width: "100%",
      maxWidth: "450px",
      boxShadow: "0 0 15px rgba(0, 255, 255, 0.1)",
      color: "#ffffff",
    },
    title: {
      fontSize: inModal ? "1.6rem" : "2rem",
      fontWeight: "bold",
      marginBottom: "2rem",
      textAlign: "center",
      textTransform: "uppercase",
      letterSpacing: "1px",
      textShadow: "0 0 10px rgba(0, 255, 255, 0.5)",
      lineHeight: "1.2",
    },
    inputCoNDAiner: {
      marginBottom: "1.5rem",
      position: "relative",
    },
    label: {
      display: "block",
      marginBottom: "0.5rem",
      fontSize: "0.875rem",
      fontWeight: "500",
      color: "#e0e0e0",
    },
    input: {
      width: "100%",
      backgroundColor: "transparent",
      border: "none",
      borderBottom: "1px solid rgba(255, 255, 255, 0.5)",
      padding: "0.5rem 0.5rem 0.5rem 2rem",
      color: "white",
      fontSize: "1rem",
      transition: "all 0.3s ease",
      outline: "none",
    },
    icon: {
      position: "absolute",
      left: "0",
      top: "2.2rem",
      color: "rgba(255, 255, 255, 0.7)",
      height: "1.25rem",
      width: "1.25rem",
    },
    button: {
      width: "100%",
      padding: "0.75rem",
      backgroundColor: "transparent",
      border: "2px solid #00ffff",
      color: "#ffffff",
      fontWeight: "bold",
      textTransform: "uppercase",
      borderRadius: "5px",
      cursor: "pointer",
      transition: "all 0.3s ease",
      marginTop: "1rem",
      boxShadow: "0 0 10px rgba(0, 255, 255, 0.2)",
    },
    link: {
      color: "#00ffff",
      textDecoration: "none",
      fontSize: "0.875rem",
      transition: "color 0.3s ease",
      cursor: "pointer",
    },
  };

  if (inModal) {
    styles.coNDAiner = {
      minHeight: "auto",
      display: "block",
      padding: 0,
      background: "transparent",
    };
    styles.glassCard = {
      ...styles.glassCard,
      background:
        "linear-gradient(165deg, rgba(8, 30, 49, 0.98) 0%, rgba(7, 25, 41, 0.98) 100%)",
      border: "1px solid rgba(118, 168, 208, 0.45)",
      color: "#eaf4fd",
      maxWidth: "100%",
      borderRadius: "16px",
      padding: "28px",
      boxShadow: "none",
    };
    styles.label = {
      ...styles.label,
      color: "#d8eafb",
    };
    styles.input = {
      ...styles.input,
      border: "1px solid rgba(123, 170, 208, 0.44)",
      borderBottom: "1px solid rgba(123, 170, 208, 0.44)",
      borderRadius: "10px",
      backgroundColor: "rgba(9, 35, 55, 0.7)",
      color: "#f0f7ff",
      padding: "0.72rem 0.8rem 0.72rem 2.3rem",
    };
    styles.icon = {
      ...styles.icon,
      left: "0.7rem",
      top: "0.75rem",
      color: "#95c9f1",
    };
    styles.button = {
      ...styles.button,
      border: "1px solid rgba(122, 175, 217, 0.52)",
      borderRadius: "10px",
      backgroundColor: "rgba(13, 67, 102, 0.85)",
      boxShadow: "0 8px 14px rgba(5, 24, 40, 0.28)",
      textTransform: "none",
    };
  }

  const handleInputFocus = (e) =>
    (e.target.style.borderBottom = "1px solid #00ffff");
  const handleInputBlur = (e) =>
    (e.target.style.borderBottom = "1px solid rgba(255, 255, 255, 0.5)");
  const handleButtonEnter = (e) => {
    e.currentTarget.style.backgroundColor = "rgba(0, 255, 255, 0.1)";
    e.currentTarget.style.boxShadow = "0 0 20px rgba(0, 255, 255, 0.4)";
  };
  const handleButtonLeave = (e) => {
    e.currentTarget.style.backgroundColor = "transparent";
    e.currentTarget.style.boxShadow = "0 0 10px rgba(0, 255, 255, 0.2)";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError("");
      setLoading(true);

      // Auto-append domain if missing
      let loginEmail = email;
      if (!loginEmail.includes("@") && !loginEmail.includes("+")) {
        // Don't append if it looks like phone
        loginEmail = `${loginEmail}@mbkcarrierz.com`;
      }

      const userData = await login(
        loginEmail,
        password,
        captcha.value,
        captcha.token,
      );

      // Redirect based on role
      await navigateAfterLogin(
        resolvePostLoginRoute(userData.role, userData.email),
        userData.role,
        userData.email,
      );
      onSuccess?.();
    } catch (err) {
      console.error("Login Error:", err);
      setError(err.message || "Failed to log in");
    } finally {
      setLoading(false);
    }
  };
  const handleMsg91Success = async (result) => {
    console.log("MSG91 Login Success:", result);

    if (result.success && result.user && result.accessToken) {
      const normalizedUser = normalizeAuthUser(result.user);
      localStorage.setItem("accessToken", result.accessToken);
      localStorage.setItem("user", JSON.stringify(normalizedUser));
      setAuthUser({ ...normalizedUser, accessToken: result.accessToken });

      await navigateAfterLogin(
        resolvePostLoginRoute(normalizedUser.role, normalizedUser.email),
        normalizedUser.role,
        normalizedUser.email,
      );
      onSuccess?.();
    }
  };

  return (
    <div style={styles.coNDAiner}>
      <div style={styles.glassCard}>
        <div className="flex flex-col items-center mb-6">
          <OptimizedImage
            src={mbkLogo}
            alt="MBK Tech"
            width={60}
            height={60}
            priority={true}
            style={{ height: "60px", width: "auto", marginBottom: "1rem" }}
          />
          <h2 style={styles.title}>
            {loginType === "trainer" && (
              <>
                TRAINER
                <br />
                LOGIN
              </>
            )}
            {loginType === "spoc" && (
              <>
                SPOC ADMIN
                <br />
                LOGIN
              </>
            )}
            {loginType === "admin" && (
              <>
                SUPER ADMIN
                <br />
                CONSOLE
              </>
            )}
            {!["trainer", "spoc", "admin"].includes(
              loginType,
            ) && (
              <>
                SIGN IN
                <br />
                YOUR ACCOUNT
              </>
            )}
          </h2>
        </div>

        {error && (
          <div className="bg-red-500/20 border border-red-500 text-red-100 p-3 rounded mb-4 text-center">
            {error}
          </div>
        )}

        {useOtpLogin ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <MSG91OTP
              onSuccess={handleMsg91Success}
              onFailure={(err) =>
                setError(err.message || "OTP Verification Failed")
              }
            />
            <div className="mt-6 text-center">
              <button
                onClick={() => setUseOtpLogin(false)}
                style={{ ...styles.link, background: "none", border: "none" }}
              >
                Back to Password Login
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} autoComplete="off">
            <input
              type="text"
              name="fake_username"
              autoComplete="username"
              style={{ display: "none" }}
              tabIndex={-1}
              aria-hidden="true"
            />
            <input
              type="password"
              name="fake_password"
              autoComplete="new-password"
              style={{ display: "none" }}
              tabIndex={-1}
              aria-hidden="true"
            />
            <div style={styles.inputCoNDAiner}>
              <label style={styles.label}>Email or Username :</label>
              <div style={{ position: "relative" }}>
                <User style={{ ...styles.icon, top: "0.2rem" }} />
                <input
                  type="text"
                  name="login_email"
                  autoComplete="off"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={styles.input}
                  onFocus={handleInputFocus}
                  onBlur={handleInputBlur}
                  placeholder="Enter your email"
                  required
                />
              </div>
            </div>

            <div style={styles.inputCoNDAiner}>
              <label style={styles.label}>Password :</label>
              <div style={{ position: "relative" }}>
                <Lock style={{ ...styles.icon, top: "0.2rem" }} />
                <input
                  type="password"
                  name="login_password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={styles.input}
                  onFocus={handleInputFocus}
                  onBlur={handleInputBlur}
                  placeholder="Enter your password"
                  required
                />
              </div>
            </div>

            <CaptchaBox
              onChange={({ value, token }) => setCaptcha({ value, token })}
            />

            <div className="flex items-center justify-between mt-8 w-full">
              <CTAButton
                type="submit"
                loading={loading}
                disabled={loading}
                variant="primary"
                fullWidth
                style={styles.button}
              >
                LOGIN
              </CTAButton>
            </div>

            <div className="mt-6 text-center space-y-3">
              <div className="flex justify-between text-sm pt-4 border-t border-gray-100/10">
                {/* <Link href="/forgot-password" style={styles.link}>Forgot password?</Link> */}
                {/* <Link href="/signup" style={{ ...styles.link, fontWeight: 'bold' }}>Sign Up</Link> */}
              </div>

              {showGoogleSignIn && (
                <div className="mt-4 pt-4 border-t border-gray-100/10">
                  <CTAButton
                    type="button"
                    onClick={handleGoogleSignIn}
                    loading={loading}
                    disabled={loading}
                    variant="secondary"
                    fullWidth
                    className="w-full bg-white text-gray-700 font-semibold py-2 px-4 rounded-md shadow hover:shadow-md transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                    style={{ transition: "all 0.3s ease" }}
                    icon={
                      <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path
                          fill="#4285F4"
                          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.84z"
                        />
                        <path
                          fill="#EA4335"
                          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                        />
                      </svg>
                    }
                  >
                    Sign in with Google
                  </CTAButton>
                </div>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Login;
