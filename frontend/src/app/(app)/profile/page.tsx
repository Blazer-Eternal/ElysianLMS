"use client";

import { useAuth } from "@/features/auth/auth-provider";
import { PageContainer, PageHeader } from "@/components/layout/page";
import { ProfileForm } from "@/features/profile/profile-form";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/primitives";

/**
 * Identity page. Editable since the backend grew PATCH /user/me: name,
 * headline, bio, picture and the post-registration detail fields all save
 * here; email and role deliberately stay on their own paths.
 */
export default function ProfilePage() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Account"
        title="Profile"
        description="Who you are on Elysian. These details appear on your reviews, certificates and instructor profile."
        actions={
          <span className="flex items-center gap-2">
            <Badge tone={user.role === "admin" ? "info" : "positive"}>{user.role}</Badge>
            <span className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
              id {user.id}
            </span>
          </span>
        }
      />

      <div className="mt-8">
        <ProfileForm />
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <Card>
          <CardHeader title="Need a different change?" />
          <div className="px-5 py-5 sm:px-6">
            <p className="text-sm leading-6 text-ink-muted">
              Email addresses and roles are corrected by an administrator so
              the audit trail stays honest. Passwords change from Settings.
            </p>
            <ButtonLink
              href="/settings"
              variant="secondary"
              size="sm"
              iconEnd="arrow-right"
              className="mt-4"
            >
              Open Settings
            </ButtonLink>
          </div>
        </Card>

        <Card>
          <CardHeader title="Sessions" />
          <div className="px-5 py-5 sm:px-6">
            <p className="text-sm leading-6 text-ink-muted">
              Access tokens last 15 minutes and renew silently while you
              work. Changing your password signs every session out, and
              signing out ends this one immediately.
            </p>
          </div>
        </Card>
      </div>
    </PageContainer>
  );
}
