# push changelog

## 1.1.1 (2026-12-24)

The time limit of `webPushSender` (`timeoutMs`, `PUSH_TIMEOUT_MS` by default) covers the whole send, the push
service's answer included. A send that has not ended by then rejects. No app changes its code.

## 1.1.0 (2026-12-22)

Four new functions in `push.js` hold the flow that almanac, satchel and orangery each wrote: `readPushState`,
`enablePush`, `disablePush` and `forgetPush`, with the types `PushApp`, `PushState` and `PushEnableResult`. Nothing that
exists changes, and in `push-server.js` only the version in the first line is new.

Switching an app that wrote the flow itself: vendor the library, build one `PushApp` from the app's base and its three
calls (`key` resolves to the key itself, so satchel's unwraps `publicKey`), then delete:

- From the settings screen, the bodies of `loadView`, `turnOn` and `turnOff`. They become calls to `readPushState`,
  `enablePush` and `disablePush`. The `publicKey` and `permission` in the ready view go too. The screen keeps its
  words, its busy and error states, the check when the page becomes visible, and `isIos(readEnvironment())` for the
  help on a blocked browser.
- From the push module, `pushRegistration`, orangery's `currentRegistration`, and the re-exports nothing imports any
  more. Orangery passes its worker's URL as `registerUrl`.
- From satchel's `push/account.ts`, `forgetPushSubscription`, `withDeadline` and their two time limits. Its rebinding
  after a sign-in stays.

Almanac and orangery add `await forgetPush(push)` before their logout call. Until they do, a signed-out browser goes on
getting that person's reminders.

What a person can notice after the switch:

- Turning off works when the server can't be reached. Almanac and orangery showed an error and stayed on.
- If the browser itself fails to unsubscribe, turning off now shows the error in every app. Almanac and orangery said
  off, and the next check turned it on again.
- An app whose worker isn't active yet shows off at once. Almanac and satchel waited four seconds, then said the browser
  can't show notifications. `enablePush` answers `no-worker` if there is still none, and the app says so then.
- `on-unsaved` is new. The three apps showed on and ignored the failed save. Each app decides what to say, and a retry
  is another `readPushState`.
- The first check takes as long as the save when push is on, four seconds at most. The three apps didn't wait for it.

## 1.0.0 (2026-12-20)

The first version: the browser bundle (`pushSupport`, `readEnvironment`, the subscription helpers and
`pushRegistration`) and the server bundle (`webPushSender`, `deliverPush` and `pushServiceOf`), as the README
describes. The function bodies are the ones almanac, satchel and orangery each carried, with `pushRegistration` taking
the scope and an optional worker URL to register.

Switching an app that copied the push files: vendor the library into the web and the server folders. In the web
module, re-export the browser names it exported and keep the app's own (its worker URL, message routing and
registration at start), with `pushRegistration` calling the library's with the app's base (and `registerUrl` if the
app registered a missing worker there). In the server, make `webPushSender` call the library's with web-push's
`sendNotification`, the app's TTL and its urgency, and make the delivery act on `deliverPush`'s outcome: forget the
device on `gone`, log on `failed`. An app whose sends each name a TTL passes it as `deliverPush`'s fourth argument, and
its own send type may keep the TTL required (`SendPushWithTtl`). The app keeps `web-push` as its own dependency.
