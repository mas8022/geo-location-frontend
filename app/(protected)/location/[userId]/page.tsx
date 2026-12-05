"use client";

import dynamic from "next/dynamic";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useSocket } from "@/providers/socket-provider";

const LocationMap = dynamic(() => import("@/components/location-map"), {
  ssr: false,
  loading: () => (
    <div className="relative h-[65vh] min-h-[420px] animate-pulse overflow-hidden rounded-3xl border border-white/10 bg-zinc-900">
      <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 via-transparent to-rose-500/10" />
      <div className="absolute left-1/2 top-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-orange-500/30 border-t-orange-400 animate-spin" />
      <p className="absolute bottom-6 left-0 right-0 text-center text-sm text-zinc-400">
        در حال آماده‌سازی نقشه...
      </p>
    </div>
  ),
});

type User = {
  id: string;
  phone: string;
};

type LiveLocation = {
  userId: string;
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp: number;
};

export default function UserLocationPage() {
  const params = useParams<{ userId: string }>();
  const router = useRouter();
  const { socket, isConnected } = useSocket();

  const userId = params.userId;

  const [user, setUser] = useState<User | null>(null);
  const [location, setLocation] = useState<LiveLocation | null>(null);
  const [userLoading, setUserLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    apiFetch<User>(`/users/${userId}`)
      .then((result) => {
        if (!cancelled) setUser(result);
      })
      .catch(() => {
        if (!cancelled) router.replace("/home");
      })
      .finally(() => {
        if (!cancelled) setUserLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [userId, router]);

  useEffect(() => {
    if (!socket || !isConnected) return;

    const handleLocation = (data: LiveLocation) => {
      if (data.userId === userId) {
        setLocation(data);
      }
    };

    socket.on("location_updated", handleLocation);
    socket.emit("watch_user", { targetUserId: userId });

    return () => {
      socket.off("location_updated", handleLocation);
      socket.emit("stop_watching", { targetUserId: userId });
    };
  }, [socket, isConnected, userId]);

  const formattedTime = location
    ? new Date(location.timestamp).toLocaleTimeString("fa-IR", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : null;

  return (
    <main
      dir="rtl"
      className="relative min-h-screen overflow-hidden bg-[#0b0c10] text-white"
    >
      {/* نورهای پس‌زمینه */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 right-1/4 h-96 w-96 rounded-full bg-orange-600/10 blur-[130px]" />
        <div className="absolute bottom-0 -left-24 h-96 w-96 rounded-full bg-rose-600/10 blur-[140px]" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10">
        {/* سربرگ */}
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 shadow-xl shadow-black/20 backdrop-blur-xl sm:p-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-rose-600 shadow-lg shadow-orange-500/20">
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-6 w-6 text-white"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M11.54 22.351l.07.04.028.016a.76.76 0 0 0 .723 0l.028-.015.071-.041a16.975 16.975 0 0 0 1.144-.742 19.58 19.58 0 0 0 2.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 0 0-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 0 0 2.682 2.282c.348.253.73.502 1.145.742ZM12 13.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
                  clipRule="evenodd"
                />
              </svg>
            </div>

            <div className="min-w-0">
              <p className="text-xs text-zinc-400">موقعیت زنده</p>
              <h1 className="truncate text-lg font-bold sm:text-xl">
                {userLoading
                  ? "در حال دریافت اطلاعات..."
                  : (user?.phone ?? "کاربر")}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${
                isConnected
                  ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-300"
                  : "border-rose-500/20 bg-rose-500/10 text-rose-300"
              }`}
            >
              <span className="relative flex h-2 w-2">
                {isConnected && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                )}
                <span
                  className={`relative h-2 w-2 rounded-full ${
                    isConnected ? "bg-emerald-400" : "bg-rose-400"
                  }`}
                />
              </span>
              {isConnected ? "متصل به سرور" : "ارتباط قطع است"}
            </div>

            <button
              onClick={() => router.push("/home")}
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-4 py-2 text-sm text-zinc-200 transition hover:border-orange-400/40 hover:bg-orange-500/10 hover:text-orange-200"
            >
              <svg
                viewBox="0 0 20 20"
                fill="currentColor"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z"
                  clipRule="evenodd"
                />
              </svg>
              بازگشت
            </button>
          </div>
        </header>

        {/* خلاصه وضعیت موقعیت */}
        <section className="mb-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4 backdrop-blur-lg">
            <p className="text-xs text-zinc-500">وضعیت موقعیت</p>
            <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
              <span
                className={`h-2 w-2 rounded-full ${
                  location ? "bg-emerald-400" : "bg-amber-400"
                }`}
              />
              {location ? "موقعیت دریافت شد" : "در انتظار موقعیت"}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4 backdrop-blur-lg">
            <p className="text-xs text-zinc-500">آخرین بروزرسانی</p>
            <p className="mt-2 text-sm font-semibold text-zinc-200">
              {formattedTime ?? "هنوز دریافت نشده"}
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4 backdrop-blur-lg">
            <p className="text-xs text-zinc-500">دقت GPS</p>
            <p className="mt-2 text-sm font-semibold text-zinc-200">
              {location?.accuracy != null
                ? `حدود ${Math.round(location.accuracy)} متر`
                : "نامشخص"}
            </p>
          </div>
        </section>

        {/* نقشه یا حالت انتظار */}
        {location ? (
          <section className="overflow-hidden rounded-3xl border border-white/10 bg-zinc-900/50 p-2 shadow-2xl shadow-black/30 sm:p-3">
            <div className="overflow-hidden rounded-2xl">
              <LocationMap location={location} />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-1 pt-4 sm:px-3">
              <p className="text-xs text-zinc-500">
                مختصات: {location.latitude.toFixed(5)},{" "}
                {location.longitude.toFixed(5)}
              </p>
              <span className="flex items-center gap-2 text-xs text-emerald-300">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                دریافت زنده موقعیت
              </span>
            </div>
          </section>
        ) : (
          <section className="relative flex min-h-[420px] items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-zinc-900/50 p-6 text-center shadow-2xl shadow-black/20 backdrop-blur-xl sm:min-h-[560px]">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(249,115,22,0.10),transparent_35%)]" />

            {/* الگوی تزئینی نقشه */}
            <div className="pointer-events-none absolute inset-0 opacity-[0.08]">
              <div className="absolute left-1/4 top-0 h-full w-px rotate-12 bg-white" />
              <div className="absolute left-1/2 top-0 h-full w-px -rotate-12 bg-white" />
              <div className="absolute right-1/4 top-0 h-full w-px rotate-6 bg-white" />
              <div className="absolute left-0 top-1/3 h-px w-full rotate-3 bg-white" />
              <div className="absolute left-0 top-2/3 h-px w-full -rotate-3 bg-white" />
            </div>

            <div className="relative max-w-md">
              <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full border border-orange-400/20 bg-orange-500/10">
                <span className="absolute inset-2 animate-ping rounded-full border border-orange-400/20" />
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-10 w-10 text-orange-400"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M11.54 22.351l.07.04.028.016a.76.76 0 0 0 .723 0l.028-.015.071-.041a16.975 16.975 0 0 0 1.144-.742 19.58 19.58 0 0 0 2.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 0 0-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 0 0 2.682 2.282c.348.253.73.502 1.145.742ZM12 13.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>

              <p className="text-xl font-bold text-white">
                منتظر موقعیت کاربر هستیم
              </p>
              <p className="mt-3 text-sm leading-7 text-zinc-400">
                برای نمایش موقعیت، کاربر باید آنلاین باشد و دسترسی موقعیت مکانی
                دستگاهش را فعال کرده باشد.
              </p>

              {!isConnected && (
                <p className="mt-5 inline-flex items-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-2 text-xs text-rose-300">
                  ارتباط با سرور برقرار نیست؛ در حال تلاش برای اتصال...
                </p>
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
