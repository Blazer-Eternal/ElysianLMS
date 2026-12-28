"use client";

import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/features/auth/auth-provider";
import { updateProfile } from "@/features/auth/auth-service";
import { useProfile } from "@/features/profile/queries";
import { ApiError } from "@/types/api";
import { Button, ButtonBlock } from "@/components/ui/button";
import { Input, Textarea, CONTROL_CLASSES } from "@/components/ui/field";
import { FormAlert, Spinner } from "@/components/ui/primitives";
import { Monogram } from "@/components/layout/user-menu";
import { cn } from "@/lib/utils";

const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80, "Keep it under 80 characters"),
  headline: z.string().trim().max(120, "Keep it under 120 characters").optional(),
  bio: z.string().trim().max(2000, "Keep it under 2000 characters").optional(),
  phone: z
    .string()
    .trim()
    .regex(/^[+0-9][0-9\s().-]{4,29}$/, "Enter a valid phone number")
    .optional()
    .or(z.literal("")),
  country: z.string().trim().max(80, "Keep it under 80 characters").optional(),
  preferredLanguage: z.string().trim().max(40, "Keep it under 40 characters").optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

/** Languages offered as quick picks; free text still allowed via "Other". */
const LANGUAGE_OPTIONS = [
  "English",
  "Nepali",
  "Hindi",
  "Spanish",
  "French",
  "German",
  "Arabic",
  "Chinese",
  "Japanese",
  "Portuguese",
  "Russian",
];

/**
 * Post-registration profile editing: name, headline, bio, picture and the
 * three detail fields (phone, country, preferred language). The picture is
 * down-scaled in the browser to a JPEG data URL (max 512px, ~120 KB), so
 * uploads need no file endpoint and the column never holds a raw blob.
 */
