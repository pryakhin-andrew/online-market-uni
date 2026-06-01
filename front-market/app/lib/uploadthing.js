import {
  generateUploadButton,
  generateUploadDropzone,
} from "@uploadthing/react";
import { API_BASE, fetchWithAuth } from "./api";

const uploadthingOptions = {
  url: `${API_BASE}/uploadthing`,
  fetch: fetchWithAuth,
};

export const UploadButton = generateUploadButton(uploadthingOptions);
export const UploadDropzone = generateUploadDropzone(uploadthingOptions);
