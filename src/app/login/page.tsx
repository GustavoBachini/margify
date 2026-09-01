"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TrendingUp } from "lucide-react";
import { FluidParticlesBackground } from "@/components/ui/fluid-particles-background";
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
    <FluidParticlesBackground>
      <div
        className="w-full max-w-md rounded-2xl border border-white/10 bg-[rgba(42,45,61,0.6)] p-10 shadow-[0_20px_60px_rgba(0,0,0,0.3)] backdrop-blur-xl"
        style={{ animation: "slideUp 0.4s ease" }}
      >
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#5B6EFF_0%,#7B8FFF_100%)] text-white">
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
              <Link href="#" className="text-xs font-medium text-primary hover:text-[#7B8FFF]">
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
              className="rounded-lg border border-[rgba(232,234,239,0.2)] bg-[rgba(42,45,61,0.5)] px-4 py-3 text-sm text-white placeholder:text-gray-dark outline-none transition-all duration-300 focus:border-primary focus:bg-[rgba(42,45,61,0.8)] focus:shadow-[0_0_0_3px_rgba(91,110,255,0.1)]"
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
          <Link href="#" className="font-medium text-primary hover:text-[#7B8FFF]">
            Criar conta grátis
          </Link>
        </p>
      </div>
    </FluidParticlesBackground>
  );
}
