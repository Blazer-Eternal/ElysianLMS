/** Mirrors of the learning-workflow payloads (bookmarks, notes, notifications, certificates, search). */

import type { Pagination } from "@/types/course";

export interface Bookmark {
  id: number;
  lessonId: number;
  lessonTitle: string;
  sectionId: number;
  sectionTitle: string;
  courseId: number;
  courseTitle: string;
  createdAt: string;
}

export interface LessonNote {
  id: number;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export type NotificationType =
  | "enrollment"
  | "order"
  | "course"
  | "review"
  | "certificate"
  | "announcement";

export interface NotificationItem {
  id: number;
  type: NotificationType;
  title: string;
  body: string | null;
  link: string | null;
  readAt: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationPage {
  notifications: NotificationItem[];
  unreadCount: number;
  pagination: Pagination;
}

export interface Certificate {
  id: number;
  code: string;
  courseId: number;
  courseTitle: string;
  issuedAt: string;
}

/** Public payload of GET /certificate/verify/:code — no email exposure. */
export interface CertificateVerification {
  code: string;
  issuedAt: string;
  studentName: string;
  courseTitle: string;
  courseId: number;
  instructorName: string;
}

export interface SearchCourseHit {
  id: number;
  title: string;
  price: number;
  thumbnailUrl: string | null;
  teacherName: string;
  categoryName: string | null;
}

export interface SearchInstructorHit {
  id: number;
  name: string;
  courseCount: number;
}

export interface SearchCategoryHit {
  id: number;
  name: string;
  slug: string;
}

export interface SearchResults {
  courses: SearchCourseHit[];
  instructors: SearchInstructorHit[];
  categories: SearchCategoryHit[];
}
