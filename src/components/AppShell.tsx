import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutDashboard,
  Globe,
  CandlestickChart as CandlestickIcon,
  BrainCircuit,
  Sparkles,
  Activity,
  GitBranch,
  FlaskConical,
  PieChart,
  Shield,
  Network,
  ShieldCheck,
  PanelLeft,
  Search,
  Bell,
  Menu,
  X,
  Check,
  Pause,
  Play,
} from 'lucide-react';
import type { AlertItem, MarketInstrument, RouteId } from '../types/trading';
import { formatPrice } from '../data/marketData';

interface AppShellProps {
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
  instruments: MarketInstrument[];
  onSelectInstrument: (symbol: string, goToTerminal?: boolean) => void;
  alerts: AlertItem[];
  onMarkAllRead: () => void;
  liveFeedActive: boolean;
  onToggleLiveFeed: () => void;
  children: React.ReactNode;
}

interface NavGroup {
  label: string;
  items: { id: RouteId; label: string; icon: React.ComponentType<{ className?: string }> }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Core',
    items: [
      { id: 'main-dashboard', label: 'Main Dashboard', icon: LayoutDashboard },
      { id: 'market-overview', label: 'Market Overview', icon: Globe },
      { id: 'advanced-trading-terminal', label: 'Trading Terminal', icon: CandlestickIcon },
    ],
  },
  {
    label: 'Intelligence',
    items: [
      { id: 'ai-intelligence-dashboard', label: 'AI Intelligence', icon: BrainCircuit },
      { id: 'ai-market-analyst', label: 'AI Market Analyst', icon: Sparkles },
      { id: 'predictions-market-behaviour', label: 'Predictions & Regime', icon: Activity },
    ],
  },
  {
    label: 'Execution',
    items: [
      { id: 'strategy-builder', label: 'Strategy & Backtest', icon: GitBranch },
      { id: 'paper-trading', label: 'Paper Trading', icon: FlaskConical },
    ],
  },
  {
    label: 'Portfolio & Risk',
    items: [
      { id: 'portfolio-management', label: 'Portfolio', icon: PieChart },
      { id: 'risk-management', label: 'Risk Management', icon: Shield },
    ],
  },
  {
    label: 'Infrastructure',
    items: [
      { id: 'broker-connections', label: 'Broker Connections', icon: Network },
      { id: 'admin-dashboard', label: 'Administration', icon: ShieldCheck },
    ],
  },
];

