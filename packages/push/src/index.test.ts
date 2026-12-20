import { afterEach, describe, expect, it, vi } from "vitest";

import {
  base64UrlToBytes,
  isIos,
  pushRegistration,
  pushSupport,
  readEnvironment,
  sameKey,
  subscribeWith,
  subscriptionBody,
  type PushEnvironment,
} from "./index.js";

const CHROME: PushEnvironment = {
  userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0 Safari/537.36",
  platform: "Linux x86_64",
  maxTouchPoints: 0,
  standalone: false,
  serviceWorker: true,
  pushManager: true,
  notification: true,
};
const IPHONE: PushEnvironment = {
  ...CHROME,
  userAgent:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Mobile/15E148 Safari/604.1",
  platform: "iPhone",
  maxTouchPoints: 5,
};
const MAC_AGENT = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("pushSupport", () => {
  it("is ok in a browser with service workers, Push and notifications", () => {
    expect(pushSupport(CHROME)).toBe("ok");
  });

  it("is unsupported without service workers, Push or notifications", () => {
    expect(pushSupport({ ...CHROME, serviceWorker: false })).toBe("unsupported");
    expect(pushSupport({ ...CHROME, pushManager: false })).toBe("unsupported");
    expect(pushSupport({ ...CHROME, notification: false })).toBe("unsupported");
  });

  it("sends an iPhone in a Safari tab to the Home Screen first", () => {
    expect(pushSupport(IPHONE)).toBe("ios-home-screen");
    expect(pushSupport({ ...IPHONE, pushManager: false, notification: false })).toBe("ios-home-screen");
  });

  it("is ok on the Home Screen with Push, and asks for an update without it", () => {
    expect(pushSupport({ ...IPHONE, standalone: true })).toBe("ok");
    expect(pushSupport({ ...IPHONE, standalone: true, pushManager: false })).toBe("ios-update");
  });

  it("knows an iPad that says it is a Mac from a real Mac", () => {
    expect(isIos({ userAgent: MAC_AGENT, platform: "MacIntel", maxTouchPoints: 5 })).toBe(true);
    expect(isIos({ userAgent: MAC_AGENT, platform: "MacIntel", maxTouchPoints: 0 })).toBe(false);
    expect(pushSupport({ ...CHROME, userAgent: MAC_AGENT, platform: "MacIntel", maxTouchPoints: 5 })).toBe(
      "ios-home-screen",
    );
  });
});

describe("readEnvironment", () => {
  function stubBrowser(extra: { standalone?: boolean; displayStandalone?: boolean; push?: boolean }) {
    vi.stubGlobal("navigator", {
      userAgent: IPHONE.userAgent,
      platform: "iPhone",
      maxTouchPoints: 5,
      serviceWorker: {},
      ...(extra.standalone === undefined ? {} : { standalone: extra.standalone }),
    });
    const queries: string[] = [];
    vi.stubGlobal("window", {
      matchMedia: (query: string) => {
        queries.push(query);
        return { matches: extra.displayStandalone ?? false };
      },
      ...(extra.push === false ? {} : { PushManager: class {}, Notification: class {} }),
    });
    return queries;
  }

  it("reads the agent, the touch points and the push features", () => {
    const queries = stubBrowser({});
    expect(readEnvironment()).toEqual({
      userAgent: IPHONE.userAgent,
      platform: "iPhone",
      maxTouchPoints: 5,
      standalone: false,
      serviceWorker: true,
      pushManager: true,
      notification: true,
    });
    expect(queries).toEqual(["(display-mode: standalone)"]);
  });

  it("is standalone by the display mode or by iOS's navigator.standalone", () => {
    stubBrowser({ displayStandalone: true });
    expect(readEnvironment().standalone).toBe(true);
    stubBrowser({ standalone: true });
    expect(readEnvironment().standalone).toBe(true);
  });

  it("sees a browser without Push or notifications", () => {
    stubBrowser({ push: false });
    expect(readEnvironment()).toMatchObject({ pushManager: false, notification: false });
  });
});

describe("the subscription helpers", () => {
  it("turns a base64url key into its bytes, with or without padding", () => {
    expect([...base64UrlToBytes("AQID_-8")]).toEqual([1, 2, 3, 255, 239]);
    expect([...base64UrlToBytes("AQI=")]).toEqual([1, 2]);
    expect([...base64UrlToBytes("AQI")]).toEqual([1, 2]);
  });

  it("tells whether a subscription was made with the server's key", () => {
    const key = new Uint8Array([1, 2, 3]);
    expect(sameKey(new Uint8Array([1, 2, 3]).buffer, key)).toBe(true);
    expect(sameKey(new Uint8Array([1, 2, 4]).buffer, key)).toBe(false);
    expect(sameKey(new Uint8Array([1, 2]).buffer, key)).toBe(false);
    expect(sameKey(null, key)).toBe(false);
  });

  it("is the request body only with the endpoint and both keys", () => {
    const keys = { p256dh: "p", auth: "a" };
    expect(subscriptionBody({ endpoint: "https://push.example/1", keys })).toEqual({
      endpoint: "https://push.example/1",
      expirationTime: null,
      keys,
    });
    expect(subscriptionBody({ endpoint: "https://push.example/1", expirationTime: 5, keys })).toMatchObject({
      expirationTime: 5,
    });
    expect(subscriptionBody({ endpoint: "https://push.example/1", keys: { p256dh: "p" } })).toBeNull();
    expect(subscriptionBody({ endpoint: "https://push.example/1", keys: { auth: "a" } })).toBeNull();
    expect(subscriptionBody({ endpoint: "https://push.example/1" })).toBeNull();
    expect(subscriptionBody({ keys })).toBeNull();
  });
});

