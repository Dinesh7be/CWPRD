"use client";
// components/SignOutButton.tsx
import { signOut } from "next-auth/react";

export default function SignOutButton() {
    return (
        <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="btn-ghost"
            style={{ fontSize: "13px", padding: "7px 14px" }}
        >
            Sign out
        </button>
    );
}
