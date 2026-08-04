"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  BarChart3,
  Calculator,
  ClipboardList,
  CreditCard,
  FileText,
  Home,
  LogOut,
  Menu,
  MessagesSquare,
  Package,
  PiggyBank,
  ShieldCheck,
  ShoppingCart,
  Store,
  TrendingUp,
  Trophy,
  Truck,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { usePlano } from "@/lib/license/plan";

type NavItem = {
  label: string;
  href?: string;
  icon: LucideIcon;
  comingSoon?: boolean;
  badge?: string;
  children?: { label: string; href: string }[];
};

type NavGroup = {
  label?: string;
  items: NavItem[];
};

const NAV_GROUPS: NavGroup[] = [
  { items: [{ label: "Início", href: "/dashboard", icon: Home }] },
  {
    label: "Operacional",
    items: [
      { label: "Estoque", href: "/dashboard/estoque", icon: Package },
      {
        label: "Vendas",
        href: "/dashboard/vendas",
        icon: ShoppingCart,
        children: [
          { label: "Vendas Finalizadas", href: "/dashboard/vendas" },
          { label: "Vendas em Andamento", href: "/dashboard/vendas?tab=andamento" },
        ],
      },
      { label: "Clientes", href: "/dashboard/clientes", icon: Users },
      { label: "Fornecedores", href: "/dashboard/fornecedores", icon: Truck },
      { label: "Garantias", href: "/dashboard/garantias", icon: ShieldCheck },
      { label: "Documentos", href: "/dashboard/documentos", icon: FileText },
      { label: "Ordem de Serviço", icon: ClipboardList, comingSoon: true },
    ],
  },
  {
    label: "Financeiro",
    items: [
      { label: "Meu Capital", href: "/dashboard/financeiro", icon: PiggyBank },
      { label: "Relatórios", href: "/dashboard/relatorios", icon: BarChart3 },
    ],
  },
  {
    label: "Social",
    items: [
      { label: "Marketplace", href: "/dashboard/marketplace", icon: Store },
      { label: "Comunidade Pro", href: "/dashboard/comunidade", icon: MessagesSquare, badge: "5+" },
      { label: "Premiações", href: "/dashboard/premiacoes", icon: Trophy },
    ],
  },
  {
    label: "Utilitários",
    items: [{ label: "Calculadora", href: "/dashboard/precificacao", icon: Calculator }],
  },
  {
    label: "Sistema",
    items: [{ label: "Planos", href: "/dashboard/planos", icon: CreditCard }],
  },
];

function isActive(pathname: string, href?: string) {
  if (!href) return false;
  return href === "/dashboard" ? pathname === href : pathname.startsWith(href);
}

function isSubActive(pathname: string, search: string, href: string) {
  const [targetPath, targetQuery] = href.split("?");
  if (pathname !== targetPath) return false;
  const targetTab = new URLSearchParams(targetQuery ?? "").get("tab");
  const currentTab = new URLSearchParams(search).get("tab");
  return targetTab === currentTab;
}

