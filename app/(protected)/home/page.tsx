"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { removeToken } from "@/lib/auth";
import { useSocket } from "@/providers/socket-provider";

type User = {
  id: string;
  phone: string;
};

export default function HomePage() {
  const router = useRouter();
  const { isConnected } = useSocket();

  const [phone, setPhone] = useState("");
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const search = async (event: FormEvent) => {
    event.preventDefault();

    if (phone.trim().length < 3) {
      setError("حداقل ۳ رقم از شماره را وارد کنید");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setHasSearched(true);

      const result = await apiFetch<User[]>(
        `/users/search?phone=${encodeURIComponent(phone.trim())}`,
      );

      setUsers(result || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در دریافت اطلاعات");
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    removeToken();
    localStorage.removeItem("user");
    router.replace("/login");
  };

  // رنگ‌آمیزی آواتارها بر اساس آیدی کاربر برای جذابیت بیشتر
  const getAvatarBg = (id: string) => {
    const colors = [
      "from-rose-500 to-pink-600 text-white shadow-rose-500/20",
      "from-amber-500 to-orange-600 text-white shadow-orange-500/20",
      "from-violet-500 to-purple-600 text-white shadow-purple-500/20",
      "from-blue-500 to-cyan-600 text-white shadow-cyan-500/20",
    ];
    const index =
      Math.abs(
        id.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0),
      ) % colors.length;
    return colors[index];
  };

  return (
    <main
      className="relative min-h-screen overflow-x-hidden bg-[#0c0d12] text-zinc-100 selection:bg-orange-500/30 selection:text-orange-200"
      dir="rtl"
    >
      {/* هاله‌های نور نئونی پس‌زمینه (Ambient Glow) */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 right-1/4 h-96 w-96 rounded-full bg-orange-600/15 blur-[120px]" />
        <div className="absolute top-1/3 -left-32 h-80 w-80 rounded-full bg-rose-600/10 blur-[140px]" />
        <div className="absolute -bottom-20 right-10 h-96 w-96 rounded-full bg-amber-500/10 blur-[130px]" />
      </div>

      <div className="relative mx-auto flex min-h-screen max-w-3xl flex-col px-4 py-8 sm:px-6 sm:py-10">
        {/* نوار ناوبری بالا (Header) */}
        <header className="mb-10 flex items-center justify-between rounded-2xl border border-white/5 bg-zinc-900/40 p-4 backdrop-blur-xl shadow-2xl">
          {/* لوگو و نام اپلیکیشن */}
          <div className="flex items-center gap-3">
            <div className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-tr from-orange-500 to-rose-500 shadow-lg shadow-orange-500/25">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-6 w-6 text-white"
              >
                <path
                  fillRule="evenodd"
                  d="m11.54 22.351.07.04.028.016a.76.76 0 0 0 .723 0l.028-.015.071-.041a16.975 16.975 0 0 0 1.144-.742 19.58 19.58 0 0 0 2.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 0 0-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 0 0 2.682 2.282 16.975 16.975 0 0 0 1.145.742ZM12 13.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white sm:text-xl">
                هم‌مسیر
              </h1>
              <span className="text-xs text-zinc-400">ردیابی زنده موقعیت</span>
            </div>
          </div>

          {/* وضعیت سوکت و دکمه خروج */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div
              className={`flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium transition-all ${
                isConnected
                  ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                  : "border-rose-500/20 bg-rose-500/10 text-rose-400"
              }`}
            >
              <span className="relative flex h-2 w-2">
                {isConnected && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                )}
                <span
                  className={`relative inline-flex h-2 w-2 rounded-full ${
                    isConnected ? "bg-emerald-400" : "bg-rose-500"
                  }`}
                />
              </span>
              <span>{isConnected ? "سوکت متصل است" : "سوکت قطع است"}</span>
            </div>

            <button
              onClick={logout}
              className="flex items-center gap-1.5 rounded-xl border border-rose-500/20 bg-rose-500/10 px-3.5 py-1.5 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-500/20 hover:text-white"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="h-4 w-4"
              >
                <path
                  fillRule="evenodd"
                  d="M3 4.25A2.25 2.25 0 0 1 5.25 2h5.5A2.25 2.25 0 0 1 13 4.25v2a.75.75 0 0 1-1.5 0v-2a.75.75 0 0 0-.75-.75h-5.5a.75.75 0 0 0-.75.75v11.5c0 .414.336.75.75.75h5.5a.75.75 0 0 0 .75-.75v-2a.75.75 0 0 1 1.5 0v2A2.25 2.25 0 0 1 10.75 18h-5.5A2.25 2.25 0 0 1 3 15.75V4.25Z"
                  clipRule="evenodd"
                />
                <path
                  fillRule="evenodd"
                  d="M19 10a.75.75 0 0 0-.75-.75H8.66l1.95-2.1a.75.75 0 1 0-1.1-1.02l-3.25 3.5a.75.75 0 0 0 0 1.02l3.25 3.5a.75.75 0 0 0 1.1-1.02l-1.95-2.1h9.59A.75.75 0 0 0 19 10Z"
                  clipRule="evenodd"
                />
              </svg>
              <span>خروج</span>
            </button>
          </div>
        </header>

        {/* بخش عنوان و خوش‌آمدگویی (Hero) */}
        <div className="mb-8 text-center">
          <h2 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
            موقعیت دوستانت را پیدا کن
          </h2>
          <p className="mt-2 text-sm text-zinc-400">
            شماره موبایل مورد نظرت را جست‌وجو کن و موقعیت زنده آن را روی نقشه
            ببین
          </p>
        </div>

        {/* فرم جست‌وجو مدرن با استایل پیوسته */}
        <form onSubmit={search} className="relative mb-8">
          <div className="group relative flex items-center overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/60 p-2 shadow-2xl backdrop-blur-md transition-all duration-300 focus-within:border-orange-500/60 focus-within:ring-4 focus-within:ring-orange-500/10">
            {/* فیلد ورودی شماره */}
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="بخشی از شماره موبایل را وارد کن... (مثلاً ۰۹۱۲)"
              className="w-full bg-transparent px-4 py-2.5 text-base text-white placeholder-zinc-500 outline-none transition-all placeholder:text-sm"
            />

            {/* دکمه ارسال جست‌وجو با گرادینت نارنجی */}
            <button
              type="submit"
              disabled={loading}
              className="relative flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/30 transition-all duration-200 hover:brightness-110 active:scale-95 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <svg
                    className="h-4 w-4 animate-spin text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  <span>در حال جست‌وجو...</span>
                </>
              ) : (
                <>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="h-4 w-4"
                  >
                    <path
                      fillRule="evenodd"
                      d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>جست‌وجو</span>
                </>
              )}
            </button>
          </div>

          {/* پیام خطا در صورت وجود */}
          {error && (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="h-4 w-4 shrink-0 text-rose-400"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"
                  clipRule="evenodd"
                />
              </svg>
              <span>{error}</span>
            </div>
          )}
        </form>

        {/* لیست نتایج جست‌وجو */}
        <section className="flex-1 space-y-4">
          <div className="flex items-center gap-3">
            <span className="h-px flex-1 bg-gradient-to-l from-white/10 to-transparent" />
            <span className="text-xs font-medium tracking-wider text-zinc-400">
              نتایج جست‌وجو
            </span>
            <span className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
          </div>

          <div className="space-y-3">
            {users.map((user) => (
              <div
                key={user.id}
                onClick={() => router.push(`/location/${user.id}`)}
                className="group relative flex cursor-pointer items-center justify-between rounded-2xl border border-white/5 bg-zinc-900/40 p-4 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-orange-500/40 hover:bg-zinc-800/50 hover:shadow-xl hover:shadow-orange-500/5"
              >
                {/* شماره تماس همراه با آواتار */}
                <div className="flex items-center gap-3.5">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br font-bold shadow-md ${getAvatarBg(
                      user.id,
                    )}`}
                  >
                    {user.phone.slice(-2)}
                  </div>
                  <div>
                    <span className="block font-mono text-base font-semibold text-white tracking-wide">
                      {user.phone}
                    </span>
                    <span className="text-xs text-zinc-500">
                      کاربر فعال پلتفرم
                    </span>
                  </div>
                </div>

                {/* دکمه اکشن هدایت به نقشه */}
                <div className="flex items-center gap-2 rounded-xl border border-orange-500/30 bg-orange-500/10 px-4 py-2 text-xs font-semibold text-orange-400 transition-all duration-200 group-hover:bg-orange-500 group-hover:text-white group-hover:shadow-lg group-hover:shadow-orange-500/25">
                  <span>نمایش موقعیت</span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1"
                  >
                    <path
                      fillRule="evenodd"
                      d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>
            ))}

            {/* حالت بدون نتیجه */}
            {!loading && hasSearched && users.length === 0 && (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-zinc-900/20 py-12 text-center backdrop-blur-sm">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-800/80 text-zinc-500">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="h-6 w-6"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z"
                    />
                  </svg>
                </div>
                <p className="text-sm font-medium text-zinc-300">
                  کاربری با این شماره یافت نشد
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  شماره دیگری را امتحان کنید یا از صحت ارقام اطمینان حاصل نمایید
                </p>
              </div>
            )}

            {/* حالت قبل از اولین جست‌وجو */}
            {!hasSearched && (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-white/5 bg-zinc-900/10 py-14 text-center">
                <div className="relative mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-400">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-6 w-6"
                  >
                    <path
                      fillRule="evenodd"
                      d="m11.54 22.351.07.04.028.016a.76.76 0 0 0 .723 0l.028-.015.071-.041a16.975 16.975 0 0 0 1.144-.742 19.58 19.58 0 0 0 2.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 0 0-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 0 0 2.682 2.282 16.975 16.975 0 0 0 1.145.742ZM12 13.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <p className="text-sm font-medium text-zinc-300">
                  جست‌وجوی سریع شماره موبایل
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  برای دیدن موقعیت مکانی زنده، شماره مخاطب را در کادر بالا وارد
                  کنید
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
