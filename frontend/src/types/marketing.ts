/** Mirrors of the public marketing endpoints (GET /api/public/*). */

export interface PlatformStats {
  students: number;
  instructors: number;
  courses: number;
  lessons: number;
  enrollments: number;
  completions: number;
  reviews: number;
  categories: number;
}

export interface PublicInstructor {
  id: number;
  name: string;
  avatarUrl: string | null;
  headline: string | null;
  bio: string | null;
  courses: number;
  students: number;
  /** Average rating across their published courses; 0 when unrated. */
  rating: number;
}

export interface Testimonial {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
  studentName: string;
  courseTitle: string;
  courseId: number;
}