describe("subscribeWith", () => {
  const PUBLIC_KEY = "AQID";

  function fakeRegistration(existing: { key: Uint8Array } | null) {
    const unsubscribe = vi.fn(async () => true);
    const current =
      existing === null ? null : { options: { applicationServerKey: existing.key.slice().buffer }, unsubscribe };
    const made = { endpoint: "https://push.example/new" };
    const subscribe = vi.fn(async () => made);
    const registration = {
      pushManager: { getSubscription: async () => current, subscribe },
    } as unknown as ServiceWorkerRegistration;
    return { registration, current, made, subscribe, unsubscribe };
  }

  it("keeps a subscription made with the same key", async () => {
    const fake = fakeRegistration({ key: new Uint8Array([1, 2, 3]) });
    expect(await subscribeWith(fake.registration, PUBLIC_KEY)).toBe(fake.current);
    expect(fake.subscribe).not.toHaveBeenCalled();
    expect(fake.unsubscribe).not.toHaveBeenCalled();
  });

  it("unsubscribes one made with another key, then subscribes with this one", async () => {
    const fake = fakeRegistration({ key: new Uint8Array([9, 9, 9]) });
    expect(await subscribeWith(fake.registration, PUBLIC_KEY)).toBe(fake.made);
    expect(fake.unsubscribe).toHaveBeenCalledOnce();
    expect(fake.subscribe).toHaveBeenCalledWith({
      userVisibleOnly: true,
      applicationServerKey: new Uint8Array([1, 2, 3]),
    });
  });

  it("subscribes with userVisibleOnly when there is no subscription", async () => {
    const fake = fakeRegistration(null);
    expect(await subscribeWith(fake.registration, PUBLIC_KEY)).toBe(fake.made);
    expect(fake.subscribe).toHaveBeenCalledWith({
      userVisibleOnly: true,
      applicationServerKey: new Uint8Array([1, 2, 3]),
    });
  });
});

describe("pushRegistration", () => {
  function stubWorkers(found: { active?: object } | undefined, ready: Promise<unknown> = new Promise(() => {})) {
    const register = vi.fn(async () => ({}));
    const getRegistration = vi.fn(async () => found);
    vi.stubGlobal("navigator", { serviceWorker: { getRegistration, register, ready } });
    return { register, getRegistration };
  }

  it("is null in a browser without service workers", async () => {
    vi.stubGlobal("navigator", {});
    expect(await pushRegistration("/app/")).toBeNull();
  });

  it("is the scope's registration when it is active, registering nothing", async () => {
    const active = { active: {} };
    const workers = stubWorkers(active);
    expect(await pushRegistration("/app/", { registerUrl: "/app/sw.js" })).toBe(active);
    expect(workers.getRegistration).toHaveBeenCalledWith("/app/");
    expect(workers.register).not.toHaveBeenCalled();
  });

  it("waits for the ready worker without registering one when no registerUrl is given", async () => {
    const ready = { active: {}, scope: "ready" };
    const workers = stubWorkers(undefined, Promise.resolve(ready));
    expect(await pushRegistration("/app/")).toBe(ready);
    expect(workers.register).not.toHaveBeenCalled();
  });

  it("registers registerUrl for the scope when none exists, then waits for it", async () => {
    const ready = { active: {}, scope: "ready" };
    const workers = stubWorkers(undefined, Promise.resolve(ready));
    expect(await pushRegistration("/app/", { registerUrl: "/app/sw.js" })).toBe(ready);
    expect(workers.register).toHaveBeenCalledWith("/app/sw.js", { scope: "/app/" });
  });

  it("registers nothing when a registration exists but is not active yet", async () => {
    const ready = { active: {} };
    const workers = stubWorkers({}, Promise.resolve(ready));
    expect(await pushRegistration("/app/", { registerUrl: "/app/sw.js" })).toBe(ready);
    expect(workers.register).not.toHaveBeenCalled();
  });

  it("is null when no worker is active within four seconds", async () => {
    vi.useFakeTimers();
    stubWorkers(undefined);
    const result = pushRegistration("/app/");
    await vi.advanceTimersByTimeAsync(3999);
    let settled = false;
    void result.then(() => (settled = true));
    await vi.advanceTimersByTimeAsync(0);
    expect(settled).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(await result).toBeNull();
  });

  it("waits waitMs when it is given", async () => {
    vi.useFakeTimers();
    stubWorkers(undefined);
    const result = pushRegistration("/app/", { waitMs: 100 });
    await vi.advanceTimersByTimeAsync(100);
    expect(await result).toBeNull();
  });
});
