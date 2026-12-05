import { describe, expect, it } from "vitest";
import { canOpenAdminArea, canOpenDashboardTab } from "./dashboard-rules";

describe("dashboard access rules", () => {
  it("opens the course for a purchaser", () => {
    expect(canOpenDashboardTab("course", true)).toBe(true);
  });

  it("locks the course for a basic account", () => {
    expect(canOpenDashboardTab("course", false)).toBe(false);
  });

  it("keeps the home tab available to a basic account", () => {
    expect(canOpenDashboardTab("home", false)).toBe(true);
  });

  it("allows an admin into the admin area", () => {
    expect(canOpenAdminArea("admin")).toBe(true);
  });

  it("keeps an ordinary user out of the admin area", () => {
    expect(canOpenAdminArea("user")).toBe(false);
  });

  it("keeps a missing role out of the admin area", () => {
    expect(canOpenAdminArea(null)).toBe(false);
  });
});
