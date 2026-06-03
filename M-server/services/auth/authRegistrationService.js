const crypto = require("crypto");
const User = require("../../models/User");
const Trainer = require("../../models/Trainer");
const Company = require("../../models/Company");
const Notification = require("../../models/Notification");
const {
  sendTrainerRegistrationNotificationEmail,
} = require("../../utils/emailService");
const {
  OTP_PURPOSE,
  normalizeEmail,
  hashOtp,
  sendEmailOtp,
  verifyEmailOtp,
} = require("./authEmailOtpService");
const {
  createRegistrationStepToken,
  issueAuthSession,
  toPublicUser,
} = require("./authTokenService");
const { normalizeRoleValue } = require("./authRoles");

const PASSWORD_MIN_LENGTH = 6;

const createSystemGeneratedPassword = () =>
  `MBK#${crypto.randomBytes(24).toString("hex")}`;

const assertPassword = (password) => {
  const value = String(password || "");
  if (value.length < PASSWORD_MIN_LENGTH) {
    const err = new Error(
      `Password must be at least ${PASSWORD_MIN_LENGTH} characters`,
    );
    err.statusCode = 400;
    throw err;
  }
  return value;
};

const assertNewEmail = async (email) => {
  const normalizedEmail = normalizeEmail(email);
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    const err = new Error("An account with this email already exists");
    err.statusCode = 400;
    throw err;
  }
  return normalizedEmail;
};

const registerStudent = async ({
  name,
  email,
  password,
  phone = "",
  college = "",
  course = "",
  res,
  ipAddress,
}) => {
  const normalizedEmail = await assertNewEmail(email);
  assertPassword(password);

  const user = await User.create({
    name: String(name || "").trim(),
    email: normalizedEmail,
    password,
    role: "Student",
    phone: String(phone || "").trim(),
    phoneNumber: String(phone || "").trim(),
    collegeName: String(college || "").trim(),
    courseName: String(course || "").trim(),
    isActive: true,
    accountStatus: "active",
    emailVerified: true,
    isEmailVerified: true,
  });

  const session = await issueAuthSession({ user, res, ipAddress });

  return {
    success: true,
    message: "Student account created successfully",
    ...session,
  };
};

const registerCompany = async ({
  name,
  email,
  password,
  companyName = "",
  address = "",
  phone = "",
  website = "",
  res,
  ipAddress,
}) => {
  const normalizedEmail = await assertNewEmail(email);
  assertPassword(password);

  const displayName = String(companyName || name || "").trim();

  const user = await User.create({
    name: displayName,
    email: normalizedEmail,
    password,
    role: "CompanyAdmin",
    phone: String(phone || "").trim(),
    phoneNumber: String(phone || "").trim(),
    isActive: true,
    accountStatus: "active",
    emailVerified: true,
    isEmailVerified: true,
  });

  await Company.create({
    userId: user._id,
    name: displayName,
    address: String(address || "").trim(),
    phone: String(phone || "").trim(),
    email: normalizedEmail,
    website: String(website || "").trim(),
    isVerified: false,
  });

  const session = await issueAuthSession({ user, res, ipAddress });

  return {
    success: true,
    message: "Company account created successfully",
    ...session,
  };
};

