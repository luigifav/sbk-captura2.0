'use client';

import { useState, useEffect } from 'react';
import {
  Search,
  Bell,
  ChevronDown,
  LogOut,
  BarChart3,
  Users,
  Zap,
  Clock,
  FileText,
  ChevronLeft,
  AlertTriangle,
  AlertCircle,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { mockClientesOps } from '@/lib/mocks/clientes-ops';

const navItems = [
  { icon: BarChart3, label: 'Dashboard Operacional', href: '/ops/dashboard' },
  { icon: AlertTriangle, label: 'Dashboard Executivo', href: '/ops/executivo' },
  { icon: Users, label: 'Clientes', href: '/ops/clientes' },
  { icon: Zap, label: 'Captura (CNJ)', href: '/ops/captura' },
  { icon: Clock, label: 'Retry e Timeout', href: '/ops/retry-timeout' },
  { icon: FileText, label: 'Registro de Captura', href: '/ops/registro' },
];

export default function OpsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [showClientSelector, setShowClientSelector] = useState(false);
  const [selectedClient, setSelectedClient] = useState(mockClientesOps[0]);
  const [showSearch, setShowSearch] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowSearch(true);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'b') {
        e.preventDefault();
        setCollapsed(!collapsed);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [collapsed]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ativo':
        return 'bg-success-light text-success-foreground';
      case 'inativo':
        return 'bg-neutral-200 text-neutral-700';
      case 'suspenso':
        return 'bg-danger-light text-danger-foreground';
      default:
        return 'bg-neutral-200 text-neutral-700';
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-brand-offwhite">
      <aside
        className={`${
          collapsed ? 'w-20' : 'w-64'
        } flex flex-col text-white transition-all duration-300 ease-in-out`}
        style={{
          background:
            'linear-gradient(180deg, #023631 0%, #012824 100%)',
        }}
      >
        <div className="flex items-center justify-between p-5 border-b border-white/10">
          {!collapsed && (
            <div className="flex flex-col leading-tight">
              <span className="text-lg font-semibold tracking-wide text-white">
                SBK
              </span>
              <span className="text-[10px] font-semibold text-white/60 tracking-[0.2em]">
                CAPTURA OPS
              </span>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1 hover:bg-white/10 rounded-md transition-colors"
            title={collapsed ? 'Expandir' : 'Colapsar'}
          >
            <ChevronLeft
              size={18}
              className={`transition-transform text-white/70 ${
                collapsed ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>

        <nav className="flex-1 px-3 py-5">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/');

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors text-sm ${
                      isActive
                        ? 'bg-white/10 text-white font-semibold'
                        : 'text-white/70 hover:bg-white/5 hover:text-white font-light'
                    } ${collapsed ? 'justify-center' : ''}`}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon size={18} className="shrink-0" />
                    {!collapsed && <span className="flex-1">{item.label}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-white/10 p-4 space-y-3">
          <div
            className={`flex items-center ${
              collapsed ? 'justify-center' : 'gap-3'
            } p-2 rounded-md hover:bg-white/5 transition-colors cursor-pointer`}
          >
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-semibold bg-white/10 ring-1 ring-white/20">
              JA
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">
                  João Admin
                </p>
                <p className="text-xs text-white/60 truncate">admin</p>
              </div>
            )}
          </div>

          <button
            className={`w-full flex items-center ${
              collapsed ? 'justify-center' : 'gap-2'
            } px-3 py-2 text-sm text-white/70 hover:text-white hover:bg-white/5 rounded-md transition-colors font-light`}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut size={16} />
            {!collapsed && <span>Sair</span>}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <div
          className="text-white px-6 py-2 text-center text-xs font-semibold tracking-wide"
          style={{ backgroundColor: '#075056' }}
        >
          Portal Interno SBK, uso operacional
        </div>

        <header className="border-b border-neutral-200 bg-white h-16 flex items-center px-6 gap-4">
          <div className="flex-1 flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-brand font-semibold">
              <AlertCircle size={16} />
              <span>Operacional</span>
            </div>

            <div className="relative">
              <button
                onClick={() => setShowClientSelector(!showClientSelector)}
                className="flex items-center gap-2 px-3 py-2 rounded-md bg-brand-offwhite hover:bg-neutral-200 text-brand text-sm font-medium transition-colors border border-neutral-200"
                title="Selecionar cliente em foco"
              >
                <span className="truncate max-w-xs">{selectedClient.nome}</span>
                <ChevronDown size={14} className="text-brand/60" />
              </button>

              {showClientSelector && (
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowClientSelector(false)}
                />
              )}

              {showClientSelector && (
                <div className="absolute top-full left-0 mt-2 w-80 bg-white border border-neutral-200 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
                  {mockClientesOps.map((client) => (
                    <button
                      key={client.id}
                      onClick={() => {
                        setSelectedClient(client);
                        setShowClientSelector(false);
                      }}
                      className={`w-full text-left px-4 py-3 border-b border-neutral-100 hover:bg-brand-offwhite transition-colors flex items-center justify-between ${
                        selectedClient.id === client.id ? 'bg-brand-offwhite' : ''
                      }`}
                    >
                      <div>
                        <p className="text-sm font-medium text-brand">
                          {client.nome}
                        </p>
                        <p className="text-xs text-neutral-500 font-light">
                          {client.id} · {client.plano}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide ${getStatusColor(client.status)}`}
                      >
                        {client.status}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => setShowSearch(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-md bg-brand-offwhite hover:bg-neutral-200 text-neutral-500 hover:text-brand text-sm transition-colors"
          >
            <Search size={16} />
            <kbd className="hidden sm:inline text-[10px] bg-white px-1.5 py-0.5 rounded border border-neutral-200 font-mono">
              Cmd K
            </kbd>
          </button>

          <button
            className="p-2 hover:bg-brand-offwhite rounded-md transition-colors relative"
            title="Notificações"
          >
            <Bell size={18} className="text-brand" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-danger rounded-full ring-2 ring-white"></span>
          </button>

          <div className="flex items-center gap-2 px-2 py-1.5 hover:bg-brand-offwhite rounded-md transition-colors cursor-pointer">
            <div className="w-9 h-9 bg-brand rounded-full flex items-center justify-center text-white text-xs font-semibold">
              JA
            </div>
            <div className="text-left hidden md:block">
              <p className="text-sm font-semibold text-brand leading-tight">
                João Admin
              </p>
              <p className="text-[11px] text-neutral-500 font-light leading-tight">
                admin
              </p>
            </div>
            <ChevronDown size={14} className="text-neutral-500" />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-brand-offwhite">
          <div className="mx-auto max-w-7xl p-6 lg:p-8">{children}</div>
        </main>
      </div>

      {showSearch && (
        <div
          className="fixed inset-0 z-50 bg-brand/40 backdrop-blur-sm"
          onClick={() => setShowSearch(false)}
        >
          <div
            className="fixed inset-x-0 top-0 z-50 pt-12 px-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto max-w-2xl">
              <div className="relative">
                <Search className="absolute left-3 top-3 text-neutral-400" size={18} />
                <input
                  type="text"
                  placeholder="Buscar clientes, processos, alertas..."
                  autoFocus
                  className="w-full pl-10 pr-4 py-3 bg-white border border-neutral-200 rounded-lg text-brand placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-brand shadow-lg"
                  onKeyDown={(e) => e.key === 'Escape' && setShowSearch(false)}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
