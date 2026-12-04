import { test } from "node:test";
import assert from "node:assert/strict";
import { isChannelAllowed, parseAllowedChannels } from "../src/channels.js";

test("allows only whitelisted channels", () => {
  const allowed = parseAllowedChannels("C111, C222\nG333  c444");
  for (const ch of ["C111", "C222", "G333", "C444", "c111"]) assert.equal(isChannelAllowed(allowed, ch), true, ch);
  for (const ch of ["C999", "D123", "", undefined]) assert.equal(isChannelAllowed(allowed, ch), false, String(ch));
});

test("empty or unset whitelist allows nothing", () => {
  for (const v of [undefined, "", " , "]) assert.equal(isChannelAllowed(parseAllowedChannels(v), "C111"), false);
});

test("* allows every channel", () => {
  assert.equal(isChannelAllowed(parseAllowedChannels("*"), "C999"), true);
  assert.equal(isChannelAllowed(parseAllowedChannels("C1,*"), "D123"), true);
});
