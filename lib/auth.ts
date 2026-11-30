import { getServerSession, type NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { env } from "./env";
import { emailByApiKey, getProfile, saveProfile } from "./redis";
import { generateApiKey } from "./utils";
import { DEFAULT_USER_LIMIT, ROLE } from "@/config/constants";
import type { UserProfile } from "@/types";

export function isOwnerEmail(email: string | null | undefined): boolean {
  return Boolean(email && email.trim().toLowerCase() === env.OWNER_EMAIL.trim().toLowerCase());
}

/**
 * Provisioning otomatis saat login pertama:
 * buat profil, API key unik (dengan collision check), limit awal 0.
 */
export async function provisionUser(input: { email: string; name: string; image?: string }): Promise<UserProfile> {
  const existing = await getProfile(input.email);
  if (existing) return existing;

  let apiKey = generateApiKey();
  while (await emailByApiKey(apiKey)) {
    apiKey = generateApiKey();
  }

  const profile: UserProfile = {
    email: input.email,
    name: input.name || input.email,
    image: input.image,
    role: isOwnerEmail(input.email) ? ROLE.OWNER : ROLE.USER,
    apiKey,
    limit: DEFAULT_USER_LIMIT,
    usedRequests: 0,
    createdAt: new Date().toISOString(),
  };
  await saveProfile(profile);
  return profile;
}

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
      authorization: { params: { prompt: "select_account", access_type: "online" } },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  pages: {
    signIn: "/",
    error: "/",
  },
  callbacks: {
    signIn({ user }) {
      return Boolean(user.email);
    },
    async jwt({ token, user }) {
      if (user?.email) {
        const profile = await provisionUser({
          email: user.email,
          name: user.name ?? "",
          image: user.image ?? undefined,
        });
        token.email = profile.email;
        token.role = profile.role;
        token.apiKey = profile.apiKey;
        token.limit = profile.limit;
      } else if (token.email) {
        const profile = await getProfile(token.email);
        if (profile) {
          token.role = profile.role;
          token.apiKey = profile.apiKey;
          token.limit = profile.limit;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role ?? ROLE.USER;
        session.user.apiKey = token.apiKey ?? "";
        session.user.limit = token.limit ?? 0;
      }
      return session;
    },
  },
};

export function auth() {
  return getServerSession(authOptions);
        }
