import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/page";
import { StudentHome } from "@/features/home/student-home";

export const metadata: Metadata = {
  title: "Home",
};

/**
 * Post-login landing for students: their own desk, not the analytics
 * dashboard. Role routing for teachers and admins still points at
 * /dashboard from the login page.
 */
export default function HomePage() {
  return (
    <PageContainer>
      <StudentHome />
    </PageContainer>
  );
}
