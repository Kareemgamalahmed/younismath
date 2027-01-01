import { test, expect } from "bun:test";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../public/pizza_fractions.html", import.meta.url), "utf8");
const resolver = html.slice(html.indexOf("function clipUrl("), html.indexOf("let clipManifest="));
const clipUrl = vm.runInNewContext(resolver + ";clipUrl");

test("voice files resolve under /clips/ including legacy manifest paths", () => {
  expect(clipUrl("Clips/frac_half.wav", "frac_half")).toBe("/clips/frac_half.wav");
  expect(clipUrl("/clips/frac_half.wav", "frac_half")).toBe("/clips/frac_half.wav");
  expect(clipUrl("nested/a b.wav", "frac_half")).toBe("/clips/nested/a%20b.wav");
  expect(clipUrl(undefined, "frac_half")).toBe("/clips/frac_half.wav");
});

test("voice paths cannot escape /clips/ or use another origin", () => {
  expect(clipUrl("../private.wav", "frac_half")).toBe("/clips/frac_half.wav");
  expect(clipUrl("https://example.com/audio.wav", "frac_half")).toBe("/clips/frac_half.wav");
});

test("standalone activity script remains valid JavaScript", () => {
  const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  expect(() => new vm.Script(script)).not.toThrow();
});
