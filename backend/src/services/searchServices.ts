import { SearchRepository } from "../repositories";

export class SearchServices {
  private searchRepository = new SearchRepository();

  // One round trip per facet, all case-insensitive substring matches.
  // An empty query is a valid "no filter yet" state — everything comes back empty.
  public async search(q: string, limit: number) {
    const query = q.trim();
    if (!query) return { courses: [], instructors: [], categories: [] };

    const [courses, instructors, categories] = await Promise.all([
      this.searchRepository.findCourses(query, limit),
      this.searchRepository.findInstructors(query, 4),
      this.searchRepository.findCategories(query, 4),
    ]);

    return { courses, instructors, categories };
  }
}
