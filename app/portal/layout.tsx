'use client';

import { useState, useEffect } from 'react';
import {
  Search,
  Bell,
  ChevronDown,
  LogOut,
  Inbox,
  BarChart3,
  FileText,
  AlertCircle,
  Code2,
  Lock,
  Settings,
  ChevronLeft,
  Home,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { icon: Inbox, label: 'Caixa de Entrada', href: '/portal/caixa-entrada', badge: 5 },
  { icon: BarChart3, label: 'Monitoramento', href: '/portal/monitoramento' },
  { icon: FileText, label: 'Documentos', href: '/portal/documentos' },
  { icon: AlertCircle, label: 'Alertas', href: '/portal/alertas' },
  { icon: Code2, label: 'API e Consumo', href: '/portal/api-consumo' },
  { icon: Lock, label: 'Credenciais PDPJ', href: '/portal/credenciais' },
  { icon: Settings, label: 'Conta e Plano', href: '/portal/conta' },
];

export default function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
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

  return (
    <div className="flex h-screen overflow-hidden bg-brand-offwhite">
      <aside
        className={`${
          collapsed ? 'w-20' : 'w-64'
        } flex flex-col border-r border-neutral-200 bg-white transition-all duration-300 ease-in-out`}
      >
        <div className="flex items-center justify-between p-5 border-b border-neutral-100">
          {!collapsed && (
            <div className="flex flex-col leading-tight">
              <span className="text-lg font-semibold text-brand tracking-wide">
                SBK
              </span>
              <span className="text-[10px] font-semibold text-brand/60 tracking-[0.2em]">
                CAPTURA
              </span>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-1 hover:bg-brand-offwhite rounded-md transition-colors"
            title={collapsed ? 'Expandir' : 'Colapsar'}
          >
            <ChevronLeft
              size={18}
              className={`transition-transform text-neutral-500 ${collapsed ? 'rotate-180' : ''}`}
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
                        ? 'bg-brand text-white font-semibold'
                        : 'text-brand/70 hover:bg-brand-offwhite hover:text-brand font-light'
                    } ${collapsed ? 'justify-center' : ''}`}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon size={18} className="shrink-0" />
                    {!collapsed && (
                      <span className="flex-1">{item.label}</span>
                    )}
                    {!collapsed && item.badge && (
                      <span
                        className={`ml-auto inline-flex items-center justify-center min-w-5 h-5 px-1.5 text-[10px] font-semibold rounded-full ${
                          isActive
                            ? 'bg-white text-brand'
                            : 'bg-brand text-white'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="border-t border-neutral-100 p-4 space-y-3">
          <div
            className={`flex items-center ${
              collapsed ? 'justify-center' : 'gap-3'
            } p-2 rounded-md hover:bg-brand-offwhite transition-colors cursor-pointer`}
          >
            <div className="w-9 h-9 bg-brand rounded-full flex items-center justify-center text-white text-sm font-semibold">
              MS
            </div>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-brand truncate">
                  Maria Silva
                </p>
                <p className="text-xs text-neutral-500 truncate font-light">
                  Portal Pro
                </p>
              </div>
            )}
          </div>

          <button
            className={`w-full flex items-center ${
              collapsed ? 'justify-center' : 'gap-2'
            } px-3 py-2 text-sm text-neutral-500 hover:text-brand hover:bg-brand-offwhite rounded-md transition-colors font-light`}
            title={collapsed ? 'Logout' : undefined}
          >
            <LogOut size={16} />
            {!collapsed && <span>Sair</span>}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="border-b border-neutral-200 bg-white h-16 flex items-center px-6 gap-4">
          <div className="flex items-center gap-2 text-sm text-neutral-500 font-light">
            <Home size={16} />
            <span>/</span>
            <span className="text-brand font-medium">Portal</span>
          </div>

          <button
            onClick={() => setShowSearch(true)}
            className="ml-auto flex items-center gap-2 px-3 py-2 rounded-md bg-brand-offwhite hover:bg-neutral-200 text-neutral-500 hover:text-brand text-sm transition-colors max-w-xs"
          >
            <Search size={16} />
            <span className="font-light">Buscar...</span>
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

          <button
            className="flex items-center gap-2 px-2 py-1.5 hover:bg-brand-offwhite rounded-md transition-colors"
            title="Menu do usuário"
          >
            <div className="w-9 h-9 bg-brand rounded-full flex items-center justify-center text-white text-xs font-semibold">
              MS
            </div>
            <ChevronDown size={14} className="text-neutral-500" />
          </button>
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
                  placeholder="Buscar documentos, alertas, monitoramentos..."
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
