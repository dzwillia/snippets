/**
 * Drop-in replacement for `jest-location-mock/vitest`.
 * - window.location.assign / replace / reload are vi.fn spies
 * - same-origin navigation goes through history.pushState/replaceState, so
 *   react-router and window.location stay in sync
 * - cross-origin navigation uses jsdom.reconfigure (no real navigation)
 * - resets to process.env.HOST (default http://localhost) before each test
 */
import { beforeEach, vi } from "vitest";

// Vitest's jsdom environment exposes the JSDOM instance as a global.
declare const jsdom: { reconfigure(options: { url?: string }): void };

const HOST = process.env.HOST ?? "http://localhost";
const realLocation = window.location;

const navigate = (url: string | URL, mode: "push" | "replace" = "push") => {
  const next = new URL(String(url), realLocation.href);
  if (next.origin === realLocation.origin) {
    window.history[mode === "push" ? "pushState" : "replaceState"](window.history.state, "", next.href);
  } else {
    jsdom.reconfigure({ url: next.href });
  }
};

const assign = vi.fn((url: string | URL) => navigate(url, "push")).mockName("window.location.assign");
const replace = vi.fn((url: string | URL) => navigate(url, "replace")).mockName("window.location.replace");
const reload = vi.fn((): void => {}).mockName("window.location.reload");
const spies: Record<PropertyKey, unknown> = {
  assign,
  replace,
  reload,
  toString: () => realLocation.href,
  [Symbol.toPrimitive]: () => realLocation.href,
};

// Plain-object target: the real Location's unforgeable props would trip Proxy invariants.
const locationMock = new Proxy({} as Location, {
  get(_, prop) {
    if (prop in spies) return spies[prop];
    const value = Reflect.get(realLocation, prop, realLocation);
    return typeof value === "function" ? value.bind(realLocation) : value;
  },
  set(_, prop, value) {
    if (prop === "href") {
      navigate(value);
      return true;
    }
    if (typeof prop === "string" && prop in realLocation) {
      // pathname, search, hash, etc.
      const next = new URL(realLocation.href);
      Reflect.set(next, prop, value);
      navigate(next);
      return true;
    }
    return false;
  },
  has: (_, prop) => prop in realLocation,
  ownKeys: () => Reflect.ownKeys(realLocation),
  getOwnPropertyDescriptor: (_, prop) => {
    const d = Reflect.getOwnPropertyDescriptor(realLocation, prop);
    return d && { ...d, configurable: true };
  },
});

Object.defineProperty(globalThis, "location", {
  configurable: true,
  get: () => locationMock,
  // `window.location = "/foo"`
  set: (value: string | URL) => navigate(value),
});

beforeEach(() => {
  jsdom.reconfigure({ url: new URL("/", HOST).href });
  assign.mockClear();
  replace.mockClear();
  reload.mockClear();
});
