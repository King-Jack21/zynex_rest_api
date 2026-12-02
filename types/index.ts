// types/index.ts
import type { DefaultSession } from "next-auth";

/* ------------------------------------------------------------------ */
/* Roles & statuses                                                    */
/* ------------------------------------------------------------------ */

export type Role = "owner" | "user";

export type HttpMethod = "GET" | "POST";

export type TransactionStatus = "PENDING" | "PAID" | "EXPIRED" | "REJECTED";

/* ------------------------------------------------------------------ */
/* Catalog (packages & upstream endpoints)                             */
/* ------------------------------------------------------------------ */

export interface Package {
  id: string;
  name: string;
  requests: number;
  durationDays: number;
  price: number;
  featured?: boolean;
  tagline?: string;
}

export interface EndpointCategory {
  slug: string;
  label: string;
  iconKey: string;
  count: number;
  description: string;
}

export interface ApiEndpoint {
  /** Stable identifier: `${categorySlug}:${relPath}:${index}` */
  id: string;
  name: string;
  category: string;
  categorySlug: string;
  /** Segments after NEOXR_BASE_URL, e.g. "pikpak/file". */
  relPath: string;
  /** Public gateway path, e.g. "/api/v1/pikpak/file". */
  fullPath: string;
  params: string[];
  method: HttpMethod;
  premium: boolean;
  active: boolean;
}

/* ------------------------------------------------------------------ */
/* Persisted records (Upstash Redis)                                  */
/* ------------------------------------------------------------------ */

export interface UserProfile {
  email: string;
  name: string;
  image?: string;
  role: Role;
  apiKey: string;
  /** Remaining request quota (owner ignores this in gateway logic). */
  limit: number;
  /** Lifetime successful requests. */
  usedRequests: number;
  createdAt: string;
}

export interface ApiKeyIndex {
  apiKey: string;
  email: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  email: string;
  name: string;
  packageId: string;
  packageName: string;
  requests: number;
  durationDays: number;
  price: number;
  status: TransactionStatus;
  /** Upstash blob reference of the payment proof image. */
  proofRef?: string;
  proofMime?: string;
  note?: string;
  createdAt: number;
  expiresAt: number;
  paidAt?: number;
  rejectedAt?: number;
  reviewer?: string;
}

export interface RequestLogEntry {
  email: string;
  apiKey: string;
  relPath: string;
  method: HttpMethod;
  upstreamStatus: number;
  deducted: boolean;
  at: number;
  durationMs: number;
  clientIp?: string;
}

export interface UsagePoint {
  date: string;
  requests: number;
}

export interface NotificationItem {
  id: string;
  icon: "payment" | "system" | "security";
  title: string;
  body: string;
  createdAt: number;
  read: boolean;
}

/* ------------------------------------------------------------------ */
/* API envelope                                                        */
/* ------------------------------------------------------------------ */

export interface GatewayErrorBody {
  code: string;
  message: string;
}

export interface GatewaySuccess<T> {
  success: true;
  data: T;
  meta?: {
    upstreamStatus?: number;
    deducted?: number;
    remaining?: number;
  };
}

export interface GatewayFailure {
  success: false;
  error: GatewayErrorBody;
}

export type GatewayEnvelope<T> = GatewaySuccess<T> | GatewayFailure;

/* ------------------------------------------------------------------ */
/* NextAuth session augmentation                                       */
/* ------------------------------------------------------------------ */

export interface SessionUserProfile {
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role: Role;
  apiKey: string;
  limit: number;
}

export interface AppSession extends DefaultSession {
  user?: SessionUserProfile;
}

/* ------------------------------------------------------------------ */
/* Temp Mail                                                           */
/* ------------------------------------------------------------------ */

export interface TempMailInbox {
  id: string;
  email: string;
  token: string;
  createdAt: number;
  expiresAt: number;
}

export interface TempMailAttachment {
  filename: string;
  contentType: string;
  size: number;
  content?: string;
}

export interface TempMailMessage {
  id: string;
  inboxId: string;
  from: string;
  to: string;
  subject: string;
  text: string;
  html: string;
  receivedAt: number;
  attachments: TempMailAttachment[];
  }
