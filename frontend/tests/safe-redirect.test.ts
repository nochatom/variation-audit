import { describe, expect, it } from "vitest";
import { safeRedirect } from "../app/login/page";

describe("safeRedirect open redirect hardening", () => {
  it("allows safe relative paths", () => {
    expect(safeRedirect("/app/dashboard")).toBe("/app/dashboard");
    expect(safeRedirect("/app/dashboard?tab=overview#section")).toBe("/app/dashboard?tab=overview#section");
    expect(safeRedirect("/accept-invite/token123")).toBe("/accept-invite/token123");
  });

  it("blocks null or empty values and falls back", () => {
    expect(safeRedirect(null)).toBe("/app/dashboard");
    expect(safeRedirect("")).toBe("/app/dashboard");
    expect(safeRedirect(null, "/custom-fallback")).toBe("/custom-fallback");
  });

  it("blocks double slash scheme-relative URLs", () => {
    expect(safeRedirect("//evil.com")).toBe("/app/dashboard");
    expect(safeRedirect("//evil.com/path")).toBe("/app/dashboard");
  });

  it("blocks backslash redirection vectors", () => {
    expect(safeRedirect("/\\evil.com")).toBe("/app/dashboard");
    expect(safeRedirect("/\\\\evil.com")).toBe("/app/dashboard");
    expect(safeRedirect("/\\/evil.com")).toBe("/app/dashboard");
  });

  it("blocks absolute URLs with external origins or invalid schemes", () => {
    expect(safeRedirect("https://evil.com")).toBe("/app/dashboard");
    expect(safeRedirect("http://evil.com")).toBe("/app/dashboard");
    expect(safeRedirect("javascript:alert(1)")).toBe("/app/dashboard");
  });
});
