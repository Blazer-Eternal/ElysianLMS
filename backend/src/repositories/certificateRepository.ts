import { CertificateInterface, InputCertificateInterface } from "../interfaces";
import Models from "../models";

export class CertificateRepository {
  public async findAllByUser(userId: number) {
    return Models.Certificates.findAll({
      where: { userId },
      include: [{ model: Models.Courses, as: "course", attributes: ["id", "title"] }],
      order: [["issuedAt", "DESC"]],
    });
  }

  public async findByUserAndCourse(userId: number, courseId: number): Promise<CertificateInterface | null> {
    return Models.Certificates.findOne({ where: { userId, courseId } });
  }

  public async findByCode(code: string) {
    return Models.Certificates.findOne({
      where: { code },
      include: [
        {
          model: Models.Courses,
          as: "course",
          attributes: ["id", "title"],
          include: [{ model: Models.Users, as: "teacher", attributes: ["name"] }],
        },
        { model: Models.Users, as: "user", attributes: ["name"] },
      ],
    });
  }

  public async create(data: InputCertificateInterface): Promise<CertificateInterface> {
    return Models.Certificates.create(data);
  }
}
