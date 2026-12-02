import { Activity, ChartNoAxesColumn, House, ListChecks, Mic, type LucideIcon } from "lucide-react";

/** The five entries of the bottom bar and the sidebar, with their translation key. */
export const destinations: { to: string; label: string; icon: LucideIcon }[] = [
  { to: "/", label: "nav.home", icon: House },
  { to: "/speak", label: "nav.speak", icon: Mic },
  { to: "/drills", label: "nav.drills", icon: ListChecks },
  { to: "/shadowing", label: "nav.shadowing", icon: Activity },
  { to: "/progress", label: "nav.progress", icon: ChartNoAxesColumn },
];
