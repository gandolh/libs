/** Whether this browser can take a push, and if not, what the user can do about it. */
export type PushSupport =
  | "ok"
  /** An iPhone or iPad in a Safari tab: push needs the app on the Home Screen. */
  | "ios-home-screen"
  /** On the Home Screen, but an iOS older than 16.4, which has no web push. */
  | "ios-update"
  | "unsupported";

/** What `pushSupport` reads about the browser; `readEnvironment` fills it in. */
export interface PushEnvironment {
  userAgent: string;
  platform: string;
  maxTouchPoints: number;
  /** Running as an installed app (`display-mode: standalone`, or iOS's `navigator.standalone`). */
  standalone: boolean;
  serviceWorker: boolean;
  pushManager: boolean;
  notification: boolean;
}

/** A subscription as the app's server takes it: the endpoint, its expiry and both keys. */
export interface PushSubscriptionBody {
  endpoint: string;
  expirationTime: number | null;
  keys: { p256dh: string; auth: string };
}

/** How `pushRegistration` finds the worker. */
export interface PushRegistrationOptions {
  /** The worker's URL, registered for the scope first when no registration exists. Without it nothing is registered. */
  registerUrl?: string;
  /** How long to wait for an active worker before giving up, in milliseconds. 4000 by default. */
  waitMs?: number;
}

const WORKER_WAIT_MS = 4000;

/** True on an iPhone, an iPod, and an iPad, including an iPad that says it is a Mac. */
export function isIos(env: Pick<PushEnvironment, "userAgent" | "platform" | "maxTouchPoints">): boolean {
  return /iPad|iPhone|iPod/.test(env.userAgent) || (env.platform === "MacIntel" && env.maxTouchPoints > 1);
}

/** Whether this browser can take a push, from what `readEnvironment` saw. */
export function pushSupport(env: PushEnvironment): PushSupport {
  const capable = env.serviceWorker && env.pushManager && env.notification;
  if (isIos(env)) {
    if (!env.standalone) return "ios-home-screen";
    return capable ? "ok" : "ios-update";
  }
  return capable ? "ok" : "unsupported";
}

/** Reads the browser's user agent, installed state and push features. */
export function readEnvironment(): PushEnvironment {
  const nav = navigator as Navigator & { standalone?: boolean };
  return {
    userAgent: nav.userAgent,
    platform: nav.platform,
    maxTouchPoints: nav.maxTouchPoints,
    standalone: window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true,
    serviceWorker: "serviceWorker" in nav,
    pushManager: "PushManager" in window,
    notification: "Notification" in window,
  };
}

/** The bytes of a base64url string, padded or not, such as a VAPID public key. */
export function base64UrlToBytes(value: string): Uint8Array<ArrayBuffer> {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/** True when a subscription's application server key is this key. */
export function sameKey(current: ArrayBuffer | null, key: Uint8Array): boolean {
  if (current === null || current.byteLength !== key.byteLength) return false;
  const bytes = new Uint8Array(current);
  return bytes.every((byte, i) => byte === key[i]);
}

/** The subscription as the app's server takes it, or null when the endpoint or a key is missing. */
export function subscriptionBody(json: PushSubscriptionJSON): PushSubscriptionBody | null {
  const p256dh = json.keys?.p256dh;
  const auth = json.keys?.auth;
  if (!json.endpoint || !p256dh || !auth) return null;
  return { endpoint: json.endpoint, expirationTime: json.expirationTime ?? null, keys: { p256dh, auth } };
}

/**
 * The service worker registration for `scope` once it is active, or null when the browser has no service workers or
 * none is active within the wait.
 */
export async function pushRegistration(
  scope: string,
  options: PushRegistrationOptions = {},
): Promise<ServiceWorkerRegistration | null> {
  if (!("serviceWorker" in navigator)) return null;
  const existing = await navigator.serviceWorker.getRegistration(scope);
  if (existing?.active) return existing;
  if (existing === undefined && options.registerUrl !== undefined) {
    await navigator.serviceWorker.register(options.registerUrl, { scope });
  }
  const waitMs = options.waitMs ?? WORKER_WAIT_MS;
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), waitMs));
  return Promise.race([navigator.serviceWorker.ready, timeout]);
}

/**
 * The registration's push subscription for this public key: the existing one if it was made with the key, otherwise
 * a new one, after unsubscribing one made with another key.
 */
export async function subscribeWith(
  registration: ServiceWorkerRegistration,
  publicKey: string,
): Promise<PushSubscription> {
  const key = base64UrlToBytes(publicKey);
  const existing = await registration.pushManager.getSubscription();
  if (existing !== null) {
    if (sameKey(existing.options.applicationServerKey, key)) return existing;
    await existing.unsubscribe();
  }
  return registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
}
