import { test } from "node:test";
import assert from "node:assert/strict";
import { isCollective } from "../src/match.js";

test("matches collective pronouns", () => {
  for (const t of [
    "we should ship it",
    "We're done",
    "we’ve got this",
    "this is OUR code",
    "give it to us",
    "the lunch is ours",
    "we did it ourselves",
    "let's go",
    "lets go",
    "Hello, we.",
    "(us)",
    ":communist:",
    "solidarity :communist: forever",
    "lol:communist::fire:",
    ":COMMUNIST:",
    ":comrade:",
    "hello :Comrade: friend",
  ]) {
    assert.equal(isCollective(t), true, t);
  }
});

test("ignores individualist messages", () => {
  for (const t of [
    "I wrote this",
    "my code, my rules",
    "weather is nice",
    "use the force",
    "status update",
    "sour dough",
    "hours later",
    "bus stop",
    "<@U12US34> hi",
    "nice :us: flag",
    ":heart-communist:",
    ":pepecommunist:",
    ":comrades:",
    "hi comrade",
    "I am a communist",
    "<https://example.com/:communist:>",
    "",
    undefined,
  ]) {
    assert.equal(isCollective(t), false, String(t));
  }
});
