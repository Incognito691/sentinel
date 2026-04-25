import {
  generateCertificate,
  verifyCertificateById,
} from "../services/certificate.service.js";

export async function generateCertificateController(req, res, next) {
  try {
    const evidenceId = req.params.evidenceId;
    const userId = req.user.id;

    const certificate = await generateCertificate({
      evidenceId,
      caseId: req.query.caseId,
      userId,
    });

    return res.status(201).json({
      success: true,
      message: "Certificate generated",
      data: {
        certificate,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function verifyCertificateController(req, res, next) {
  try {
    const certId = req.params.certId;

    const result = await verifyCertificateById(certId);

    return res.status(200).json({
      success: true,
      data: {
        certId: result.certId,
        sha256Hash: result.sha256Hash,
        issuedAt: result.issuedAt,
        signature: result.signature,
        verificationStatus: result.verificationStatus,
      },
    });
  } catch (error) {
    return next(error);
  }
}
