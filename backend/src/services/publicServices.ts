import { PublicRepository } from "../repositories";

// Public marketing reads. Nothing here is per-user; every call is safe to
// hit anonymously and returns empty/zeroed data on a fresh database.
export class PublicServices {
  private publicRepository = new PublicRepository();

  public async getStats() {
    return this.publicRepository.getStats();
  }

  // Top instructors by enrollment, capped at six for the landing page
  public async getInstructors() {
    return this.publicRepository.getInstructors(6);
  }

  // Recent glowing reviews, capped at six
  public async getTestimonials() {
    return this.publicRepository.getTestimonials(6);
  }
}
