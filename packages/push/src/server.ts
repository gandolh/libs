/** Where one device's pushes go: the push service's endpoint and the subscription's keys. */
export interface PushTarget {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}

/** The app's VAPID identity. */
export interface VapidKeys {
  subject: string;
  publicKey: string;
  privateKey: string;
}

/** How soon the push service should wake the device. */
export type PushUrgency = "very-low" | "low" | "normal" | "high";

/** The options passed to `sendNotification`, exactly these four. */
export interface PushRequestOptions {
  vapidDetails: VapidKeys;
  TTL: number;
  urgency: PushUrgency;
  timeout: number;
}

/** web-push's `sendNotification`, or a fake of it in a test. */
export type SendNotification = (target: PushTarget, payload: string, options: PushRequestOptions) => Promise<unknown>;

/** Sends one push. `ttlSeconds` overrides the sender's TTL for this send. */
export type SendPush = (target: PushTarget, payload: string, ttlSeconds?: number) => Promise<void>;

/** Sends one push with the TTL every send of the app names, as an app with a TTL per push writes it. */
export type SendPushWithTtl = (target: PushTarget, payload: string, ttlSeconds: number) => Promise<void>;

/** What a sender passes to every send, beside the VAPID keys. */
export interface WebPushSenderOptions {
  sendNotification: SendNotification;
  /** How long a push service keeps a push for a device that is off, unless a send says otherwise. */
  ttlSeconds: number;
  urgency: PushUrgency;
  /** How long a whole send may take, the push service's answer included. `PUSH_TIMEOUT_MS` by default. */
  timeoutMs?: number;
}

/** How one delivery ended: sent, gone (the device is no longer subscribed), or failed for another reason. */
export type PushOutcome =
  | { kind: "sent" }
  | { kind: "gone"; statusCode: number }
  | { kind: "failed"; statusCode: number | undefined; reason: string };

/** How long a whole send may take, the push service's answer included, in milliseconds. */
export const PUSH_TIMEOUT_MS = 10_000;

const GONE: ReadonlySet<number> = new Set([404, 410]);

function statusOf(error: unknown): number | undefined {
  const status = (error as { statusCode?: unknown } | null | undefined)?.statusCode;
  return typeof status === "number" ? status : undefined;
}

/**
 * A `SendPush` that calls `sendNotification` with the VAPID keys, the TTL, the urgency and the timeout. A send that has
 * not ended after the timeout rejects.
 */
export function webPushSender(vapid: VapidKeys, options: WebPushSenderOptions): SendPush {
  const vapidDetails: VapidKeys = { subject: vapid.subject, publicKey: vapid.publicKey, privateKey: vapid.privateKey };
  const timeout = options.timeoutMs ?? PUSH_TIMEOUT_MS;
  return async (target, payload, ttlSeconds) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const limit = new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => reject(new Error(`the push service gave no whole answer in ${timeout} ms`)), timeout);
    });
    try {
      const request = options.sendNotification(target, payload, {
        vapidDetails,
        TTL: ttlSeconds ?? options.ttlSeconds,
        urgency: options.urgency,
        timeout,
      });
      await Promise.race([request, limit]);
    } finally {
      clearTimeout(timer);
    }
  };
}

/**
 * Sends one push and says how it ended. Never throws: a 404 or 410 from the push service is `gone`, any other error
 * `failed`. Forgetting the device and logging are the app's.
 */
export function deliverPush(
  send: SendPush,
  target: PushTarget,
  payload: string,
  ttlSeconds?: number,
): Promise<PushOutcome>;
export function deliverPush(
  send: SendPushWithTtl,
  target: PushTarget,
  payload: string,
  ttlSeconds: number,
): Promise<PushOutcome>;
export async function deliverPush(
  send: SendPush | SendPushWithTtl,
  target: PushTarget,
  payload: string,
  ttlSeconds?: number,
): Promise<PushOutcome> {
  try {
    if (ttlSeconds === undefined) await (send as SendPush)(target, payload);
    else await send(target, payload, ttlSeconds);
    return { kind: "sent" };
  } catch (error) {
    const statusCode = statusOf(error);
    if (statusCode !== undefined && GONE.has(statusCode)) return { kind: "gone", statusCode };
    return { kind: "failed", statusCode, reason: error instanceof Error ? error.message : String(error) };
  }
}

/** The push service's host from an endpoint, or `unknown` when the endpoint is not a URL. */
export function pushServiceOf(endpoint: string): string {
  return URL.canParse(endpoint) ? new URL(endpoint).host : "unknown";
}
