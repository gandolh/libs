# push changelog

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
