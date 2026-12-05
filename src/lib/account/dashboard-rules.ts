export type DashboardTab = "home" | "course" | "workflows" | "prompts" | "guides" | "prompt-studio" | "caption-studio";

export function canOpenDashboardTab(tab: DashboardTab, hasAccess: boolean): boolean {
  return tab === "home" || hasAccess;
}

export function canOpenAdminArea(role: "admin" | "user" | null): boolean {
  return role === "admin";
}
