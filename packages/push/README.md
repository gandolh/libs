# push

Web Push for an estate app. In the browser: whether this browser can take a push and what the user can do if not, the
subscription helpers, and the wait for the app's service worker. On the server: a sender built on web-push's
`sendNotification`, and how one delivery ended. The library imports nothing, not even `web-push`: the app passes
`sendNotification` in, so its pin and its tests' `vi.mock("web-push")` keep working.

## Bundles

| File | Entry | What it holds |
|---|---|---|
| `push.js` | `src/index.ts` | Browser bundle: Web Push support, the subscription helpers and the worker wait |
| `push-server.js` | `src/server.ts` | Server bundle: the Web Push sender and one delivery's outcome |

The app provides a browser with service workers and the Push API for `push.js`, and web-push's `sendNotification`,
passed in, for `push-server.js`. Neither bundle imports anything, and `push-server.d.ts` names no DOM type.

## Browser API (`push.js`)

```ts
export type PushSupport = "ok" | "ios-home-screen" | "ios-update" | "unsupported";
export interface PushEnvironment {
  userAgent: string;
  platform: string;
  maxTouchPoints: number;
  standalone: boolean;
  serviceWorker: boolean;
  pushManager: boolean;
  notification: boolean;
}
export interface PushSubscriptionBody {
  endpoint: string;
  expirationTime: number | null;
  keys: { p256dh: string; auth: string };
}
export interface PushRegistrationOptions {
  registerUrl?: string;
  waitMs?: number;
}
export function isIos(env: Pick<PushEnvironment, "userAgent" | "platform" | "maxTouchPoints">): boolean;
export function pushSupport(env: PushEnvironment): PushSupport;
export function readEnvironment(): PushEnvironment;
export function base64UrlToBytes(value: string): Uint8Array<ArrayBuffer>;
export function sameKey(current: ArrayBuffer | null, key: Uint8Array): boolean;
export function subscriptionBody(json: PushSubscriptionJSON): PushSubscriptionBody | null;
export function pushRegistration(
  scope: string,
  options?: PushRegistrationOptions,
): Promise<ServiceWorkerRegistration | null>;
export function subscribeWith(registration: ServiceWorkerRegistration, publicKey: string): Promise<PushSubscription>;
```

- `pushSupport` is `ok` with service workers, the Push API and notifications. An iPhone or iPad (one that says it is
  a Mac included) in a Safari tab is `ios-home-screen`; on the Home Screen without Push, `ios-update` (iOS before
  16.4); any other browser without them, `unsupported`.
- `subscriptionBody` is null unless the endpoint and both keys are there.
- `subscribeWith` keeps a subscription made with the same key, unsubscribes one made with another, and subscribes
  with `userVisibleOnly: true`.
- `pushRegistration(scope, options)`: null with no `navigator.serviceWorker`; the registration for `scope` if it is
  active; otherwise, when `registerUrl` is given and no registration exists, `register(registerUrl, { scope })`
  first; then `navigator.serviceWorker.ready` raced against `waitMs` (4000 by default), null when the time runs out.

## Server API (`push-server.js`)

```ts
export interface PushTarget {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}
export interface VapidKeys {
  subject: string;
  publicKey: string;
  privateKey: string;
}
export type PushUrgency = "very-low" | "low" | "normal" | "high";
export interface PushRequestOptions {
  vapidDetails: VapidKeys;
  TTL: number;
  urgency: PushUrgency;
  timeout: number;
}
export type SendNotification = (target: PushTarget, payload: string, options: PushRequestOptions) => Promise<unknown>;
export type SendPush = (target: PushTarget, payload: string, ttlSeconds?: number) => Promise<void>;
export type SendPushWithTtl = (target: PushTarget, payload: string, ttlSeconds: number) => Promise<void>;
export interface WebPushSenderOptions {
  sendNotification: SendNotification;
  ttlSeconds: number;
  urgency: PushUrgency;
  timeoutMs?: number;
}
export type PushOutcome =
  | { kind: "sent" }
  | { kind: "gone"; statusCode: number }
  | { kind: "failed"; statusCode: number | undefined; reason: string };
export const PUSH_TIMEOUT_MS = 10_000;
export function webPushSender(vapid: VapidKeys, options: WebPushSenderOptions): SendPush;
export function deliverPush(send: SendPush, target: PushTarget, payload: string, ttlSeconds?: number): Promise<PushOutcome>;
export function deliverPush(send: SendPushWithTtl, target: PushTarget, payload: string, ttlSeconds: number): Promise<PushOutcome>;
export function pushServiceOf(endpoint: string): string;
```

- `webPushSender` calls `sendNotification(target, payload, options)` with exactly four keys: `vapidDetails` built from
  `vapid`'s three fields only (a config object with more fields passes none of them on), `TTL` the send's
  `ttlSeconds` or else the option's, `urgency`, and `timeout` (`timeoutMs`, default `PUSH_TIMEOUT_MS`). A rejection
  passes through unchanged, its `statusCode` included.
- `deliverPush` never throws. It resolves `sent` when `send` resolves; `gone` when `send` rejects with a numeric
  `statusCode` of 404 or 410; otherwise `failed`, with the `statusCode` when it is a number and the reason
  (`error.message` for an `Error`, `String(error)` otherwise). It calls `send` with a third argument only when it was
  given `ttlSeconds`, so a `SendPushWithTtl`, whose TTL is not optional, is taken only with one. Forgetting the
  device, marking it delivered and the log lines stay in the app.
- `pushServiceOf` is the endpoint's host, or `unknown` for a string `URL.canParse` refuses.
- `webpush.sendNotification` from `web-push` 3.6.7 with `@types/web-push` 3.6.4 is assignable to `SendNotification`.

## Using it

```ts
// web/src/push/subscription.ts
import { pushRegistration as registrationFor } from "../../vendor/push/push.js";

export { pushSupport, readEnvironment, subscribeWith, subscriptionBody } from "../../vendor/push/push.js";
export type { PushSupport } from "../../vendor/push/push.js";

export function pushRegistration(): Promise<ServiceWorkerRegistration | null> {
  return registrationFor(appBase());
}
```

```ts
// server/src/features/push/sender.ts
import webpush from "web-push";
import { webPushSender as librarySender, type SendPush, type VapidKeys } from "../../../vendor/push/push-server.js";

export function webPushSender(vapid: VapidKeys, sendNotification = webpush.sendNotification): SendPush {
  return librarySender(vapid, { sendNotification, ttlSeconds: 60 * 60, urgency: "high" });
}
```

## Not in 1.0.0

Each app keeps these for now, so a later version starts from them: the subscription checks in its `shared/`
(`isPushEndpoint` and the key checks, inside zod schemas), the service worker's push and click handlers, the VAPID key
scripts, and everything with a table behind it (the stored subscriptions, what was sent, the routes and payloads).
