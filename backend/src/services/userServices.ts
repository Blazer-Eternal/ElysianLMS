import { RoleEnum } from "../enums/roleEnum";
import { InputUserInterface, UserInterface } from "../interfaces";
import { UserRepository } from "../repositories";
import { AppError, plain } from "../utils";

/** Safe self-profile shape: never includes passwordHash or googleSub. */
export interface UserProfile {
  id: number;
  name: string;
  email: string;
  role: RoleEnum;
  avatarUrl: string | null;
  headline: string | null;
  bio: string | null;
  phone: string | null;
  country: string | null;
  preferredLanguage: string | null;
  emailVerified: boolean;
  createdAt: Date;
}

export interface UpdateProfileInput {
  name?: string;
  headline?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  phone?: string | null;
  country?: string | null;
  preferredLanguage?: string | null;
}

export class UserServices {
  private userRepository = new UserRepository();

  private toProfile(user: UserInterface): UserProfile {
    const row = plain(user);
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role,
      avatarUrl: row.avatarUrl,
      headline: row.headline,
      bio: row.bio,
      phone: row.phone,
      country: row.country,
      preferredLanguage: row.preferredLanguage,
      emailVerified: row.emailVerified,
      createdAt: row.createdAt,
    };
  }

  // GET /user/me — the signed-in user's own profile
  public async getProfile(userId: number): Promise<UserProfile> {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError(404, "User not found");
    return this.toProfile(user);
  }

  // PATCH /user/me — self-service profile edit (name, headline, bio, avatar).
  // Role and email are deliberately absent: those have their own paths.
  public async updateProfile(userId: number, data: UpdateProfileInput): Promise<UserProfile> {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError(404, "User not found");

    await this.userRepository.update(userId, data);
    return this.getProfile(userId);
  }

  // used by the admin seeder
  public async findOne(email: string): Promise<UserInterface | null> {
    return this.userRepository.findByEmail(email);
  }

  public async create(data: InputUserInterface): Promise<UserInterface> {
    return this.userRepository.create(data);
  }

  public async getAllUsers() {
    return this.userRepository.findAll();
  }

  public async assignRole(id: number, role: RoleEnum): Promise<void> {
    // defense in depth: the route validates with Zod, but never trust one layer alone
    if (!Object.values(RoleEnum).includes(role)) {
      throw new AppError(400, `Invalid role. Must be one of: ${Object.values(RoleEnum).join(", ")}`);
    }
    if (!(await this.userRepository.findById(id))) {
      throw new AppError(404, "User not found");
    }
    await this.userRepository.update(id, { role });
  }

  public async deleteUser(id: number): Promise<void> {
    if (!(await this.userRepository.delete(id))) {
      throw new AppError(404, "User not found");
    }
  }
}