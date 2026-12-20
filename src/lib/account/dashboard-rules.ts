export type DashboardTab = "home" | "course" | "workflows" | "prompts" | "guides" | "prompt-studio" | "caption-studio";

export function canOpenDashboardTab(tab: DashboardTab, hasAccess: boolean): boolean {
  return tab === "home" || hasAccess;
}

export function canOpenAdminArea(role: "admin" | "user" | null): boolean {
  return role === "admin";
}

/** A manual access email goes out only to an address its owner already confirmed on the site. */
export function shouldSendAccessEmail(input: { granted: boolean; requested: boolean; recipientHasConfirmedAccount: boolean }): boolean {
  return input.granted && input.requested && input.recipientHasConfirmedAccount;
}
