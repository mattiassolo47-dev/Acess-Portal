"use client";

import { useEffect, useState, type FormEvent } from "react";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { APIError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export default function RegisterPage() {
  const { isLoading, register, user } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoading && user) {
      router.replace("/dashboard");
    }
  }, [isLoading, router, user]);

  function validateForm() {
    if (!/\S+@\S+\.\S+/.test(email)) {
      toast.error("Enter a valid email address");
      return false;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters");
      return false;
    }

    return true;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      await register(email, password);
      toast.success("Account created");
      router.push("/dashboard");
    } catch (error) {
      const message =
        error instanceof APIError ? error.message : "Unable to register";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="grid min-h-screen place-items-center px-4">
      <div className="grid w-full max-w-5xl gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="rounded-xl border border-line/[0.06] bg-card p-8 shadow-panel sm:p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-text-secondary">
            Get started
          </p>
          <h1 className="display-font mt-4 text-5xl text-ink">
            Create an account to gain access.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-text-secondary">
            You'll start with read-only access. An admin can modify your role later.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-line/[0.06] bg-sand p-8 shadow-panel sm:p-10"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-text-secondary">
            Register
          </p>
          <h2 className="display-font mt-3 text-3xl text-ink">Create your account</h2>

          <label className="mt-8 block">
            <span className="mb-2 block text-sm font-semibold text-text-secondary">Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-lg border border-line/10 bg-mist px-4 py-3 text-ink outline-none transition focus:border-white/20 focus:bg-[#131319] focus:ring-1 focus:ring-white/10"
            />
          </label>

          <label className="mt-5 block">
            <span className="mb-2 block text-sm font-semibold text-text-secondary">Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-line/10 bg-mist px-4 py-3 text-ink outline-none transition focus:border-white/20 focus:bg-[#131319] focus:ring-1 focus:ring-white/10"
            />
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-8 w-full rounded-lg bg-white/90 px-5 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-black transition hover:bg-white disabled:opacity-50"
          >
            {isSubmitting ? "Creating account..." : "Create account"}
          </button>
        </form>
      </div>
    </section>
  );
}
