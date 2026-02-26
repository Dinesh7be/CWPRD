"use client";
// components/SidebarWrapper.tsx
// Client wrapper so Sidebar (which uses useSession/usePathname) 
// can be used inside server components
import Sidebar from "./Sidebar";
import { SessionProvider } from "next-auth/react";

export default function SidebarWrapper() {
    return <Sidebar />;
}
