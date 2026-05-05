"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import PixelSenku from "./PixelSenku";
import PixelIcon from "./PixelIcon";

type IconName =
  | "tasks"
  | "calendar"
  | "projects"
  | "memory"
  | "docs"
  | "team"
  | "visual";

type NavItem = {
  href: string;
  label: string;
  icon: IconName;
};

const navItems: NavItem[] = [
  { href: "/tasks", label: "Tasks", icon: "tasks" },
  { href: "/calendar", label: "Calendar", icon: "calendar" },
  { href: "/projects", label: "Projects", icon: "projects" },
  { href: "/memory", label: "Memory", icon: "memory" },
  { href: "/docs", label: "Docs", icon: "docs" },
  { href: "/team", label: "Team", icon: "team" },
  { href: "/visual", label: "Visual", icon: "visual" },
];

type WatcherStatus = "connecting" | "online" | "offline";

export default function Sidebar() {
  const pathname = usePathname();
  const [watcher, setWatcher] = useState<WatcherStatus>("connecting");

  useEffect(() => {
    const es = new EventSource("/api/heartbeat");
    es.onopen = () => setWatcher("online");
    es.onerror = () => setWatcher("offline");
    return () => es.close();
  }, []);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  const statusDot =
    watcher === "online"
      ? "bg-lab-green animate-pixel-blink"
      : watcher === "connecting"
        ? "bg-lab-amber"
        : "bg-lab-red";
  const statusLabel =
    watcher === "online"
      ? "SENKU ONLINE"
      : watcher === "connecting"
        ? "CONNECTING…"
        : "OFFLINE";

  return (
    <aside className="w-[210px] shrink-0 border-r border-sidebar-border bg-sidebar flex flex-col h-screen sticky top-0">
      {/* Brand */}
      <div className="px-4 pt-5 pb-4 border-b border-sidebar-border">
        <Link href="/" className="flex flex-col items-start gap-2">
          <div className="flex items-center gap-2.5">
            <PixelSenku className="w-9 h-9" />
            <div className="flex flex-col leading-none">
              <span className="font-pixel text-[9px] tracking-wide text-lab-green">
                MISSION
              </span>
              <span className="font-pixel text-[9px] tracking-wide text-lab-green mt-1.5">
                CONTROL
              </span>
            </div>
          </div>
        </Link>

        {/* Status line */}
        <div className="mt-3 flex items-center gap-2">
          <span className={`w-1.5 h-1.5 ${statusDot}`} />
          <span className="font-mono text-[10px] tracking-wider text-foreground/70">
            {statusLabel}
          </span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 overflow-y-auto">
        <ul className="flex flex-col gap-0.5">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex items-center gap-3 px-3 py-2 rounded text-sm transition-colors ${
                    active
                      ? "bg-sidebar-accent text-lab-green font-medium"
                      : "text-foreground/70 hover:bg-sidebar-accent/60 hover:text-foreground"
                  }`}
                >
                  {active && (
                    <span className="absolute left-0 top-1.5 bottom-1.5 w-[2px] bg-lab-green rounded-sm" />
                  )}
                  <PixelIcon name={item.icon} className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Build tag */}
      <div className="px-4 py-3 border-t border-sidebar-border flex items-center justify-between">
        <span className="font-pixel text-[7px] tracking-wider text-muted-foreground">
          BUILD
        </span>
        <span className="font-mono text-[10px] text-muted-foreground">
          v0.1.0
        </span>
      </div>
    </aside>
  );
}
