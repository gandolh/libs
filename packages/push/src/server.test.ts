import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  deliverPush,
  PUSH_TIMEOUT_MS,
  pushServiceOf,
  webPushSender,
  type PushOutcome,
  type PushTarget,
  type SendNotification,
  type SendPush,
  type SendPushWithTtl,
} from "./server.js";

const TARGET: PushTarget = { endpoint: "https://fcm.googleapis.com/fcm/send/abc", keys: { p256dh: "p", auth: "a" } };
const VAPID = { subject: "https://example.com", publicKey: "public", privateKey: "private" };

function rejection(statusCode: unknown, message = "push service said no"): Error {
  return Object.assign(new Error(message), { statusCode });
}

describe("webPushSender", () => {
  it("calls sendNotification with exactly the VAPID keys, the TTL, the urgency and the timeout", async () => {
    const sendNotification = vi.fn<SendNotification>(async () => ({}));
    await webPushSender(VAPID, { sendNotification, ttlSeconds: 3600, urgency: "high" })(TARGET, "hello");
    expect(sendNotification).toHaveBeenCalledWith(TARGET, "hello", {
      vapidDetails: VAPID,
      TTL: 3600,
      urgency: "high",
      timeout: PUSH_TIMEOUT_MS,
    });
    const options = sendNotification.mock.calls[0]?.[2];
    expect(Object.keys(options ?? {}).sort()).toEqual(["TTL", "timeout", "urgency", "vapidDetails"]);
  });

  it("takes a send's TTL over the sender's, and the timeout when given", async () => {
    const sendNotification = vi.fn<SendNotification>(async () => ({}));
    const send = webPushSender(VAPID, { sendNotification, ttlSeconds: 86_400, urgency: "normal", timeoutMs: 5000 });
    await send(TARGET, "soon", 600);
    expect(sendNotification).toHaveBeenCalledWith(TARGET, "soon", {
      vapidDetails: VAPID,
      TTL: 600,
      urgency: "normal",
      timeout: 5000,
    });
  });

  it("passes on only the three VAPID fields of a larger config object", async () => {
    const sendNotification = vi.fn<SendNotification>(async () => ({}));
    const config = { ...VAPID, enabled: true, file: "vapid.json" };
    await webPushSender(config, { sendNotification, ttlSeconds: 60, urgency: "high" })(TARGET, "x");
    expect(sendNotification.mock.calls[0]?.[2].vapidDetails).toEqual(VAPID);
  });

  it("lets a rejection through unchanged, its status included", async () => {
    const error = rejection(410);
    const send = webPushSender(VAPID, {
      sendNotification: async () => Promise.reject(error),
      ttlSeconds: 60,
      urgency: "high",
    });
    await expect(send(TARGET, "x")).rejects.toBe(error);
  });
});

describe("webPushSender's time limit", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const silent: SendNotification = () => new Promise<never>(() => {});

  it("rejects a send that has not ended when the limit is reached, and no sooner", async () => {
    const send = webPushSender(VAPID, { sendNotification: silent, ttlSeconds: 60, urgency: "high", timeoutMs: 5000 });
    let failure: unknown = "pending";
    send(TARGET, "x").catch((error: unknown) => {
      failure = error;
    });
    await vi.advanceTimersByTimeAsync(4999);
    expect(failure).toBe("pending");
    await vi.advanceTimersByTimeAsync(1);
    expect(failure).toEqual(new Error("the push service gave no whole answer in 5000 ms"));
  });

  it("makes deliverPush say failed, with the reason and no status, after the default limit", async () => {
    const send = webPushSender(VAPID, { sendNotification: silent, ttlSeconds: 60, urgency: "high" });
    let outcome: PushOutcome | undefined;
    void deliverPush(send, TARGET, "x").then((result) => {
      outcome = result;
    });
    await vi.advanceTimersByTimeAsync(10_000);
    expect(outcome).toEqual({
      kind: "failed",
      statusCode: undefined,
      reason: "the push service gave no whole answer in 10000 ms",
    });
  });

  it("leaves no timer behind a send that resolves", async () => {
    await webPushSender(VAPID, { sendNotification: async () => ({}), ttlSeconds: 60, urgency: "high" })(TARGET, "x");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("leaves no timer behind a send that rejects, and passes the rejection through", async () => {
    const error = rejection(500);
    const send = webPushSender(VAPID, {
      sendNotification: async () => Promise.reject(error),
      ttlSeconds: 60,
      urgency: "high",
    });
    await expect(send(TARGET, "x")).rejects.toBe(error);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe("deliverPush", () => {
  it("is sent when the send resolves, and calls it with what it was given", async () => {
    const send = vi.fn<SendPush>(async () => {});
    expect(await deliverPush(send, TARGET, "hello")).toEqual({ kind: "sent" });
    expect(send).toHaveBeenCalledWith(TARGET, "hello");
    await deliverPush(send, TARGET, "later", 120);
    expect(send).toHaveBeenLastCalledWith(TARGET, "later", 120);
  });

  it("takes a send that needs its TTL, when given the TTL", async () => {
    const send = vi.fn<SendPushWithTtl>(async () => {});
    expect(await deliverPush(send, TARGET, "tonight", 3600)).toEqual({ kind: "sent" });
    expect(send).toHaveBeenCalledWith(TARGET, "tonight", 3600);
  });

  it("is gone on a 404 or a 410", async () => {
    expect(await deliverPush(async () => Promise.reject(rejection(404)), TARGET, "x")).toEqual({
      kind: "gone",
      statusCode: 404,
    });
    expect(await deliverPush(async () => Promise.reject(rejection(410)), TARGET, "x")).toEqual({
      kind: "gone",
      statusCode: 410,
    });
  });

  it("is failed on any other status, with the error's message", async () => {
    expect(await deliverPush(async () => Promise.reject(rejection(500, "server error")), TARGET, "x")).toEqual({
      kind: "failed",
      statusCode: 500,
      reason: "server error",
    });
  });

  it("is failed with no status for an error without one, or a status that is not a number", async () => {
    expect(await deliverPush(async () => Promise.reject(new Error("timed out")), TARGET, "x")).toEqual({
      kind: "failed",
      statusCode: undefined,
      reason: "timed out",
    });
    expect(await deliverPush(async () => Promise.reject(rejection("410")), TARGET, "x")).toMatchObject({
      kind: "failed",
      statusCode: undefined,
    });
  });

  it("never throws, a thrown string included", async () => {
    const send: SendPush = async () => {
      throw "network down";
    };
    expect(await deliverPush(send, TARGET, "x")).toEqual({
      kind: "failed",
      statusCode: undefined,
      reason: "network down",
    });
    expect(await deliverPush(async () => Promise.reject(undefined), TARGET, "x")).toEqual({
      kind: "failed",
      statusCode: undefined,
      reason: "undefined",
    });
  });
});

describe("pushServiceOf", () => {
  it("is the endpoint's host, or unknown for a string that is not a URL", () => {
    expect(pushServiceOf(TARGET.endpoint)).toBe("fcm.googleapis.com");
    expect(pushServiceOf("https://updates.push.services.mozilla.com:443/wpush/v2/x")).toBe(
      "updates.push.services.mozilla.com",
    );
    expect(pushServiceOf("not a url")).toBe("unknown");
  });
});
