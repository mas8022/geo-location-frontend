"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { SocketProvider } from "@/providers/socket-provider";
import { getToken } from "@/lib/auth";

export default function ProtectedLayout({ children }: { children: ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
    }
  }, [router]);

  return <SocketProvider>{children}</SocketProvider>;
}
