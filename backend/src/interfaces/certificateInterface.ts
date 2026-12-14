import * as Sequelize from "sequelize";

export interface InputCertificateInterface {
  userId: number;
  courseId: number;
  code: string;
}

export interface CertificateInterface extends InputCertificateInterface {
  id: number;
  issuedAt: Date;
}

export interface CertificateModelInterface
  extends Sequelize.Model<CertificateInterface, InputCertificateInterface>,
    CertificateInterface {}
