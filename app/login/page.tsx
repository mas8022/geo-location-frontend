"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getToken, setToken } from "@/lib/auth";

type LoginResponse = {
  accessToken: string;
  user: {
    id: string;
    phone: string;
  };
};

export default function LoginPage() {
  const router = useRouter();

  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (getToken()) {
      router.replace("/");
    }
  }, [router]);

  const login = async (event: FormEvent) => {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ phone }),
        },
      );

      const result = await response.json();

      console.log(result);
      

      if (!response.ok) {
        throw new Error(
          Array.isArray(result.message) ? result.message[0] : result.message,
        );
      }

      const data = result as LoginResponse;

      setToken(data.accessToken);
      localStorage.setItem("user", JSON.stringify(data.user));

      router.replace("/home");
    } catch (error) {
      setError(error instanceof Error ? error.message : "ورود ناموفق بود");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      className="flex min-h-screen items-center justify-center bg-neutral-950 p-4"
      dir="rtl"
    >
      <form
        onSubmit={login}
        className="w-full max-w-md rounded-2xl bg-neutral-900 p-6 text-white"
      >
        <h1 className="mb-6 text-2xl font-bold">ورود با شماره موبایل</h1>

        <input
          type="tel"
          inputMode="numeric"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          placeholder="09121234567"
          className="w-full rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-3 outline-none focus:border-orange-500"
        />

        {error && <p className="mt-3 text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="mt-4 w-full rounded-xl bg-orange-500 py-3 font-bold disabled:opacity-50"
        >
          {loading ? "در حال ورود..." : "ورود / ثبت‌نام"}
        </button>
      </form>
    </main>
  );
}
