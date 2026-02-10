import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { storage } from "./firebase";

// users/{uid}/profile/{fileName}
export async function uploadAvatar(userId: string, file: File): Promise<string> {
  const ext = file.name.split(".").pop() || "jpg";
  const path = `users/${userId}/profile/avatar.${ext}`;
  const storageRef = ref(storage, path);
  await uploadBytesResumable(storageRef, file);
  const url = await getDownloadURL(storageRef);
  return `${url}?t=${Date.now()}`;
}

// users/{uid}/blog/{postId}/{fileName}
export async function uploadBlogImage(userId: string, postId: string, file: File): Promise<string> {
  const path = `users/${userId}/blog/${postId}/${file.name}`;
  const storageRef = ref(storage, path);
  await uploadBytesResumable(storageRef, file);
  return getDownloadURL(storageRef);
}
