import { Platform } from "react-native";

const cloud = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
const preset = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET!;

export async function uploadImage(uri: string): Promise<string> {
  const form = new FormData();

  if (Platform.OS === "web") {
    const blob = await (await fetch(uri)).blob();
    form.append("file", blob);
  } else {
    form.append("file", { uri, type: "image/jpeg", name: "post.jpg" } as any);
  }
  form.append("upload_preset", preset);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloud}/image/upload`,
    {
      method: "POST",
      body: form,
    },
  );
  const json = await res.json();
  if (!res.ok) throw new Error(json.error?.message ?? "Falha no upload");
  return json.secure_url as string;
}
