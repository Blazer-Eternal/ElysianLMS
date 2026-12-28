/** Instructor application payloads (POST/GET /instructor-application). */

export type ApplicationStatus = "pending" | "approved" | "rejected";

export interface InstructorApplication {
  id: number;
  headline: string;
  expertise: string;
  qualifications: string;
  note: string | null;
  status: ApplicationStatus;
  reviewNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
  applicant?: {
    id: number;
    name: string;
    email: string;
    role: string;
    avatarUrl: string | null;
  };
  reviewer?: { id: number; name: string };
}

/** GET /instructor-application (admin queue). */
export interface ApplicationQueue {
  items: InstructorApplication[];
  total: number;
  page: number;
  limit: number;
}
