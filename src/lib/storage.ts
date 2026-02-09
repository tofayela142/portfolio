import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { storage } from "./firebase";

const AVATARS = "avatars";

export async function uploadAvatar(userId: string, file: File): Promise<string> {
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${userId}/avatar.${ext}`;
  const storageRef = ref(storage, `${AVATARS}/${path}`);
  await uploadBytesResumable(storageRef, file);
  const url = await getDownloadURL(storageRef);
  return `${url}?t=${Date.now()}`;
}

export async function uploadFile(pathPrefix: string, file: File): Promise<string> {
  const storageRef = ref(storage, pathPrefix + "/" + file.name);
  await uploadBytesResumable(storageRef, file);
  return getDownloadURL(storageRef);
}
