"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LuMail, LuUser } from "react-icons/lu";
import API_BASE_URL from "@/config/api";
import { useLanguage } from "@/context/LanguageContext";
import AuthShell, { ErrorNote, Field, GoogleButton, PasswordField, SubmitButton } from "@/components/auth/AuthShell";
import { authError, safeRedirect, saveSession, startGoogle, withRedirect } from "@/components/auth/authHelpers";

const EMPTY = { name: "", contact: "", password: "" };
const LINK = "font-medium text-[#0b7f79] hover:underline";

const Register = () => {
  const router = useRouter();
  const redirectTo = safeRedirect(useSearchParams().get("redirect"));
  const bn = useLanguage().language === "bn";

  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const bind = (name) => ({
    id: `register-${name}`,
    name,
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const [firstName, ...rest] = form.name.trim().split(/\s+/);
    const contact = form.contact.trim();
    try {
      const res = await fetch(`${API_BASE_URL}/user/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          lastName: rest.join(" "),
          ...(contact.includes("@") ? { email: contact } : { phoneNumber: contact }),
          password: form.password,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.token) throw new Error(data.message || "Registration failed");
      saveSession(data.token, data.data);
      router.push(redirectTo);
    } catch (err) {
      setError(authError(err.message, bn));
      setLoading(false);
    }
  };

  const google = () => {
    if (!startGoogle(redirectTo)) setError(bn ? "গুগল দিয়ে সাইন আপ এখন বন্ধ আছে।" : "Google sign up is not available right now.");
  };

  return (
    <AuthShell
      panelTitle={bn ? "শেখা শুরু হোক" : "Start learning"}
      panelAccent={bn ? "আজ থেকেই" : "today"}
      panelText={bn ? "একটা অ্যাকাউন্ট খুলে কোর্স, ক্লাস আর সাপোর্ট সব এক জায়গায় পান।" : "One account for your courses, classes and support."}
      title={bn ? "নতুন অ্যাকাউন্ট খুলুন" : "Create your account"}
      subtitle={
        <>
          {bn ? "আগে থেকেই অ্যাকাউন্ট আছে? " : "Already have an account? "}
          <Link href={withRedirect("/login", redirectTo)} className="font-semibold text-[#C2410C] hover:underline">
            {bn ? "সাইন ইন করুন" : "Sign in"}
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field {...bind("name")} label={bn ? "আপনার নাম" : "Your name"} Icon={LuUser} autoComplete="name" pattern=".*\S.*" required />
        <Field
          {...bind("contact")}
          label={bn ? "ইমেইল বা ফোন নম্বর" : "Email or phone number"}
          Icon={LuMail}
          type="text"
          inputMode="email"
          autoComplete="username"
          autoCapitalize="none"
          placeholder={bn ? "ইমেইল অথবা 01XXXXXXXXX" : "you@example.com or 01XXXXXXXXX"}
          required
        />
        <PasswordField {...bind("password")} label={bn ? "পাসওয়ার্ড" : "Password"} hint={bn ? "(কমপক্ষে ৪ অক্ষর)" : "(at least 4 characters)"} autoComplete="new-password" minLength={4} maxLength={20} required />
        <ErrorNote>{error}</ErrorNote>
        <SubmitButton busy={loading}>{bn ? "অ্যাকাউন্ট খুলুন" : "Create account"}</SubmitButton>
        <p className="text-center text-xs text-gray-500">
          {bn ? "অ্যাকাউন্ট খুললে আপনি আমাদের " : "By creating an account you agree to our "}
          <Link href="/terms-and-conditions" target="_blank" className={LINK}>{bn ? "শর্তাবলি" : "Terms"}</Link>
          {bn ? " ও " : " and "}
          <Link href="/privacy-policy" target="_blank" className={LINK}>{bn ? "প্রাইভেসি পলিসি" : "Privacy Policy"}</Link>
          {bn ? " মেনে নিচ্ছেন।" : "."}
        </p>
      </form>
      <GoogleButton onClick={google} disabled={loading} />
    </AuthShell>
  );
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <Register />
    </Suspense>
  );
}
