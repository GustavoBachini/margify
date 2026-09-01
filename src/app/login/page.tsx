"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TrendingUp } from "lucide-react";
import { BeamsBackground } from "@/components/ui/beams-background";
import { Field } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (isSupabaseConfigured && supabase) {
      setLoading(true);
      const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
      setLoading(false);
      if (loginError) {
        const authMessages: Record<string, string> = {
          invalid_credentials: "E-mail ou senha incorretos.",
          email_not_confirmed: "Confirme o e-mail da conta antes de entrar.",
          user_banned: "Esta conta foi bloqueada.",
        };
        setError((loginError.code ? authMessages[loginError.code] : undefined) ?? `Não foi possível entrar: ${loginError.message}`);
        return;
      }
    }

    router.push("/dashboard");
  }

  return (
    <BeamsBackground intensity="medium">
      <div
        className="w-full max-w-md border border-white/15 bg-[#211f1c]/90 p-10 shadow-[0_24px_80px_rgba(0,0,0,0.58)] backdrop-blur-xl"
        style={{ animation: "slideUp 0.4s ease" }}
      >
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-[#1a1715]">
            <TrendingUp className="h-6 w-6" strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Margify</h1>
            <p className="mt-1 text-sm text-gray-medium">Entre na sua conta para continuar</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <Field
            label="E-mail"
            type="email"
            required
            autoComplete="email"
            placeholder="voce@exemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium tracking-wide text-white uppercase">
                Senha
              </span>
              <Link href="#" className="text-xs font-medium text-primary hover:text-primary-light">
                Esqueceu a senha?
              </Link>
            </div>
            <input
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-lg border border-white/10 bg-white/[0.045] px-4 py-3 text-sm text-white placeholder:text-gray-dark outline-none transition-all duration-200 focus:border-primary/70 focus:bg-white/[0.07] focus:shadow-[0_0_0_3px_rgba(217,119,87,0.12)]"
            />
          </div>

          {error && <p className="text-center text-xs font-medium text-error">{error}</p>}

          <Button type="submit" className="mt-2 w-full" disabled={loading}>
            {loading ? "Entrando..." : "Entrar"}
          </Button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-white/10" />
          <span className="text-xs text-gray-dark">ou</span>
          <div className="h-px flex-1 bg-white/10" />
        </div>

        <p className="text-center text-sm text-gray-medium">
          Ainda não tem conta?{" "}
          <Link href="#" className="font-medium text-primary hover:text-primary-light">
            Criar conta grátis
          </Link>
        </p>
      </div>
    </BeamsBackground>
  );
}
