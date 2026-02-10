export async function uploadToCloudinary(file: File): Promise<string> {
  const maxSize = 2 * 1024 * 1024; // 2MB
  if (!file.type.startsWith("image/")) {
    throw new Error("Invalid file type. Please upload an image.");
  }
  if (file.size > maxSize) {
    throw new Error("File too large. Maximum size is 2MB.");
  }

  const cloudName = (import.meta as any).env.VITE_CLOUDINARY_CLOUD_NAME;
  const preset = (import.meta as any).env.VITE_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !preset) {
    throw new Error("Cloudinary not configured. Missing environment variables.");
  }

  const url = `https://api.cloudinary.com/v1_1/${cloudName}/upload`;
  const form = new FormData();
  form.append("file", file);
  form.append("upload_preset", preset);

  const res = await fetch(url, {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    const text = await res.text().catch(() => null);
    throw new Error(`Upload failed: ${res.status} ${res.statusText} ${text ?? ""}`);
  }

  const json = await res.json().catch(() => null);
  if (!json || !json.secure_url) {
    throw new Error("Upload failed: no secure URL returned from Cloudinary.");
  }

  return json.secure_url as string;
}
