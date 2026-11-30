import { auth } from "@/lib/auth";
import { emailByApiKey, getProfile, replaceApiKey } from "@/lib/redis";
import { generateApiKey } from "@/lib/utils";

export async function POST() {
  const session = await auth();
  if (!session?.user?.email) {
    return Response.json(
      { success: false, error: { code: "UNAUTHORIZED", message: "Sesi tidak ditemukan. Silakan masuk." } },
      { status: 401 },
    );
  }

  const profile = await getProfile(session.user.email);
  if (!profile) {
    return Response.json(
      { success: false, error: { code: "PROFILE_NOT_FOUND", message: "Profil pengguna tidak ditemukan." } },
      { status: 404 },
    );
  }

  let newKey = generateApiKey();
  while (await emailByApiKey(newKey)) {
    newKey = generateApiKey();
  }

  await replaceApiKey(profile.email, profile.apiKey, newKey);

  return Response.json({ success: true, data: { apiKey: newKey } });
}