const initTrainerRegistration = async ({
  email,
  password,
  ipAddress,
  buildTrainerRegistrationState,
}) => {
  const normalizedEmail = normalizeEmail(email);
  if (!normalizedEmail) {
    const err = new Error("Email is required");
    err.statusCode = 400;
    throw err;
  }

  let user = await User.findOne({ email: normalizedEmail });
  let trainer = await Trainer.findOne({ email: normalizedEmail });

  const registrationState = trainer
    ? await buildTrainerRegistrationState(trainer)
    : null;
  const registrationStep =
    registrationState?.currentStep || trainer?.registrationStep || 1;

  const normalizedRole = String(user?.role || "").toLowerCase();
  if (
    user &&
    normalizedRole &&
    normalizedRole !== "trainer" &&
    !normalizedRole.includes("trainer")
  ) {
    const err = new Error(
      "This email is already registered with a different account type",
    );
    err.statusCode = 400;
    throw err;
  }

  const passwordValue = password ? assertPassword(password) : null;

  if (user) {
    if (passwordValue) {
      user.password = passwordValue;
    } else if (!user.password) {
      user.password = createSystemGeneratedPassword();
    }
    user.emailVerified = false;
    user.isEmailVerified = false;
    user.role = "Trainer";
    if (user.accountStatus !== "active") {
      user.accountStatus = "pending";
    }
    await user.save();
  } else {
    user = await User.create({
      email: normalizedEmail,
      password: passwordValue || createSystemGeneratedPassword(),
      role: "Trainer",
      accountStatus: "pending",
      emailVerified: false,
      isEmailVerified: false,
      name: "Pending Trainer",
    });
  }

  trainer = await Trainer.findOneAndUpdate(
    { email: normalizedEmail },
    {
      $setOnInsert: {
        email: normalizedEmail,
        status: "PENDING",
        registrationStep: 1,
      },
      $set: {
        emailVerified: false,
        userId: user._id,
        registrationStatus:
          registrationState?.registrationStatus === "under_review"
            ? "under_review"
            : "pending",
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  const otpResult = await sendEmailOtp({
    email: normalizedEmail,
    purpose: OTP_PURPOSE.TRAINER_REGISTRATION,
    recipientName: user.name || "Trainer Candidate",
    ipAddress,
  });

  user.emailOtp = null;
  user.emailOtpExpires = otpResult.expiresAt;
  await user.save();

  return {
    success: true,
    message:
      trainer && registrationStep > 1
        ? "OTP sent to continue your registration."
        : "OTP sent to your email address.",
    email: normalizedEmail,
    registrationStep: trainer?.registrationStep || 1,
    canResume: Boolean(trainer && registrationStep > 1),
    deliveryMode: otpResult.deliveryMode,
    ...(otpResult.debugOtp ? { debugOtp: otpResult.debugOtp } : {}),
  };
};

const verifyTrainerRegistrationOtp = async ({
  email,
  otp,
  buildTrainerRegistrationState,
}) => {
  const normalizedEmail = normalizeEmail(email);
  const user = await User.findOne({ email: normalizedEmail });

  if (!user) {
    const err = new Error("Invalid or expired OTP");
    err.statusCode = 400;
    throw err;
  }

  try {
    await verifyEmailOtp({
      email: normalizedEmail,
      otp,
      purpose: OTP_PURPOSE.TRAINER_REGISTRATION,
    });
  } catch (hashedError) {
    // Backward compatibility with legacy plain OTP on User document
    const legacyMatch = await User.findOne({
      email: normalizedEmail,
      emailOtp: String(otp || "").trim(),
      emailOtpExpires: { $gt: Date.now() },
    });
    if (!legacyMatch) {
      throw hashedError;
    }
  }

  user.emailVerified = true;
  user.isEmailVerified = true;
  user.emailOtp = null;
  user.emailOtpExpires = null;
  await user.save();

  let trainer = await Trainer.findOne({ email: normalizedEmail });
  let currentStep = 2;

  if (trainer) {
    const registrationState = await buildTrainerRegistrationState(trainer);
    currentStep = Math.max(registrationState.currentStep || 1, 2);
    trainer.emailVerified = true;
    trainer.registrationStep = currentStep;
    trainer.registrationStatus = registrationState.registrationStatus;
    trainer.documentStatus = registrationState.workflow?.documentStatus;
    await trainer.save();
  } else {
    trainer = await Trainer.create({
      email: normalizedEmail,
      userId: user._id,
      emailVerified: true,
      status: "PENDING",
      registrationStep: 2,
      registrationStatus: "pending",
    });
    currentStep = trainer.registrationStep;
  }

  const tempToken = createRegistrationStepToken(user, currentStep);

  return {
    success: true,
    message: "Email verified successfully. You may continue registration.",
    tempToken,
    currentStep,
    user: toPublicUser(user),
  };
};

const registerWithRole = async (payload, res, ipAddress) => {
  const role = normalizeRoleValue(payload.role || "Trainer");

  if (role === "Student") {
    return registerStudent({ ...payload, res, ipAddress });
  }
  if (role === "CompanyAdmin") {
    return registerCompany({ ...payload, res, ipAddress });
  }

  const err = new Error(
    "Trainer registration requires email OTP verification. Use /auth/register/trainer or /auth/trainer-reg-init.",
  );
  err.statusCode = 400;
  throw err;
};

const notifyAdminsOfTrainerSignup = async ({ name, email, phone, city }) => {
  try {
    const superAdmins = await User.find({ role: "SuperAdmin" });
    if (!superAdmins.length) return;

    const notifications = superAdmins.map((admin) => ({
      userId: admin._id,
      title: "New Trainer Registration",
      message: `New trainer ${name} has signed up and is awaiting approval.`,
      type: "info",
      link: "/dashboard/trainers",
    }));
    await Notification.insertMany(notifications);

    const superAdminEmails = superAdmins.map((admin) => admin.email).filter(Boolean);
    await sendTrainerRegistrationNotificationEmail(superAdminEmails, {
      name,
      email,
      phone: phone || "N/A",
      city: city || "N/A",
    });
  } catch (error) {
    console.error("[AUTH] Failed to notify admins of trainer signup:", error);
  }
};

module.exports = {
  PASSWORD_MIN_LENGTH,
  registerStudent,
  registerCompany,
  initTrainerRegistration,
  verifyTrainerRegistrationOtp,
  registerWithRole,
  notifyAdminsOfTrainerSignup,
  normalizeEmail,
  hashOtp,
};