function NavLink({
  item,
  pathname,
  search,
  onNavigate,
}: {
  item: NavItem;
  pathname: string;
  search: string;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;

  if (item.comingSoon || !item.href) {
    return (
      <div className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-dark">
        <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
        <span className="flex-1">{item.label}</span>
        <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-gray-medium uppercase">
          Em breve
        </span>
      </div>
    );
  }

  const active = isActive(pathname, item.href);

  return (
    <>
      <Link
        href={item.href}
        onClick={onNavigate}
        className={cn(
          "flex items-center gap-3 rounded-lg border-l-[3px] border-transparent px-3 py-2.5 text-sm font-medium text-gray-medium transition-colors duration-200 hover:bg-[rgba(91,110,255,0.1)] hover:text-primary-light",
          active && "border-primary bg-[rgba(91,110,255,0.2)] text-primary"
        )}
      >
        <Icon className="h-[18px] w-[18px]" strokeWidth={2} />
        <span className="flex-1">{item.label}</span>
        {item.badge && (
          <span className="rounded-full bg-success px-1.5 py-0.5 text-[10px] font-bold text-white">
            {item.badge}
          </span>
        )}
      </Link>
      {item.children && active && (
        <div className="animate-in fade-in slide-in-from-top-1 mt-0.5 mb-1 ml-[34px] flex flex-col gap-0.5 border-l border-white/10 pl-3 duration-200 fill-mode-both">
          {item.children.map((child) => {
            const childActive = isSubActive(pathname, search, child.href);
            return (
              <Link
                key={child.href}
                href={child.href}
                onClick={onNavigate}
                className={cn(
                  "rounded-md px-2.5 py-1.5 text-xs font-medium text-gray-medium transition-colors duration-200 hover:bg-[rgba(91,110,255,0.1)] hover:text-primary-light",
                  childActive && "bg-[rgba(91,110,255,0.15)] text-primary"
                )}
              >
                {child.label}
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}

function NavContent({
  pathname,
  search,
  onNavigate,
}: {
  pathname: string;
  search: string;
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const { isPro } = usePlano();

  return (
    <div className="flex h-full flex-col">
      <Link href="/dashboard" onClick={onNavigate} className="flex items-center gap-2.5 px-4 py-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[linear-gradient(135deg,#5B6EFF_0%,#7B8FFF_100%)] text-white">
          <TrendingUp className="h-4 w-4" strokeWidth={2.5} />
        </div>
        <span className="text-base font-bold tracking-tight text-white">Margify</span>
      </Link>

      <nav className="no-scrollbar flex-1 overflow-y-auto px-3 pb-4">
        {NAV_GROUPS.map((group, i) => (
          <div key={group.label ?? `group-${i}`} className={cn("flex flex-col gap-1", i > 0 && "mt-5")}>
            {group.label && (
              <p className="px-3 pb-1 text-[11px] font-semibold tracking-wider text-gray-dark uppercase">
                {group.label}
              </p>
            )}
            {group.items.map((item) => (
              <NavLink key={item.label} item={item} pathname={pathname} search={search} onNavigate={onNavigate} />
            ))}
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(91,110,255,0.4)] bg-[rgba(91,110,255,0.2)] text-xs font-semibold text-white">
              GB
            </div>
            <div className="flex flex-col leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-medium text-white">Guto Brantes</span>
                <span
                  className={cn(
                    "rounded border px-1.5 py-0.5 text-[10px] font-semibold",
                    isPro
                      ? "border-[rgba(16,185,129,0.3)] bg-[rgba(16,185,129,0.1)] text-success"
                      : "border-[rgba(91,110,255,0.3)] bg-[rgba(91,110,255,0.1)] text-primary"
                  )}
                >
                  {isPro ? "PRO" : "FREE"}
                </span>
              </div>
              <span className="text-xs text-gray-medium">gutobrantes@gmail.com</span>
            </div>
          </div>
          <button
            aria-label="Sair"
            onClick={() => {
              onNavigate?.();
              router.push("/login");
            }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[rgba(91,110,255,0.3)] bg-[rgba(91,110,255,0.1)] text-primary transition-colors hover:bg-[rgba(91,110,255,0.2)]"
          >
            <LogOut className="h-[18px] w-[18px]" strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );
}

export function Sidebar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] flex-col border-r border-white/10 bg-[linear-gradient(180deg,#1A1D2E_0%,#2A2D3D_100%)] md:flex">
        <NavContent pathname={pathname} search={search} />
      </aside>

      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-white/10 bg-[rgba(26,29,46,0.95)] px-4 backdrop-blur-lg md:hidden">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[linear-gradient(135deg,#5B6EFF_0%,#7B8FFF_100%)] text-white">
            <TrendingUp className="h-4 w-4" strokeWidth={2.5} />
          </div>
          <span className="text-base font-bold tracking-tight text-white">Margify</span>
        </Link>
        <button
          aria-label="Menu"
          onClick={() => setOpen(true)}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(91,110,255,0.3)] bg-[rgba(91,110,255,0.1)] text-primary"
        >
          <Menu className="h-5 w-5" />
        </button>
      </header>

      <div className={cn("fixed inset-0 z-50 md:hidden", open ? "pointer-events-auto" : "pointer-events-none")}>
        <div
          className={cn(
            "absolute inset-0 bg-black/60 transition-opacity duration-300 ease-out",
            open ? "opacity-100" : "opacity-0"
          )}
          onClick={() => setOpen(false)}
        />
        <div
          className={cn(
            "absolute inset-y-0 left-0 flex w-[280px] flex-col border-r border-white/10 bg-[linear-gradient(180deg,#1A1D2E_0%,#2A2D3D_100%)] transition-transform duration-300 ease-out",
            open ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <button
            aria-label="Fechar menu"
            onClick={() => setOpen(false)}
            className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full text-gray-medium transition-colors duration-200 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
          <NavContent pathname={pathname} search={search} onNavigate={() => setOpen(false)} />
        </div>
      </div>
    </>
  );
}
