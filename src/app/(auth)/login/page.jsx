"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LuClock, LuUser } from "react-icons/lu";
import API_BASE_URL from "@/config/api";
import { useLanguage } from "@/context/LanguageContext";
import AuthShell, { ErrorNote, Field, GoogleButton, PasswordField, SubmitButton } from "@/components/auth/AuthShell";
import { authError, safeRedirect, saveSession, startGoogle, withRedirect } from "@/components/auth/authHelpers";

const Login = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = safeRedirect(searchParams.get("redirect"));
  const bn = useLanguage().language === "bn";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok || !data?.data?.token) throw new Error(data.message || "Login failed");
      saveSession(data.data.token, data.data.user);
      router.push(redirectTo);
    } catch (err) {
      setError(authError(err.message, bn));
      setLoading(false);
    }
  };

  const google = () => {
    if (!startGoogle(redirectTo)) setError(bn ? "গুগল দিয়ে সাইন ইন এখন বন্ধ আছে।" : "Google sign in is not available right now.");
  };

  return (
    <AuthShell
      panelTitle={bn ? "আবার স্বাগতম," : "Welcome back,"}
      panelAccent={bn ? "শেখা চালিয়ে যান" : "keep learning"}
      panelText={bn ? "সাইন ইন করে আপনার কোর্স আর ক্লাসে ফিরে যান।" : "Sign in to get back to your courses and classes."}
      title={bn ? "সাইন ইন করুন" : "Sign in"}
      subtitle={
        <>
          {bn ? "অ্যাকাউন্ট নেই? " : "No account yet? "}
          <Link href={withRedirect("/register", redirectTo)} className="font-semibold text-[#C2410C] hover:underline">
            {bn ? "নতুন অ্যাকাউন্ট খুলুন" : "Create one"}
          </Link>
        </>
      }
    >
      {searchParams.get("reason") === "session_expired" && !error && (
        <p className="mb-4 flex items-center gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm text-amber-800">
          <LuClock aria-hidden="true" className="shrink-0 text-base" />
          {bn ? "আপনার সেশন শেষ হয়ে গেছে। আবার সাইন ইন করুন।" : "Your session has ended. Please sign in again."}
        </p>
      )}
      <form onSubmit={handleLogin} className="space-y-4">
        <Field
          id="login-email"
          label={bn ? "ইমেইল বা ফোন নম্বর" : "Email or phone number"}
          Icon={LuUser}
          type="text"
          inputMode="email"
          autoComplete="username"
          autoCapitalize="none"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={bn ? "ইমেইল অথবা 01XXXXXXXXX" : "you@example.com or 01XXXXXXXXX"}
        />
        <PasswordField
          id="login-password"
          label={bn ? "পাসওয়ার্ড" : "Password"}
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <ErrorNote>{error}</ErrorNote>
        <SubmitButton busy={loading}>{bn ? "সাইন ইন করুন" : "Sign in"}</SubmitButton>
      </form>
      <GoogleButton onClick={google} disabled={loading} />
    </AuthShell>
  );
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <Login />
    </Suspense>
  );
}
