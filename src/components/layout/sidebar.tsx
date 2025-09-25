'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  BarChart3,
  Package,
  TrendingUp,
  ShoppingCart,
  Users,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Database,
  Brain,
  Settings,
  Search,
  Bell,
  Home,
  FileText,
  PieChart,
  Activity,
  Filter,
  Download,
  RefreshCw,
  HelpCircle,
  LogOut,
  Moon,
  Sun,
  Monitor,
  Menu,
  X
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface SidebarProps {
  className?: string
}

const mainMenuItems = [
  {
    title: 'Produtos & Estoque',
    href: '/produtos',
    icon: Package,
    description: 'Gestão de produtos',
    count: 1245
  },
  {
    title: 'Análise de Vendas',
    href: '/vendas',
    icon: TrendingUp,
    description: 'Métricas e análises',
    badge: 'Hot'
  },
  {
    title: 'Análise Preditiva',
    href: '/analise-preditiva',
    icon: Brain,
    description: 'ML & Previsões',
    badge: 'AI'
  },
  {
    title: 'IA & Preditiva',
    href: '/ia',
    icon: Brain,
    description: 'Machine Learning',
    badge: 'AI'
  },
  {
    title: 'Relatórios',
    href: '/relatorios',
    icon: BarChart3,
    description: 'Relatórios detalhados'
  },
  {
    title: 'Clientes',
    href: '/clientes',
    icon: Users,
    description: 'Gestão de clientes',
    count: 892
  }
]

const secondaryMenuItems = [
  {
    title: 'Histórico',
    href: '/historico',
    icon: Calendar,
    description: 'Histórico de operações'
  },
  {
    title: 'Configurações',
    href: '/configuracoes',
    icon: Settings,
    description: 'Configurações do sistema'
  },
  {
    title: 'Atividades',
    href: '/atividades',
    icon: Activity,
    description: 'Log de atividades'
  },
  {
    title: 'Ajuda',
    href: '/ajuda',
    icon: HelpCircle,
    description: 'Central de ajuda'
  }
]

