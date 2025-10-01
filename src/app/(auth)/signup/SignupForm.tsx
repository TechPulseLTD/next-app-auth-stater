"use client";

import { useState, useTransition } from "react";
import { signup } from "@/actions/signup";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";

export default function SignupForm() {
  const [isPending, startTransition] = useTransition();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      try {
        await signup(form.email, form.password, form.name);
        setSuccess(true);
        setError(null);
      } catch (err: any) {
        setError(err.message || "Failed to sign up");
      }
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-md mx-auto p-6 space-y-4 bg-primary/30 rounded-2xl border-1 shadow"
    >
      <h2 className="text-xl font-semibold text-center text-background">Create an Account</h2>
      {error && <p className="text-red-500 text-sm">{error}</p>}
      {success && <p className="text-green-600 text-sm">Account created! You can now log in.</p>}
      <Input
        type="text"
        placeholder="Your Name"
        value={form.name}
        onChange={(e) => setForm({ ...form, name: e.target.value })}
        className="bg-background"
      />
      <Input
        type="email"
        placeholder="m@example.com"
        required
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
        className="bg-background"
      />
      <Input
        type="password"
        placeholder="Password"
        required
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
        className="bg-background"
      />
      <Button
        type="submit"
        disabled={isPending}
        className="w-full cursor-pointer"
      >
        {isPending ? "Signing up..." : "Sign Up"}
      </Button>
      <div className="text-center text-sm text-background">
        Already have an account?{" "}
        <Link href="/login" className="underline underline-offset-4 text-background hover:text-primary">
          Login
        </Link>
      </div>
    </form>

  );
}
