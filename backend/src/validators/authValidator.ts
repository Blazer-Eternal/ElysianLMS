import { z } from "zod";

// Signup intent: "student" opens the account normally, "teacher" files an
// instructor application for admin review in the same request. admin is
// deliberately absent from the enum — a privilege escalation path through
// the public signup endpoint must not exist, not even as a dormant option.
// The account itself is ALWAYS created with the student role; the teacher
// role is only ever granted by an admin decision on the application.
//
// The two consent checkboxes on the final step are mandatory: the backend
// proves acceptance (terms_accepted_at) instead of trusting the client.
const applicationShape = z.object({
  headline: z.string().trim().min(3, "Add a short headline (at least 3 characters)").max(120),
  expertise: z.string().trim().min(3, "List your areas of expertise").max(255),
  qualifications: z
    .string()
    .trim()
    .min(20, "Describe your qualifications in at least 20 characters")
    .max(4000),
  note: z.string().trim().max(1000).nullable().optional(),
});

// Same shapes PATCH /user/me accepts: a signup may seed the optional
// profile fields, never anything the profile page could not set later.
const signupValidator = z
  .object({
    name: z.string().trim().min(1).max(100),
    email: z.email().max(255),
    password: z
      .string()
      .min(8)
      .max(72) // 72 = bcrypt's input limit
      .regex(
        /^(?=.*[A-Za-z])(?=.*\d)/,
        "Password must include at least one letter and one number"
      ),
    role: z.enum(["student", "teacher"]).default("student"),
    phone: z
      .string()
      .trim()
      .max(30)
      .regex(/^[+0-9][0-9\s().-]{4,29}$/, "Enter a valid phone number")
      .optional(),
    country: z.string().trim().min(1).max(80).optional(),
    preferredLanguage: z.string().trim().min(1).max(40).optional(),
    avatarUrl: z
      .string()
      .max(600_000)
      .refine(
        (value) => value.startsWith("data:image/") || /^https?:\/\//.test(value),
        { message: "Provide an image URL or an uploaded picture" }
      )
      .optional(),
    application: applicationShape.optional(),
    termsAccepted: z.boolean().refine((accepted) => accepted === true, {
      message: "Accept the Terms & Conditions and Privacy Policy to continue",
    }),
  })
  .refine((data) => data.role === "student" || !!data.application, {
    message: "A teaching application is required to sign up as a teacher",
    path: ["application"],
  });

const loginValidator = z.object({
  email: z.email(),
  password: z.string().min(1),
});

const changePasswordValidator = z
  .object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(8).max(72),
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from the current password",
    path: ["newPassword"],
  });

const refreshValidator = z.object({
  refreshToken: z.string().min(20).max(512),
});

const logoutValidator = z.object({
  // optional: logging out without a token is a client-side discard
  refreshToken: z.string().min(20).max(512).optional(),
});

const forgotPasswordValidator = z.object({
  email: z.email(),
});

const resetPasswordValidator = z.object({
  token: z.string().min(20).max(512),
  newPassword: z.string().min(8).max(72),
});

export {
  signupValidator,
  loginValidator,
  changePasswordValidator,
  refreshValidator,
  logoutValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
};