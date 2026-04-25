import { randomUUID } from "crypto";

import { supabase, supabaseBucket } from "../config/supabase.js";

function createHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export async function uploadEncryptedEvidence({
  fileBuffer,
  caseId,
  uploadedBy,
  mimeType,
}) {
  const storageKey = `cases/${caseId}/${uploadedBy}/${randomUUID()}`;

  const { error } = await supabase.storage
    .from(supabaseBucket)
    .upload(storageKey, fileBuffer, {
      contentType: mimeType || "application/octet-stream",
      upsert: false,
    });

  if (error) {
    throw createHttpError(`Evidence upload failed: ${error.message}`, 500);
  }

  return {
    storageKey,
  };
}

export async function createSignedEvidenceDownloadUrl(storageKey) {
  const { data, error } = await supabase.storage
    .from(supabaseBucket)
    .createSignedUrl(storageKey, 60);

  if (error || !data?.signedUrl) {
    throw createHttpError(
      `Failed to generate signed download URL: ${error?.message || "Unknown error"}`,
      500,
    );
  }

  return data.signedUrl;
}
