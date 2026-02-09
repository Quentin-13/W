"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/store";
import { api } from "@/lib/api";
import { Sidebar } from "@/components/layout/sidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { token, setAuth, logout } = useAuthStore();

  useEffect(() => {
    if (!token) {
      router.push("/login");
      return;
    }
    // Validate token on mount
    api.get<any>("/auth/me").then((user) => {
      useAuthStore.getState().setAuth(user, token);
    }).catch(() => {
      logout();
      router.push("/login");
    });
  }, [token, router, setAuth, logout]);

  if (!token) return null;

  return (
    <div className="min-h-screen bg-gray-50/50">
      <Sidebar />
      <main className="md:pl-64">
        <div className="p-6 md:p-8 max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
