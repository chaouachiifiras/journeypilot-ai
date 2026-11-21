import { Capacitor } from "@capacitor/core";

// First launch of the mobile app: new users go straight to the planner instead of the home
// page (Firebase showed ~80% of installs never opened the planner from the home page).
const DONE_KEY = "jp_first_launch_done";
const WELCOME_KEY = "jp_planner_welcome";

/** True once per install, on native only. Marks the first launch as done. */
export function takeFirstLaunch(): boolean {
  if (!Capacitor.isNativePlatform()) return false;
  try {
    if (localStorage.getItem(DONE_KEY)) return false;
    localStorage.setItem(DONE_KEY, "1");
    sessionStorage.setItem(WELCOME_KEY, "1");
    return true;
  } catch {
    return false;
  }
}

/** True if the planner was opened by the first-launch redirect (shows the welcome line). */
export function takePlannerWelcome(): boolean {
  try {
    if (!sessionStorage.getItem(WELCOME_KEY)) return false;
    sessionStorage.removeItem(WELCOME_KEY);
    return true;
  } catch {
    return false;
  }
}