export function AppShell({
  activeRoute,
  onNavigate,
  instruments,
  onSelectInstrument,
  alerts,
  onMarkAllRead,
  liveFeedActive,
  onToggleLiveFeed,
  children,
}: AppShellProps) {
  const [collapsed, setCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('tradeiq-sidebar-collapsed') === '1';
    } catch {
      return false;
    }
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const alertsRef = useRef<HTMLDivElement>(null);

  const unreadCount = alerts.filter((a) => !a.read).length;

  useEffect(() => {
    try {
      localStorage.setItem('tradeiq-sidebar-collapsed', collapsed ? '1' : '0');
    } catch {
      // ignore storage quota errors
    }
  }, [collapsed]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        setSearchFocused(true);
      } else if (e.key === 'Escape') {
        setSearchFocused(false);
        setAlertsOpen(false);
      }
    }
    function handleClickOutside(e: MouseEvent) {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (alertsRef.current && !alertsRef.current.contains(e.target as Node)) {
        setAlertsOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matchedInstruments = instruments.filter(
      (i) =>
        !q ||
        i.symbol.toLowerCase().includes(q) ||
        i.name.toLowerCase().includes(q) ||
        i.categoryLabel.toLowerCase().includes(q)
    );
    const matchedPages = NAV_GROUPS.flatMap((g) => g.items).filter(
      (p) => q && p.label.toLowerCase().includes(q)
    );
    return { matchedInstruments: matchedInstruments.slice(0, 6), matchedPages: matchedPages.slice(0, 4) };
  }, [instruments, searchQuery]);

  const handleNavClick = (id: RouteId) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-dark-background text-dark-on-background">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Collapsible Left Sidebar */}
      <aside
        aria-label="Application navigation"
        className={[
          'fixed inset-y-0 left-0 z-50 lg:static shrink-0 bg-dark-surface-container-low border-r border-dark-outline-variant flex flex-col justify-between transition-[width,transform] duration-200 ease-out',
          collapsed ? 'lg:w-[68px]' : 'lg:w-[236px]',
          'w-[236px]',
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        ].join(' ')}
      >
        <div className="flex flex-col min-h-0">
          {/* Brand Header */}
          <div className="h-14 px-gutter-md flex items-center justify-between border-b border-dark-outline-variant shrink-0">
            <button
              type="button"
              onClick={() => handleNavClick('main-dashboard')}
              className="flex items-center gap-gutter-sm text-left min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-dark-secondary rounded"
              aria-label="NextMind TradeIQ Home"
            >
              <div className="w-8 h-8 rounded bg-electric-blue flex items-center justify-center shrink-0">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M4 17L9.5 11.5L13.5 15L20 7"
                    stroke="#FFFFFF"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="20" cy="7" r="2.2" fill="#4CD7F6" />
                </svg>
              </div>
              {!collapsed && (
                <div className="flex flex-col truncate lg:flex">
                  <span className="font-headline text-title-md text-dark-on-surface leading-none font-semibold whitespace-nowrap">
                    NextMind
                  </span>
                  <span className="font-mono text-mono-sm text-dark-secondary leading-none mt-1 whitespace-nowrap">
                    TradeIQ
                  </span>
                </div>
              )}
              {collapsed && (
                <div className="flex flex-col lg:hidden">
                  <span className="font-headline text-title-md text-dark-on-surface leading-none font-semibold">
                    NextMind
                  </span>
                  <span className="font-mono text-mono-sm text-dark-secondary leading-none mt-1">
                    TradeIQ
                  </span>
                </div>
              )}
            </button>

            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden lg:flex w-7 h-7 rounded items-center justify-center text-dark-on-surface-variant hover:text-dark-on-surface hover:bg-dark-surface-container-high transition-colors duration-100 shrink-0"
            >
              <PanelLeft className="w-[18px] h-[18px]" />
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
              className="lg:hidden flex w-7 h-7 rounded items-center justify-center text-dark-on-surface-variant hover:text-dark-on-surface hover:bg-dark-surface-container-high"
            >
              <X className="w-[18px] h-[18px]" />
            </button>
          </div>

          {/* Navigation Groups */}
          <nav
            aria-label="Primary navigation"
            className="p-gutter-sm flex flex-col gap-gutter-md overflow-y-auto flex-1"
          >
            {NAV_GROUPS.map((group) => (
              <div key={group.label} className="flex flex-col gap-gutter-xs">
                <span
                  className={`px-gutter-sm font-label text-[11px] tracking-wider font-semibold text-dark-outline uppercase ${
                    collapsed ? 'lg:hidden' : ''
                  }`}
                >
                  {group.label}
                </span>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeRoute === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      title={collapsed ? item.label : undefined}
                      className={[
                        'w-full flex items-center gap-gutter-sm px-gutter-sm py-2 rounded transition-colors duration-100 text-left',
                        collapsed ? 'lg:justify-center lg:px-0' : '',
                        isActive
                          ? 'bg-dark-surface-container-high text-dark-secondary border border-dark-outline-variant'
                          : 'text-dark-on-surface-variant hover:text-dark-on-surface hover:bg-dark-surface-container border border-transparent',
                      ].join(' ')}
                    >
                      <Icon className="w-[18px] h-[18px] shrink-0" />
                      <span
                        className={`whitespace-nowrap truncate ${
                          isActive ? 'font-label text-label-lg font-semibold' : 'font-body text-body-sm'
                        } ${collapsed ? 'lg:hidden' : ''}`}
                      >
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-gutter-sm border-t border-dark-outline-variant shrink-0">
          <button
            type="button"
            onClick={onToggleLiveFeed}
            title={liveFeedActive ? 'Pause simulated live feed' : 'Resume simulated live feed'}
            className={`w-full flex items-center gap-gutter-sm p-gutter-sm rounded bg-dark-surface-container hover:bg-dark-surface-container-high transition-colors duration-100 text-left ${
              collapsed ? 'lg:justify-center' : ''
            }`}
          >
            <span
              role="status"
              aria-label={liveFeedActive ? 'Live feed active' : 'Live feed paused'}
              className={`inline-block w-2 h-2 rounded-full shrink-0 ${
                liveFeedActive ? 'bg-bullish' : 'bg-warning'
              }`}
            />
            <div className={`flex flex-col min-w-0 flex-1 ${collapsed ? 'lg:hidden' : ''}`}>
              <span className="font-label text-label-sm font-semibold text-dark-on-surface whitespace-nowrap">
                FIX / WebSocket
              </span>
              <span className="font-mono text-[11px] text-dark-on-surface-variant tabular-nums whitespace-nowrap">
                {liveFeedActive ? '12ms · 5 Venues' : 'Paused · Demo Feed'}
              </span>
            </div>
            <span className={`text-dark-outline ${collapsed ? 'lg:hidden' : ''}`}>
              {liveFeedActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Top Header */}
        <header className="h-14 px-page-margin bg-dark-surface-container-low border-b border-dark-outline-variant flex items-center justify-between gap-gutter-md sticky top-0 z-30">
          <div className="flex items-center gap-gutter-sm flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant hover:text-dark-on-surface shrink-0"
            >
              <Menu className="w-[18px] h-[18px]" />
            </button>

            <div ref={searchBoxRef} className="relative flex-1 max-w-md min-w-0">
              <Search
                className="w-4 h-4 text-dark-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                aria-label="Search markets or ask TradeIQ"
                placeholder="Search ticker, FX pair, or ask TradeIQ (⌘K)"
                className="w-full h-9 pl-9 pr-3 rounded bg-dark-surface-container-lowest border border-dark-outline-variant text-body-sm text-dark-on-surface placeholder:text-dark-outline focus:outline-none focus-visible:ring-2 focus-visible:ring-dark-secondary"
              />

              {searchFocused && (
                <div className="absolute left-0 right-0 top-11 z-40 rounded-md bg-dark-surface-container border border-dark-outline-variant shadow-xl overflow-hidden">
                  <div className="px-3 py-2 border-b border-dark-outline-variant flex items-center justify-between text-[11px] font-label text-dark-outline uppercase">
                    <span>Markets</span>
                    <span>Click to open terminal</span>
                  </div>
                  <div className="max-h-60 overflow-y-auto divide-y divide-dark-outline-variant/60">
                    {searchResults.matchedInstruments.length === 0 ? (
                      <div className="px-3 py-3 text-body-sm text-dark-on-surface-variant">
                        No matching instruments. Try asking AI Market Analyst.
                      </div>
                    ) : (
                      searchResults.matchedInstruments.map((inst) => (
                        <button
                          key={inst.symbol}
                          type="button"
                          onClick={() => {
                            onSelectInstrument(inst.symbol, true);
                            setSearchFocused(false);
                            setSearchQuery('');
                          }}
                          className="w-full px-3 py-2 flex items-center justify-between hover:bg-dark-surface-container-high transition-colors text-left"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="font-label text-label-lg font-semibold text-dark-on-surface">
                              {inst.symbol}
                            </span>
                            <span className="font-body text-body-sm text-dark-on-surface-variant truncate">
                              {inst.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 font-mono text-mono-sm tabular-nums shrink-0">
                            <span className="text-dark-on-surface">
                              {formatPrice(inst.price, inst.decimals)}
                            </span>
                            <span className={inst.changePct >= 0 ? 'text-bullish' : 'text-bearish'}>
                              {inst.changePct >= 0 ? '+' : ''}
                              {inst.changePct.toFixed(2)}%
                            </span>
                          </div>
                        </button>
                      ))
                    )}

                    {searchResults.matchedPages.length > 0 && (
                      <>
                        <div className="px-3 py-1.5 bg-dark-surface-container-lowest text-[11px] font-label text-dark-outline uppercase">
                          Views
                        </div>
                        {searchResults.matchedPages.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              handleNavClick(p.id);
                              setSearchFocused(false);
                              setSearchQuery('');
                            }}
                            className="w-full px-3 py-2 text-left text-body-sm text-dark-secondary hover:bg-dark-surface-container-high transition-colors"
                          >
                            Go to {p.label}
                          </button>
                        ))}
                      </>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      handleNavClick('ai-market-analyst');
                      setSearchFocused(false);
                    }}
                    className="w-full px-3 py-2 border-t border-dark-outline-variant bg-dark-surface-container-low hover:bg-dark-surface-container-high flex items-center gap-2 text-label-sm font-semibold text-dark-secondary transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Open AI Market Analyst</span>
                  </button>
                </div>
              )}
            </div>

            <div className="hidden xl:flex items-center gap-gutter-xs shrink-0">
              <span className="px-gutter-sm py-1 rounded-sm bg-dark-surface-container-high text-dark-secondary font-label text-label-sm font-semibold whitespace-nowrap">
                REGIME: RISK-ON
              </span>
              <span className="px-gutter-sm py-1 rounded-sm bg-dark-surface-container text-dark-on-surface-variant font-mono text-mono-sm tabular-nums whitespace-nowrap">
                VIX 13.42 (-4.1%)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <span className="hidden sm:inline-flex px-gutter-sm py-1 rounded-sm bg-bullish-container text-on-bullish-container font-label text-label-sm font-semibold whitespace-nowrap">
              LIVE DESK
            </span>

            {/* Alerts Dropdown */}
            <div ref={alertsRef} className="relative">
              <button
                type="button"
                onClick={() => setAlertsOpen((o) => !o)}
                aria-label="Alerts"
                aria-expanded={alertsOpen}
                className="relative inline-flex items-center justify-center w-8 h-8 rounded bg-dark-surface-container text-dark-on-surface-variant border border-dark-outline-variant hover:text-dark-on-surface hover:bg-dark-surface-container-high transition-colors duration-100"
              >
                <Bell className="w-[18px] h-[18px]" />
                {unreadCount > 0 && (
                  <span className="w-2 h-2 rounded-full bg-warning absolute -top-0.5 -right-0.5 border border-dark-surface-container-low" />
                )}
              </button>

              {alertsOpen && (
                <div className="absolute right-0 top-10 w-80 z-40 rounded-md bg-dark-surface-container border border-dark-outline-variant shadow-xl overflow-hidden">
                  <div className="px-3 py-2.5 border-b border-dark-outline-variant flex items-center justify-between">
                    <span className="font-label text-label-lg font-semibold text-dark-on-surface">
                      Desk Alerts ({unreadCount})
                    </span>
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="inline-flex items-center gap-1 text-[11px] font-label font-semibold text-dark-secondary hover:underline"
                    >
                      <Check className="w-3 h-3" />
                      Mark read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-dark-outline-variant/70">
                    {alerts.map((al) => (
                      <div
                        key={al.id}
                        className={`px-3 py-2.5 flex flex-col gap-1 ${
                          al.read ? 'opacity-70' : 'bg-dark-surface-container-low'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`font-label text-label-sm font-semibold ${
                              al.severity === 'bullish'
                                ? 'text-bullish'
                                : al.severity === 'warning'
                                ? 'text-warning'
                                : 'text-dark-secondary'
                            }`}
                          >
                            {al.title}
                          </span>
                          <span className="font-mono text-[11px] text-dark-outline shrink-0">
                            {al.time}
                          </span>
                        </div>
                        <span className="font-body text-body-sm text-dark-on-surface-variant">
                          {al.detail}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-gutter-sm pl-gutter-sm border-l border-dark-outline-variant">
              <div className="w-7 h-7 rounded-full bg-dark-surface-container-highest border border-dark-outline-variant flex items-center justify-center font-label text-label-sm font-semibold text-dark-primary">
                AV
              </div>
              <div className="hidden md:flex flex-col">
                <span className="font-label text-label-sm font-semibold text-dark-on-surface leading-none whitespace-nowrap">
                  A. Vance
                </span>
                <span className="font-body text-[11px] text-dark-on-surface-variant leading-none mt-1 whitespace-nowrap">
                  Quant PM
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 p-page-margin flex flex-col gap-section min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
