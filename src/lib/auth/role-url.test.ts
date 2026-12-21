import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { urlWithRole, withRole } from "./role-url";

describe("withRole", () => {
  it("adds the role to a bare path", () => {
    assert.equal(withRole("/register", "vendor"), "/register?role=vendor");
  });

  it("leaves the path bare without a role", () => {
    assert.equal(withRole("/login", null), "/login");
    assert.equal(withRole("/login", undefined), "/login");
  });
});

describe("urlWithRole", () => {
  it("writes the picked role and keeps the locale prefix", () => {
    assert.equal(urlWithRole("https://wi-mall.com/fr/login", "agency"), "/fr/login?role=agency");
  });

  it("keeps return, ref and vendorKind when the role changes", () => {
    assert.equal(
      urlWithRole("https://wi-mall.com/register?ref=AB12&role=vendor&vendorKind=provider", "agent"),
      "/register?ref=AB12&role=agent&vendorKind=provider",
    );
    assert.equal(
      urlWithRole("https://wi-mall.com/login?return=%2Fshop%2Fcart", "customer"),
      "/login?return=%2Fshop%2Fcart&role=customer",
    );
  });

  it("removes the role when the visitor goes back to the picker", () => {
    assert.equal(urlWithRole("https://wi-mall.com/login?role=vendor&return=%2Fx", null), "/login?return=%2Fx");
  });

  it("answers null when the URL already says it", () => {
    assert.equal(urlWithRole("https://wi-mall.com/login?role=vendor", "vendor"), null);
    assert.equal(urlWithRole("https://wi-mall.com/login", null), null);
  });
});