export function Sidebar({ className }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('light')
  const [notifications, setNotifications] = useState(3)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const pathname = usePathname()

  const handleRefresh = async () => {
    setIsRefreshing(true)
    // Simular refresh
    await new Promise(resolve => setTimeout(resolve, 1000))
    setIsRefreshing(false)
  }

  const handleThemeChange = () => {
    const themes = ['light', 'dark', 'system'] as const
    const currentIndex = themes.indexOf(theme)
    const nextTheme = themes[(currentIndex + 1) % themes.length]
    setTheme(nextTheme)
  }

  const getThemeIcon = () => {
    switch (theme) {
      case 'light': return Sun
      case 'dark': return Moon
      default: return Monitor
    }
  }

  const ThemeIcon = getThemeIcon()

  const filteredMenuItems = mainMenuItems.filter(item =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className={cn(
      'flex flex-col bg-white border-r border-slate-200 transition-all duration-300 h-full min-h-screen shadow-lg',
      collapsed ? 'w-16' : 'w-80',
      className
    )}>
      {/* Header */}
      <div className="p-4 border-b border-slate-200 bg-gradient-to-r from-blue-50 to-indigo-50">
        <div className="flex items-center justify-between">
          {!collapsed && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                <Database className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900">Dashboard</h1>
                <p className="text-xs text-slate-600">Sistema loja_fisica</p>
              </div>
            </div>
          )}
          <div className="flex items-center gap-2">
            {!collapsed && (
              <button
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="p-2 hover:bg-white/50 rounded-lg transition-colors"
                title="Atualizar dados"
              >
                <RefreshCw className={cn(
                  'h-4 w-4 text-slate-600',
                  isRefreshing && 'animate-spin'
                )} />
              </button>
            )}
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="p-2 hover:bg-white/50 rounded-lg transition-colors"
              title={collapsed ? 'Expandir sidebar' : 'Recolher sidebar'}
            >
              {collapsed ? (
                <Menu className="h-4 w-4 text-slate-600" />
              ) : (
                <X className="h-4 w-4 text-slate-600" />
              )}
            </button>
          </div>
        </div>

        {/* Search Bar */}
        {!collapsed && (
          <div className="mt-4 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Pesquisar..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        )}
      </div>

      {/* Quick Actions */}
      {!collapsed && (
        <div className="p-4 border-b border-slate-200 bg-slate-50">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
            Ações Rápidas
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <button className="p-3 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-left">
              <Download className="h-4 w-4 text-blue-500 mb-1" />
              <div className="text-xs font-medium text-slate-700">Exportar</div>
            </button>
            <button className="p-3 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-left">
              <Filter className="h-4 w-4 text-green-500 mb-1" />
              <div className="text-xs font-medium text-slate-700">Filtros</div>
            </button>
          </div>
        </div>
      )}

      {/* Main Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {!collapsed && (
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
            Menu Principal
          </h3>
        )}

        {filteredMenuItems.map((item) => {
          const isActive = pathname === item.href
          const Icon = item.icon

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 group relative',
                isActive
                  ? 'bg-blue-50 text-blue-700 border border-blue-200'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              )}
            >
              <Icon className={cn(
                'h-5 w-5 transition-colors flex-shrink-0',
                isActive ? 'text-blue-600' : 'text-slate-500 group-hover:text-slate-700'
              )} />

              {!collapsed && (
                <>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-medium truncate">
                        {item.title}
                      </div>
                      <div className="flex items-center gap-2">
                        {item.badge && (
                          <span className={cn(
                            'px-2 py-0.5 text-xs font-medium rounded-full',
                            item.badge === 'Novo' && 'bg-green-100 text-green-700',
                            item.badge === 'Hot' && 'bg-red-100 text-red-700',
                            item.badge === 'AI' && 'bg-purple-100 text-purple-700'
                          )}>
                            {item.badge}
                          </span>
                        )}
                        {item.count && (
                          <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded-full">
                            {item.count}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {item.description}
                    </div>
                  </div>
                </>
              )}

              {isActive && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600 rounded-r"></div>
              )}
            </Link>
          )
        })}

        {/* Secondary Menu */}
        {!collapsed && (
          <div className="pt-6">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Ferramentas
            </h3>
            {secondaryMenuItems.map((item) => {
              const isActive = pathname === item.href
              const Icon = item.icon

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors group',
                    isActive
                      ? 'bg-slate-100 text-slate-900'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  )}
                >
                  <Icon className={cn(
                    'h-4 w-4 transition-colors',
                    isActive ? 'text-slate-700' : 'text-slate-500 group-hover:text-slate-700'
                  )} />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">
                      {item.title}
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-200 bg-slate-50">
        {!collapsed ? (
          <div className="space-y-3">
            {/* Theme Selector */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700">Tema</span>
              <button
                onClick={handleThemeChange}
                className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <ThemeIcon className="h-4 w-4 text-slate-600" />
                <span className="text-xs text-slate-600 capitalize">{theme}</span>
              </button>
            </div>

            {/* Notifications */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-700">Notificações</span>
              <div className="relative">
                <Bell className="h-5 w-5 text-slate-600" />
                {notifications > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                    {notifications}
                  </span>
                )}
              </div>
            </div>

            {/* System Info */}
            <div className="text-xs text-slate-500 space-y-1">
              <div className="flex justify-between">
                <span>Versão:</span>
                <span>v2.1.0</span>
              </div>
              <div className="flex justify-between">
                <span>Status:</span>
                <span className="text-green-600">● Online</span>
              </div>
              <div className="flex justify-between">
                <span>Banco:</span>
                <span>MySQL</span>
              </div>
            </div>

            {/* Logout Button */}
            <button className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors">
              <LogOut className="h-4 w-4" />
              Sair do Sistema
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <button
              onClick={handleThemeChange}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              title={`Tema: ${theme}`}
            >
              <ThemeIcon className="h-4 w-4 text-slate-600" />
            </button>
            <div className="relative">
              <Bell className="h-4 w-4 text-slate-600" />
              {notifications > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-3 w-3"></span>
              )}
            </div>
            <button
              className="p-2 hover:bg-red-50 rounded-lg transition-colors"
              title="Sair do Sistema"
            >
              <LogOut className="h-4 w-4 text-red-600" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}