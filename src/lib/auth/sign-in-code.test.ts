import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { extractSignInCode, looksLikeMessage } from "./sign-in-code";

const REPLY = [
  "Tap to sign in on this device:",
  "https://wi-mall.com/login/magic?t=Zx81kQ0pLmN4",
  "",
  "Or sign in with your phone number and this code:",
  "4B2K91QN",
  "",
  "Website:",
  "wi-mall.com",
  "",
  "Valid for:",
  "10 min",
].join("\n");

describe("extractSignInCode", () => {
  it("finds the code in the bot's whole reply", () => {
    assert.equal(extractSignInCode(REPLY), "4B2K91QN");
  });

  it("keeps a spaced or dashed code as written", () => {
    assert.equal(extractSignInCode("Code:\n4B2K 91QN\n"), "4B2K 91QN");
    assert.equal(extractSignInCode("Code:\r\n4b2k-91qn"), "4b2k-91qn");
  });

  it("does not mistake the link, the site or the lifetime for a code", () => {
    assert.equal(extractSignInCode("https://wi-mall.com/x\nwi-mall.com\n10 min"), null);
  });

  it("finds a code inside a copied sentence", () => {
    assert.equal(extractSignInCode("Or sign in with this code: 4B2K91QN."), "4B2K91QN");
  });

  it("never takes an ordinary word for a code", () => {
    assert.equal(extractSignInCode("Send the command on Telegram, password reset."), null);
  });

  it("refuses to guess between two candidates", () => {
    assert.equal(extractSignInCode("AAAA1111\nBBBB2222"), null);
  });
});

describe("looksLikeMessage", () => {
  it("treats a bare code as a code", () => {
    assert.equal(looksLikeMessage("4B2K91QN"), false);
    assert.equal(looksLikeMessage(" 4B2K 91QN "), false);
  });

  it("treats several lines or a long paste as a message", () => {
    assert.equal(looksLikeMessage(REPLY), true);
    assert.equal(looksLikeMessage("Or sign in with this code: 4B2K91QN"), true);
  });
});