export function ProfileForm() {
  const { user, updateUser } = useAuth();
  const profile = useProfile();
  const [saved, setSaved] = useState(false);
  const [alert, setAlert] = useState("");
  const [avatarError, setAvatarError] = useState("");
  const [avatarUploading, setAvatarUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      headline: "",
      bio: "",
      phone: "",
      country: "",
      preferredLanguage: "",
    },
  });

  // useWatch (not watch): a proper hook subscription, safe under React
  // Compiler. Only the two live character counters need these.
  const headline = useWatch({ control, name: "headline" }) ?? "";
  const country = useWatch({ control, name: "country" }) ?? "";

  // Hydrate once the real profile lands (the stored session is thinner).
  useEffect(() => {
    if (!profile.data) return;
    reset({
      name: profile.data.name,
      headline: profile.data.headline ?? "",
      bio: profile.data.bio ?? "",
      phone: profile.data.phone ?? "",
      country: profile.data.country ?? "",
      preferredLanguage: profile.data.preferredLanguage ?? "",
    });
  }, [profile.data, reset]);

  if (profile.isLoading) {
    return (
      <div className="flex min-h-72 items-center justify-center">
        <Spinner label="Loading profile" />
      </div>
    );
  }

  const onSubmit = handleSubmit(async (values) => {
    setAlert("");
    setSaved(false);
    try {
      await updateProfile({
        name: values.name,
        headline: values.headline?.trim() || null,
        bio: values.bio?.trim() || null,
        phone: values.phone?.trim() || null,
        country: values.country?.trim() || null,
        preferredLanguage: values.preferredLanguage?.trim() || null,
      });
      // Keep the header/session copy in step with the saved record.
      updateUser({ name: values.name });
      setSaved(true);
    } catch (error) {
      if (error instanceof ApiError) {
        setAlert(error.fieldErrors.name ?? error.message);
        return;
      }
      setAlert("Could not reach the server. Check your connection and try again.");
    }
  });

  const onPickPicture = async (file: File | undefined) => {
    if (!file) return;
    setAvatarError("");
    setSaved(false);

    if (!file.type.startsWith("image/")) {
      setAvatarError("Pick an image file.");
      return;
    }

    setAvatarUploading(true);
    try {
      const dataUrl = await downscaleToDataUrl(file, 512, 0.82);
      if (dataUrl.length > 600_000) {
        setAvatarError("That picture is too large after compression. Try a smaller file.");
        return;
      }
      await updateProfile({ avatarUrl: dataUrl });
      await profile.refetch();
      setSaved(true);
    } catch (error) {
      setAvatarError(
        error instanceof ApiError ? error.message : "Could not upload the picture."
      );
    } finally {
      setAvatarUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const removePicture = async () => {
    setAvatarError("");
    try {
      await updateProfile({ avatarUrl: null });
      await profile.refetch();
      setSaved(true);
    } catch (error) {
      setAvatarError(error instanceof ApiError ? error.message : "Could not remove the picture.");
    }
  };

  const currentAvatar = profile.data?.avatarUrl ?? null;
  const knownLanguage =
    profile.data?.preferredLanguage &&
    LANGUAGE_OPTIONS.includes(profile.data.preferredLanguage);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      {/* Editable form */}
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-1">
        <FormAlert message={alert} />
        {saved && !alert ? (
          <p
            role="status"
            className="mb-2 rounded-(--radius-control) border border-pine/35 bg-pine-soft px-4 py-2.5 text-sm text-pine"
          >
            Profile saved.
          </p>
        ) : null}

        <Input
          label="Full name"
          required
          autoComplete="name"
          error={errors.name?.message}
          hint="Shown on your reviews and certificates."
          {...register("name")}
        />

        <Input
          label="Headline"
          placeholder="e.g. Backend engineer learning system design"
          error={errors.headline?.message}
          hint={`${120 - (headline?.length ?? 0)} characters left`}
          {...register("headline")}
        />

        <Textarea
          label="Bio"
          rows={4}
          placeholder="A short paragraph about what you are learning or teaching."
          error={errors.bio?.message}
          {...register("bio")}
        />

        <div className="mt-2 border-t border-line pt-4">
          <p className="label pb-3">Details</p>
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Input
              label="Phone"
              type="tel"
              autoComplete="tel"
              placeholder="+977 9800000000"
              error={errors.phone?.message}
              hint="Optional."
              {...register("phone")}
            />
            <Input
              label="Country"
              autoComplete="country-name"
              placeholder="e.g. Nepal"
              error={errors.country?.message}
              hint={`${80 - (country?.length ?? 0)} characters left`}
              {...register("country")}
            />
          </div>

          <div className="mt-1">
            <label htmlFor="preferredLanguage" className="text-sm font-medium text-ink">
              Preferred language
            </label>
            <select
              id="preferredLanguage"
              className={cn(CONTROL_CLASSES, "mt-1.5")}
              {...register("preferredLanguage")}
            >
              {!knownLanguage && profile.data?.preferredLanguage ? (
                <option value={profile.data.preferredLanguage}>
                  {profile.data.preferredLanguage}
                </option>
              ) : null}
              <option value="">No preference</option>
              {LANGUAGE_OPTIONS.map((language) => (
                <option key={language} value={language}>
                  {language}
                </option>
              ))}
            </select>
            <div className="min-h-5">
              {errors.preferredLanguage ? (
                <p role="alert" className="text-[13px] leading-5 text-clay">
                  {errors.preferredLanguage.message}
                </p>
              ) : (
                <p className="text-[13px] leading-5 text-ink-muted">
                  Used to order catalogs and notifications when we localize.
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-2 flex items-center gap-3">
          <ButtonBlock
            type="submit"
            loading={isSubmitting}
            disabled={!isDirty && !saved}
            className="max-w-56"
          >
            Save changes
          </ButtonBlock>
          {isDirty && !isSubmitting ? (
            <Button variant="quiet" onClick={() => reset()}>
              Reset
            </Button>
          ) : null}
        </div>
      </form>

      {/* Picture + record */}
      <div className="flex flex-col gap-6">
        <div className="rounded-card border border-line bg-surface p-5 sm:p-6">
          <p className="label pb-3">Profile picture</p>
          <div className="flex items-center gap-4">
            {currentAvatar ? (
              <img
                src={currentAvatar}
                alt=""
                aria-hidden
                className="size-20 shrink-0 rounded-full border border-line object-cover"
              />
            ) : (
              <Monogram name={user?.name ?? profile.data?.name ?? ""} size={80} />
            )}
            <div className="min-w-0">
              <p className="text-sm leading-6 text-ink-muted">
                JPG or PNG, resized to 512px in your browser before upload.
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  iconStart="pencil"
                  loading={avatarUploading}
                  onClick={() => fileRef.current?.click()}
                >
                  {currentAvatar ? "Replace" : "Upload"}
                </Button>
                {currentAvatar ? (
                  <Button size="sm" variant="quiet" onClick={() => void removePicture()}>
                    Remove
                  </Button>
                ) : null}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) => void onPickPicture(event.target.files?.[0])}
              />
              {avatarError ? (
                <p role="alert" className="mt-2 text-[13px] leading-5 text-clay">
                  {avatarError}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="rounded-card border border-line bg-surface p-5 sm:p-6">
          <p className="label pb-3">Record</p>
          <dl className="flex flex-col">
            {[
              ["Email", profile.data?.email ?? user?.email ?? ""],
              ["Role", profile.data?.role ?? user?.role ?? ""],
              [
                "Member since",
                profile.data ? new Date(profile.data.createdAt).toLocaleDateString() : "",
              ],
              [
                "Email status",
                profile.data?.emailVerified ? "Verified" : "Not verified",
              ],
            ].map(([term, value], index) => (
              <div
                key={term}
                className={cn(
                  "flex items-baseline justify-between gap-6 py-2.5",
                  index > 0 && "border-t border-line"
                )}
              >
                <dt className="label">{term}</dt>
                <dd className="truncate text-right text-sm text-ink">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 border-t border-line pt-3 text-[13px] leading-5 text-ink-muted">
            Email and role change through their own paths: email from support,
            role from an admin.
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Draw the picked file into a canvas at `max` px on the longest side and
 * export it as a JPEG data URL. Keeps uploads small enough for the 600 KB
 * column cap without a server-side image pipeline.
 */
function downscaleToDataUrl(file: File, max: number, quality: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = Math.min(1, max / Math.max(image.width, image.height));
      const width = Math.max(1, Math.round(image.width * scale));
      const height = Math.max(1, Math.round(image.height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) {
        reject(new Error("Canvas unavailable"));
        return;
      }
      context.drawImage(image, 0, 0, width, height);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("That file could not be read as an image."));
    };

    image.src = objectUrl;
  });
}
