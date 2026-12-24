# push

Web Push for an estate app. In the browser: whether this browser can take a push and what the user can do if not, the
flow that reads the state, turns push on and off and ends it on sign-out, the subscription helpers under it, and the
wait for the app's service worker. On the server: a sender built on web-push's
`sendNotification`, and how one delivery ended. The library imports nothing, not even `web-push`: the app passes
`sendNotification` in, so its pin and its tests' `vi.mock("web-push")` keep working.

## Bundles

| File | Entry | What it holds |
|---|---|---|
| `push.js` | `src/index.ts` | Browser bundle: Web Push support, turning push on and off, the subscription helpers and the worker wait |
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

// since 1.1.0
export type PushState = Exclude<PushSupport, "ok"> | "blocked" | "off" | "on" | "on-unsaved";
export type PushEnableResult = "on" | "blocked" | "dismissed" | "no-worker";
export interface PushApp {
  scope: string;
  registerUrl?: string;
  key: () => Promise<string>;
  save: (subscription: PushSubscriptionBody) => Promise<unknown>;
  delete: (endpoint: string) => Promise<unknown>;
}
export function readPushState(app: Pick<PushApp, "scope" | "key" | "save">): Promise<PushState>;
export function enablePush(app: Pick<PushApp, "scope" | "registerUrl" | "key" | "save">): Promise<PushEnableResult>;
export function disablePush(app: Pick<PushApp, "scope" | "delete">): Promise<void>;
export function forgetPush(app: Pick<PushApp, "scope" | "delete">): Promise<void>;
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

### Turning push on and off

The app describes itself once, as a `PushApp`, and passes it to all four functions:

- `scope` is the scope its worker is registered with, such as `/app/`, trailing slash included. A registration for any
  other scope counts as none. The browser answers with a wider scope's worker when the app has none of its own, and on
  a shared origin that worker and its subscription are another app's.
- `registerUrl` is for a page that hasn't registered its worker. Only `enablePush` registers it.
- `key` asks the app's server for its VAPID public key, `save` stores a subscription for the person signed in, and
  `delete` forgets one by its endpoint. The library sets no time limit on `key`, nor on `save` in `enablePush`. An app
  that wants one puts it in the call.

`readPushState` answers with what a screen has to show:

| State | Meaning |
|---|---|
| `ios-home-screen`, `ios-update`, `unsupported` | Push can't work here, for `pushSupport`'s reason. The server isn't asked anything. |
| `blocked` | The permission is `denied`. Only the browser's settings can change it. |
| `off` | No permission yet, no worker for the scope, no subscription, or one made with another key. |
| `on` | Subscribed with the server's key, and the server has just saved the subscription. |
| `on-unsaved` | Subscribed with the server's key, but `save` failed or gave no answer within four seconds. |

- Reading saves. A server can forget a subscription this browser still has, so each read that finds one saves it again,
  for whoever is signed in. To retry after `on-unsaved`, read again. `enablePush` would unsubscribe the browser if its
  save failed too.
- It calls `key` before it looks at the permission, and a rejection of `key` passes through unchanged. An app whose
  server answers 404 without VAPID keys catches that one to say push isn't set up.
- It never asks for permission, registers no worker and doesn't wait for one.

`enablePush` asks for permission, subscribes and saves:

- Call it straight from the tap, with nothing awaited before it. It asks before it does anything else, because browsers
  may refuse a question that doesn't come from a tap. It asks only when the permission isn't `granted` yet, so an app
  that shows a line of its own while the browser asks may call `Notification.requestPermission()` first, then
  `enablePush`.
- `blocked` is a no, or notifications that were blocked already. `dismissed` is a question closed without an answer,
  which the next tap asks again. After either, nothing is subscribed and the server has been sent nothing.
- `no-worker` means no worker for the scope was active within four seconds.
- A subscription made with an older key is replaced.
- When `save` fails it unsubscribes the browser and throws `save`'s own error. A rejection of `key`, of the worker's
  registration or of the browser's `subscribe` (a `DOMException`) passes through unchanged.

`disablePush` unsubscribes the browser, then calls `delete`:

- A `delete` that fails, or takes longer than two seconds, is ignored. The push service answers 404 or 410 to the next
  message, `deliverPush` calls that `gone`, and the app's server forgets the subscription then.
- It rejects when the browser can't unsubscribe. The server isn't told in that case, so push is still on in both
  places and the screen should say so.
- With nothing subscribed it does nothing.

`forgetPush` is for signing out:

- Await it before the session ends, because the server's `delete` needs the session.
- It never throws and takes at most two seconds, whatever the server or the browser does. It unsubscribes the browser
  and calls `delete` at the same time, so either one is enough to stop the pushes.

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
- `timeoutMs` covers the whole send, the push service's answer included. A send that has not ended by then rejects
  with `Error("the push service gave no whole answer in <n> ms")`, which has no `statusCode`, so `deliverPush` answers
  `failed`. web-push takes the same number as its idle timeout, which closes a silent connection. A connection that
  goes on sending stays open behind the finished send, because web-push offers no way to stop it.
- `deliverPush` never throws. It resolves `sent` when `send` resolves; `gone` when `send` rejects with a numeric
  `statusCode` of 404 or 410; otherwise `failed`, with the `statusCode` when it is a number and the reason
  (`error.message` for an `Error`, `String(error)` otherwise). It calls `send` with a third argument only when it was
  given `ttlSeconds`, so a `SendPushWithTtl`, whose TTL is not optional, is taken only with one. Forgetting the
  device, marking it delivered and the log lines stay in the app.
- `pushServiceOf` is the endpoint's host, or `unknown` for a string `URL.canParse` refuses.
- `webpush.sendNotification` from `web-push` 3.6.7 with `@types/web-push` 3.6.4 is assignable to `SendNotification`.

## Using it

```ts
// web/src/push/push.ts
import { deletePushSubscription, getPushKey, savePushSubscription } from "./api";
import { forgetPush, type PushApp } from "../../vendor/push/push.js";

export const push: PushApp = {
  scope: appBase(),
  key: getPushKey,
  save: savePushSubscription,
  delete: deletePushSubscription,
};

export async function signOut(): Promise<void> {
  await forgetPush(push);
  await logout();
}
```

```ts
// the settings screen
async function check(): Promise<PushState | "server-off"> {
  try {
    return await readPushState(push);
  } catch (error) {
    if (isNotFound(error)) return "server-off";
    throw error;
  }
}

async function toggle(on: boolean): Promise<PushEnableResult | "off"> {
  if (on) return enablePush(push);
  await disablePush(push);
  return "off";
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

## Not in the library

These stay in the app: every word on the screen, reading the state again when the page becomes visible, the test push,
and saving the subscription again after a sign-in.

Each app keeps these for now, so a later version starts from them: the subscription checks in its `shared/`
(`isPushEndpoint` and the key checks, inside zod schemas), the service worker's push and click handlers, the VAPID key
scripts, and everything with a table behind it (the stored subscriptions, what was sent, the routes and payloads).
