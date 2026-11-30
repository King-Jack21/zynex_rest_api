import { auth, isOwnerEmail } from "@/lib/auth";
import { getProfile, getRequestLogs } from "@/lib/redis";

export async function GET() {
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

  const recentLogs = await getRequestLogs(profile.email, 10);

  return Response.json({
    success: true,
    data: {
      profile,
      recentLogs,
      isOwner: isOwnerEmail(profile.email),
    },
  });
}
