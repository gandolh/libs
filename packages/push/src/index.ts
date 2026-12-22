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

/** What a screen has to show about push in this browser. */
export type PushState =
  | Exclude<PushSupport, "ok">
  /** Notifications are blocked: only the browser's own settings can allow them again. */
  | "blocked"
  | "off"
  | "on"
  /** Subscribed in this browser, but the server didn't confirm the save, so it may not know the subscription. */
  | "on-unsaved";

/** How turning push on ended, when nothing failed. */
export type PushEnableResult =
  | "on"
  /** The person said no, or notifications were blocked already. */
  | "blocked"
  /** The browser's question was closed without an answer; it can be asked again. */
  | "dismissed"
  /** No service worker for the scope was active in time, so there is nothing to subscribe with. */
  | "no-worker";

/** The app's side of push: its scope and its three calls to its own server. */
export interface PushApp {
  /** The scope the app's service worker is registered with, such as `/app/`. */
  scope: string;
  /** The worker's URL, for `enablePush` to register when the scope has no registration. */
  registerUrl?: string;
  /** Asks the server for its VAPID public key, base64url. */
  key: () => Promise<string>;
  /** Tells the server to send to this subscription, for the person signed in. */
  save: (subscription: PushSubscriptionBody) => Promise<unknown>;
  /** Tells the server to forget the subscription with this endpoint. */
  delete: (endpoint: string) => Promise<unknown>;
}

const WORKER_WAIT_MS = 4000;
const SAVE_WAIT_MS = 4000;
const DELETE_WAIT_MS = 2000;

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

function isRegistrationFor(registration: ServiceWorkerRegistration, scope: string): boolean {
  return registration.scope === new URL(scope, location.href).href;
}

async function currentSubscription(scope: string): Promise<PushSubscription | null> {
  if (!("serviceWorker" in navigator)) return null;
  const registration = await navigator.serviceWorker.getRegistration(scope);
  if (registration === undefined || !isRegistrationFor(registration, scope)) return null;
  return registration.pushManager.getSubscription();
}

async function succeedsWithin(ms: number, work: () => Promise<unknown>): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<false>((resolve) => {
    timer = setTimeout(() => resolve(false), ms);
  });
  const done = (async () => work())().then(
    () => true,
    () => false,
  );
  const succeeded = await Promise.race([done, late]);
  clearTimeout(timer);
  return succeeded;
}

/**
 * What a screen has to show about push in this browser. When it is on, the subscription is saved on the server again,
 * because the server may have forgotten it. Rejects with `key`'s own error when the server gives no key.
 */
export async function readPushState(app: Pick<PushApp, "scope" | "key" | "save">): Promise<PushState> {
  const support = pushSupport(readEnvironment());
  if (support !== "ok") return support;
  const publicKey = await app.key();
  if (Notification.permission === "denied") return "blocked";
  const subscription = await currentSubscription(app.scope);
  if (Notification.permission !== "granted" || subscription === null) return "off";
  if (!sameKey(subscription.options.applicationServerKey, base64UrlToBytes(publicKey))) return "off";
  const body = subscriptionBody(subscription.toJSON());
  if (body === null) return "on-unsaved";
  return (await succeedsWithin(SAVE_WAIT_MS, () => app.save(body))) ? "on" : "on-unsaved";
}

/**
 * Asks for permission if it isn't granted yet, subscribes this browser and saves the subscription on the server. Call
 * it straight from the tap, with nothing awaited before it, or the browser may refuse to ask. When the save fails the
 * browser is unsubscribed again and the save's own error is thrown.
 */
export async function enablePush(
  app: Pick<PushApp, "scope" | "registerUrl" | "key" | "save">,
): Promise<PushEnableResult> {
  const permission =
    Notification.permission === "granted" ? Notification.permission : await Notification.requestPermission();
  if (permission === "denied") return "blocked";
  if (permission === "default") return "dismissed";
  const publicKey = await app.key();
  const registration = await pushRegistration(app.scope, { registerUrl: app.registerUrl });
  if (registration === null || !isRegistrationFor(registration, app.scope)) return "no-worker";
  const subscription = await subscribeWith(registration, publicKey);
  try {
    const body = subscriptionBody(subscription.toJSON());
    if (body === null) throw new Error("The browser's subscription has no keys.");
    await app.save(body);
  } catch (error) {
    await subscription.unsubscribe().catch(() => undefined);
    throw error;
  }
  return "on";
}

/**
 * Unsubscribes this browser, then tells the server. Rejects only when the browser can't unsubscribe, and then the
 * server isn't told: push is still on. A server that fails, or doesn't answer within two seconds, is ignored.
 */
export async function disablePush(app: Pick<PushApp, "scope" | "delete">): Promise<void> {
  const subscription = await currentSubscription(app.scope);
  if (subscription === null) return;
  const { endpoint } = subscription;
  await subscription.unsubscribe();
  await succeedsWithin(DELETE_WAIT_MS, () => app.delete(endpoint));
}

/**
 * Ends this browser's subscription when someone signs out. Await it before the session ends, because the server's
 * delete needs the session. Never throws, and takes at most two seconds.
 */
export async function forgetPush(app: Pick<PushApp, "scope" | "delete">): Promise<void> {
  await succeedsWithin(DELETE_WAIT_MS, async () => {
    const subscription = await currentSubscription(app.scope);
    if (subscription === null) return;
    await Promise.allSettled([subscription.unsubscribe(), app.delete(subscription.endpoint)]);
  });
}
