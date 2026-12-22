import { afterEach, describe, expect, it, vi } from "vitest";

import {
  base64UrlToBytes,
  disablePush,
  enablePush,
  forgetPush,
  isIos,
  pushRegistration,
  pushSupport,
  readEnvironment,
  readPushState,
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

describe("turning push on and off", () => {
  const SCOPE = "https://apps.example/app/";
  const KEY = { text: "AQID", bytes: [1, 2, 3] };
  const OLD_KEY = [9, 9, 9];
  const never = () => new Promise<never>(() => {});

  interface FakeSubscription {
    endpoint: string;
    options: { applicationServerKey: ArrayBuffer };
    toJSON(): PushSubscriptionJSON;
    unsubscribe(): Promise<boolean>;
  }

  class FakeWorker {
    active: object | null = {};
    subscription: FakeSubscription | null = null;
    keys: Record<string, string> = { p256dh: "p", auth: "a" };
    unsubscribeFails: Error | null = null;
    scope: string;
    #made = 0;

    constructor(scope: string) {
      this.scope = scope;
    }

    subscribedWith(key: number[]): this {
      this.#made += 1;
      const endpoint = `https://push.example/${this.#made}`;
      this.subscription = {
        endpoint,
        options: { applicationServerKey: new Uint8Array(key).buffer },
        toJSON: () => ({ endpoint, keys: this.keys }),
        unsubscribe: async () => {
          if (this.unsubscribeFails) throw this.unsubscribeFails;
          this.subscription = null;
          return true;
        },
      };
      return this;
    }

    get subscribedKey(): number[] | null {
      return this.subscription && [...new Uint8Array(this.subscription.options.applicationServerKey)];
    }

    readonly pushManager = {
      getSubscription: async () => this.subscription,
      subscribe: async (options: { applicationServerKey: Uint8Array }) => {
        if (this.active === null) throw new DOMException("no active worker", "AbortError");
        return this.subscribedWith([...options.applicationServerKey]).subscription;
      },
    };
  }

  interface FakeBrowser {
    permission?: NotificationPermission;
    answer?: NotificationPermission;
    worker?: FakeWorker;
    installs?: FakeWorker;
    push?: boolean;
  }

  function stubBrowser({ permission = "granted", answer, worker, installs, push = true }: FakeBrowser) {
    const browser = { asked: 0, worker };
    let becomeReady: (worker: FakeWorker) => void = () => {};
    const ready = new Promise<FakeWorker>((resolve) => (becomeReady = resolve));
    if (worker?.active) becomeReady(worker);
    const notification = {
      permission,
      requestPermission: async () => {
        browser.asked += 1;
        if (answer !== undefined) notification.permission = answer;
        return notification.permission;
      },
    };
    vi.stubGlobal("location", { href: `${SCOPE}settings` });
    vi.stubGlobal("Notification", notification);
    vi.stubGlobal("window", {
      matchMedia: () => ({ matches: false }),
      ...(push ? { PushManager: class {}, Notification: notification } : {}),
    });
    vi.stubGlobal("navigator", {
      userAgent: CHROME.userAgent,
      platform: CHROME.platform,
      maxTouchPoints: 0,
      serviceWorker: {
        ready,
        getRegistration: async () => browser.worker,
        register: async (url: string, { scope }: { scope: string }) => {
          if (url !== "/app/sw.js" || scope !== "/app/" || installs === undefined) throw new TypeError("bad script");
          browser.worker = installs;
          becomeReady(installs);
          return installs;
        },
      },
    });
    return browser;
  }

  function fakeServer(known: string[] = []) {
    const server = { known: new Set(known), calls: [] as string[] };
    const app = {
      scope: "/app/",
      key: async () => {
        server.calls.push("key");
        return KEY.text;
      },
      save: async ({ endpoint }: { endpoint: string }): Promise<unknown> => {
        server.calls.push("save");
        return server.known.add(endpoint);
      },
      delete: async (endpoint: string): Promise<unknown> => {
        server.calls.push("delete");
        return server.known.delete(endpoint);
      },
    };
    return { server, app };
  }

  async function isSettled(promise: Promise<unknown>): Promise<boolean> {
    let settled = false;
    const mark = () => (settled = true);
    promise.then(mark, mark);
    await vi.advanceTimersByTimeAsync(0);
    return settled;
  }

  describe("readPushState", () => {
    it("says why push can't work here, without a call to the server", async () => {
      stubBrowser({ push: false });
      const { server, app } = fakeServer();
      expect(await readPushState(app)).toBe("unsupported");
      expect(server.calls).toEqual([]);
    });

    it("rejects with the app's own error when the server gives no key, blocked or not", async () => {
      const noKey = new Error("not_found");
      const { app } = fakeServer();
      stubBrowser({ permission: "denied" });
      await expect(readPushState({ ...app, key: () => Promise.reject(noKey) })).rejects.toBe(noKey);
      stubBrowser({ worker: new FakeWorker(SCOPE) });
      await expect(readPushState({ ...app, key: () => Promise.reject(noKey) })).rejects.toBe(noKey);
    });

    it("is blocked when notifications are denied", async () => {
      stubBrowser({ permission: "denied", worker: new FakeWorker(SCOPE).subscribedWith(KEY.bytes) });
      expect(await readPushState(fakeServer().app)).toBe("blocked");
    });

    it("is off at once with no worker, rather than unsupported", async () => {
      stubBrowser({});
      expect(await readPushState(fakeServer().app)).toBe("off");
    });

    it("is off without a subscription, without permission, or with one made with another key", async () => {
      const { server, app } = fakeServer();
      stubBrowser({ worker: new FakeWorker(SCOPE) });
      expect(await readPushState(app)).toBe("off");
      stubBrowser({ permission: "default", worker: new FakeWorker(SCOPE).subscribedWith(KEY.bytes) });
      expect(await readPushState(app)).toBe("off");
      stubBrowser({ worker: new FakeWorker(SCOPE).subscribedWith(OLD_KEY) });
      expect(await readPushState(app)).toBe("off");
      expect([...server.known]).toEqual([]);
    });

    it("is off when the only subscription belongs to a wider scope, another app's", async () => {
      stubBrowser({ worker: new FakeWorker("https://apps.example/").subscribedWith(KEY.bytes) });
      const { server, app } = fakeServer();
      expect(await readPushState(app)).toBe("off");
      expect([...server.known]).toEqual([]);
    });

    it("is on, and the server that had forgotten the subscription has it again", async () => {
      stubBrowser({ worker: new FakeWorker(SCOPE).subscribedWith(KEY.bytes) });
      const { server, app } = fakeServer();
      expect(await readPushState(app)).toBe("on");
      expect([...server.known]).toEqual(["https://push.example/1"]);
    });

    it("is on-unsaved, still subscribed, when the save fails", async () => {
      const worker = new FakeWorker(SCOPE).subscribedWith(KEY.bytes);
      stubBrowser({ worker });
      const { app } = fakeServer();
      expect(await readPushState({ ...app, save: () => Promise.reject(new Error("down")) })).toBe("on-unsaved");
      expect(worker.subscription).not.toBeNull();
    });

    it("is on-unsaved when the save has no answer within four seconds", async () => {
      vi.useFakeTimers();
      stubBrowser({ worker: new FakeWorker(SCOPE).subscribedWith(KEY.bytes) });
      const state = readPushState({ ...fakeServer().app, save: never });
      await vi.advanceTimersByTimeAsync(3999);
      expect(await isSettled(state)).toBe(false);
      await vi.advanceTimersByTimeAsync(1);
      expect(await state).toBe("on-unsaved");
    });
  });

  describe("enablePush", () => {
    it("asks within the tap, then subscribes and saves", async () => {
      const worker = new FakeWorker(SCOPE);
      const browser = stubBrowser({ permission: "default", answer: "granted", worker });
      const { server, app } = fakeServer();
      const result = enablePush(app);
      expect(browser.asked).toBe(1);
      expect(server.calls).toEqual([]);
      expect(await result).toBe("on");
      expect(worker.subscribedKey).toEqual([1, 2, 3]);
      expect([...server.known]).toEqual(["https://push.example/1"]);
    });

    it("doesn't ask again when permission is granted", async () => {
      const browser = stubBrowser({ worker: new FakeWorker(SCOPE) });
      expect(await enablePush(fakeServer().app)).toBe("on");
      expect(browser.asked).toBe(0);
    });

    it("is blocked or dismissed by the person's answer, and subscribes nothing", async () => {
      const worker = new FakeWorker(SCOPE);
      const { server, app } = fakeServer();
      stubBrowser({ permission: "default", answer: "denied", worker });
      expect(await enablePush(app)).toBe("blocked");
      stubBrowser({ permission: "default", answer: "default", worker });
      expect(await enablePush(app)).toBe("dismissed");
      expect(worker.subscription).toBeNull();
      expect(server.calls).toEqual([]);
    });

    it("replaces a subscription made with a key the server no longer has", async () => {
      const worker = new FakeWorker(SCOPE).subscribedWith(OLD_KEY);
      stubBrowser({ worker });
      const { server, app } = fakeServer();
      expect(await enablePush(app)).toBe("on");
      expect(worker.subscribedKey).toEqual([1, 2, 3]);
      expect([...server.known]).toEqual(["https://push.example/2"]);
    });

    it("is no-worker when none is active within four seconds", async () => {
      vi.useFakeTimers();
      stubBrowser({});
      const { server, app } = fakeServer();
      const result = enablePush(app);
      await vi.advanceTimersByTimeAsync(3999);
      expect(await isSettled(result)).toBe(false);
      await vi.advanceTimersByTimeAsync(1);
      expect(await result).toBe("no-worker");
      expect([...server.known]).toEqual([]);
    });

    it("is no-worker, and subscribes nothing, when the only worker is a wider scope's", async () => {
      const other = new FakeWorker("https://apps.example/");
      stubBrowser({ worker: other });
      expect(await enablePush(fakeServer().app)).toBe("no-worker");
      expect(other.subscription).toBeNull();
    });

    it("registers registerUrl first when the scope has no worker", async () => {
      const installs = new FakeWorker(SCOPE);
      stubBrowser({ installs });
      expect(await enablePush({ ...fakeServer().app, registerUrl: "/app/sw.js" })).toBe("on");
      expect(installs.subscription).not.toBeNull();
    });

    it("unsubscribes again and throws the save's own error when the save fails", async () => {
      const worker = new FakeWorker(SCOPE);
      stubBrowser({ worker });
      const down = new Error("down");
      await expect(enablePush({ ...fakeServer().app, save: () => Promise.reject(down) })).rejects.toBe(down);
      expect(worker.subscription).toBeNull();
      worker.unsubscribeFails = new Error("push service unreachable");
      await expect(enablePush({ ...fakeServer().app, save: () => Promise.reject(down) })).rejects.toBe(down);
    });

    it("throws and stays unsubscribed when the subscription has no keys", async () => {
      const worker = new FakeWorker(SCOPE);
      worker.keys = {};
      stubBrowser({ worker });
      const { server, app } = fakeServer();
      await expect(enablePush(app)).rejects.toThrow("The browser's subscription has no keys.");
      expect(worker.subscription).toBeNull();
      expect([...server.known]).toEqual([]);
    });
  });

  describe("disablePush", () => {
    it("has unsubscribed the browser by the time it tells the server", async () => {
      const worker = new FakeWorker(SCOPE).subscribedWith(KEY.bytes);
      stubBrowser({ worker });
      const { server, app } = fakeServer(["https://push.example/1"]);
      let subscribedAtDelete: boolean | undefined;
      await disablePush({
        ...app,
        delete: (endpoint) => {
          subscribedAtDelete = worker.subscription !== null;
          return app.delete(endpoint);
        },
      });
      expect(subscribedAtDelete).toBe(false);
      expect([...server.known]).toEqual([]);
    });

    it("turns off without an active worker", async () => {
      const worker = new FakeWorker(SCOPE).subscribedWith(KEY.bytes);
      worker.active = null;
      stubBrowser({ worker });
      await disablePush(fakeServer().app);
      expect(worker.subscription).toBeNull();
    });

    it("turns off when the server fails", async () => {
      const worker = new FakeWorker(SCOPE).subscribedWith(KEY.bytes);
      stubBrowser({ worker });
      await disablePush({ ...fakeServer().app, delete: () => Promise.reject(new Error("down")) });
      expect(worker.subscription).toBeNull();
    });

    it("waits at most two seconds for the server", async () => {
      vi.useFakeTimers();
      const worker = new FakeWorker(SCOPE).subscribedWith(KEY.bytes);
      stubBrowser({ worker });
      const off = disablePush({ ...fakeServer().app, delete: never });
      await vi.advanceTimersByTimeAsync(1999);
      expect(await isSettled(off)).toBe(false);
      await vi.advanceTimersByTimeAsync(1);
      expect(await isSettled(off)).toBe(true);
      expect(worker.subscription).toBeNull();
    });

    it("rejects, and leaves the server as it was, when the browser can't unsubscribe", async () => {
      const worker = new FakeWorker(SCOPE).subscribedWith(KEY.bytes);
      worker.unsubscribeFails = new Error("push service unreachable");
      stubBrowser({ worker });
      const { server, app } = fakeServer(["https://push.example/1"]);
      await expect(disablePush(app)).rejects.toBe(worker.unsubscribeFails);
      expect([...server.known]).toEqual(["https://push.example/1"]);
    });

    it("leaves the subscription of a wider scope alone, as forgetPush does", async () => {
      const other = new FakeWorker("https://apps.example/").subscribedWith(KEY.bytes);
      stubBrowser({ worker: other });
      const { server, app } = fakeServer(["https://push.example/1"]);
      await disablePush(app);
      await forgetPush(app);
      expect(other.subscription).not.toBeNull();
      expect([...server.known]).toEqual(["https://push.example/1"]);
    });
  });

  describe("forgetPush", () => {
    it("ends the subscription in the browser and on the server", async () => {
      const worker = new FakeWorker(SCOPE).subscribedWith(KEY.bytes);
      stubBrowser({ worker });
      const { server, app } = fakeServer(["https://push.example/1"]);
      await forgetPush(app);
      expect(worker.subscription).toBeNull();
      expect([...server.known]).toEqual([]);
    });

    it("takes two seconds at most when the server never answers, and the browser is unsubscribed", async () => {
      vi.useFakeTimers();
      const worker = new FakeWorker(SCOPE).subscribedWith(KEY.bytes);
      stubBrowser({ worker });
      const done = forgetPush({ ...fakeServer().app, delete: never });
      await vi.advanceTimersByTimeAsync(2000);
      expect(await isSettled(done)).toBe(true);
      expect(worker.subscription).toBeNull();
    });

    it("takes two seconds at most when the browser never answers", async () => {
      vi.useFakeTimers();
      stubBrowser({});
      vi.stubGlobal("navigator", { serviceWorker: { getRegistration: never } });
      const done = forgetPush(fakeServer().app);
      await vi.advanceTimersByTimeAsync(2000);
      expect(await isSettled(done)).toBe(true);
    });

    it("tells the server even when the browser can't unsubscribe, and doesn't throw", async () => {
      const worker = new FakeWorker(SCOPE).subscribedWith(KEY.bytes);
      worker.unsubscribeFails = new Error("push service unreachable");
      stubBrowser({ worker });
      const { server, app } = fakeServer(["https://push.example/1"]);
      await expect(forgetPush(app)).resolves.toBeUndefined();
      expect([...server.known]).toEqual([]);
    });

    it("unsubscribes the browser when the server fails, and doesn't throw", async () => {
      const worker = new FakeWorker(SCOPE).subscribedWith(KEY.bytes);
      stubBrowser({ worker });
      const failing = { ...fakeServer().app, delete: () => Promise.reject(new Error("down")) };
      await expect(forgetPush(failing)).resolves.toBeUndefined();
      expect(worker.subscription).toBeNull();
    });

    it("does nothing in a browser without service workers", async () => {
      vi.stubGlobal("navigator", {});
      const { server, app } = fakeServer();
      await expect(forgetPush(app)).resolves.toBeUndefined();
      expect(server.calls).toEqual([]);
    });
  });
});
