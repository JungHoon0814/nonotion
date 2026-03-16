"use client";

import Link from "next/link";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getProviders, signIn } from "next-auth/react";

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginPageShell />}>
      <LoginPageContent />
    </Suspense>
  );
}

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleEnabled, setGoogleEnabled] = useState(false);

  useEffect(() => {
    const loadProviders = async () => {
      const providers = await getProviders();
      setGoogleEnabled(Boolean(providers?.google));
    };

    loadProviders();
  }, []);

  useEffect(() => {
    if (searchParams.get("error")) {
      setError("로그인에 실패했습니다. 다시 시도해주세요.");
    }
  }, [searchParams]);

  const handleCredentialsLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
      callbackUrl,
    });

    if (result?.error) {
      setError("이메일 또는 비밀번호를 확인해주세요.");
      setSubmitting(false);
      return;
    }

    router.push(result?.url ?? callbackUrl);
    router.refresh();
  };

  const handleGoogleLogin = async () => {
    setSubmitting(true);
    await signIn("google", { callbackUrl });
  };

  return <LoginPageShell
    email={email}
    password={password}
    error={error}
    submitting={submitting}
    googleEnabled={googleEnabled}
    callbackUrl={callbackUrl}
    onEmailChange={setEmail}
    onPasswordChange={setPassword}
    onSubmit={handleCredentialsLogin}
    onGoogleLogin={handleGoogleLogin}
  />;
}

function LoginPageShell({
  email = "",
  password = "",
  error = "",
  submitting = false,
  googleEnabled = false,
  callbackUrl = "/dashboard",
  onEmailChange,
  onPasswordChange,
  onSubmit,
  onGoogleLogin,
}: {
  email?: string;
  password?: string;
  error?: string;
  submitting?: boolean;
  googleEnabled?: boolean;
  callbackUrl?: string;
  onEmailChange?: (value: string) => void;
  onPasswordChange?: (value: string) => void;
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  onGoogleLogin?: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--background)] px-4">
      <div className="w-full max-w-[380px] rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)] text-[16px] font-bold text-white">
            T
          </div>
          <h1 className="text-[20px] font-semibold tracking-tight">Team Workspace</h1>
          <p className="mt-1 text-[13px] text-[var(--muted)]">
            로컬에서는 이메일 로그인, 운영에서는 OAuth를 함께 사용할 수 있습니다.
          </p>
        </div>

        <form className="space-y-3" onSubmit={onSubmit}>
          <div>
            <label className="mb-1 block text-[12px] font-medium text-[var(--muted)]">
              이메일
            </label>
            <input
              type="email"
              value={email}
              onChange={(event) => onEmailChange?.(event.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-[14px] outline-none transition focus:border-[var(--accent)]"
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-[12px] font-medium text-[var(--muted)]">
              비밀번호
            </label>
            <input
              type="password"
              value={password}
              onChange={(event) => onPasswordChange?.(event.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-[14px] outline-none transition focus:border-[var(--accent)]"
              placeholder="8자 이상"
              autoComplete="current-password"
              required
            />
          </div>

          {error ? (
            <p className="rounded-lg bg-red-500/10 px-3 py-2 text-[12px] text-red-500">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-[var(--foreground)] px-4 py-2.5 text-[14px] font-medium text-[var(--background)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            이메일로 로그인
          </button>
        </form>

        {googleEnabled ? (
          <>
            <div className="my-4 flex items-center gap-3 text-[11px] text-[var(--muted)]">
              <div className="h-px flex-1 bg-[var(--border)]" />
              <span>또는</span>
              <div className="h-px flex-1 bg-[var(--border)]" />
            </div>

            <button
              onClick={onGoogleLogin}
              disabled={submitting}
              className="flex w-full items-center justify-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3 text-[14px] font-medium transition hover:bg-[var(--card-hover)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Google로 계속하기
            </button>
          </>
        ) : null}

        <div className="mt-6 text-center text-[12px] text-[var(--muted)]">
          계정이 없으면{" "}
          <Link href={`/signup?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="font-medium text-[var(--foreground)] underline underline-offset-4">
            회원가입
          </Link>
        </div>
      </div>
    </div>
  );
}
