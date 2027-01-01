import { useEffect, useMemo, useState } from 'react';
import { AppShell } from './components/AppShell';
import { MainDashboard } from './components/MainDashboard';
import { TradingTerminal } from './components/TradingTerminal';
import { AIIntelligenceDashboard } from './components/AIIntelligenceDashboard';
import { AIMarketAnalyst } from './components/AIMarketAnalyst';
import {
  AdminDashboardView,
  BrokerConnectionsView,
  MarketOverviewView,
  PaperTradingView,
  PortfolioView,
  PredictionsRegimeView,
  RiskManagementView,
  StrategyBuilderView,
} from './components/SecondaryViews';
import {
  INITIAL_ALERTS,
  INITIAL_FEATURES,
  INITIAL_INSTRUMENTS,
  INITIAL_ORDERS,
  INITIAL_POSITIONS,
  INITIAL_RISK_WARNINGS,
} from './data/marketData';
import type {
  ActivePosition,
  AlertItem,
  FeatureAttribution,
  MarketInstrument,
  PlacedOrder,
  RouteId,
} from './types/trading';

const VALID_ROUTES: RouteId[] = [
  'main-dashboard',
  'market-overview',
  'advanced-trading-terminal',
  'ai-intelligence-dashboard',
  'ai-market-analyst',
  'predictions-market-behaviour',
  'strategy-builder',
  'paper-trading',
  'portfolio-management',
  'risk-management',
  'broker-connections',
  'admin-dashboard',
];

function getInitialRoute(): RouteId {
  const hash = window.location.hash.replace('#', '') as RouteId;
  return VALID_ROUTES.includes(hash) ? hash : 'main-dashboard';
}

export default function App() {
  const [activeRoute, setActiveRoute] = useState<RouteId>(getInitialRoute);
  const [selectedSymbol, setSelectedSymbol] = useState<string>('NVDA');
  const [instruments, setInstruments] = useState<MarketInstrument[]>(INITIAL_INSTRUMENTS);
  const [positions] = useState<ActivePosition[]>(INITIAL_POSITIONS);
  const [features, setFeatures] = useState<FeatureAttribution[]>(INITIAL_FEATURES);
  const [liveFeedActive, setLiveFeedActive] = useState<boolean>(true);
  const [alerts, setAlerts] = useState<AlertItem[]>(INITIAL_ALERTS);
  const [toast, setToast] = useState<string | null>(null);

  const [orders, setOrders] = useState<PlacedOrder[]>(() => {
    try {
      const saved = localStorage.getItem('tradeiq-orders');
      if (saved) {
        const parsed = JSON.parse(saved) as PlacedOrder[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // fall back to seed orders
    }
    return INITIAL_ORDERS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('tradeiq-orders', JSON.stringify(orders));
    } catch {
      // ignore quota errors
    }
  }, [orders]);

  useEffect(() => {
    const onHashChange = () => setActiveRoute(getInitialRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const navigate = (route: RouteId) => {
    setActiveRoute(route);
    window.history.replaceState(null, '', `#${route}`);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  // Subtle realistic simulated market ticks
  useEffect(() => {
    if (!liveFeedActive) return;
    const id = window.setInterval(() => {
      setInstruments((prev) =>
        prev.map((inst) => {
          const drift = (Math.random() - 0.495) * inst.atr14 * 0.012;
          const nextPrice = Number(Math.max(inst.prevClose * 0.5, inst.price + drift).toFixed(inst.decimals));
          const halfSpread = inst.spread / 2;
          const change = Number((nextPrice - inst.prevClose).toFixed(inst.decimals));
          const changePct = Number(((change / inst.prevClose) * 100).toFixed(2));
          return {
            ...inst,
            price: nextPrice,
            bid: Number((nextPrice - halfSpread).toFixed(inst.decimals)),
            ask: Number((nextPrice + halfSpread).toFixed(inst.decimals)),
            change,
            changePct,
          };
        })
      );
    }, 2800);
    return () => window.clearInterval(id);
  }, [liveFeedActive]);

  const portfolioEquity = useMemo(() => {
    const openPnL = positions.reduce((sum, pos) => {
      const mark = instruments.find((i) => i.symbol === pos.symbol)?.price ?? pos.entry;
      return sum + (pos.side === 'LONG' ? mark - pos.entry : pos.entry - mark) * pos.qtyNumeric;
    }, 0);
    return 2818970.45 + openPnL;
  }, [positions, instruments]);

  const handleSelectInstrument = (symbol: string, goToTerminal = false) => {
    setSelectedSymbol(symbol);
    if (goToTerminal) navigate('advanced-trading-terminal');
  };

  const handlePlaceOrder = (orderInput: Omit<PlacedOrder, 'id' | 'status' | 'timestamp'>) => {
    const now = new Date();
    const timestamp = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(
      2,
      '0'
    )}:${String(now.getSeconds()).padStart(2, '0')}`;
    const newOrder: PlacedOrder = {
      ...orderInput,
      id: `ORD-${Math.floor(9100 + Math.random() * 899)}`,
      status: orderInput.type === 'MARKET' ? 'FILLED' : 'WORKING',
      timestamp,
    };
    setOrders((prev) => [newOrder, ...prev]);
    setAlerts((prev) => [
      {
        id: `al-${Date.now()}`,
        time: 'Just now',
        title: `${newOrder.symbol} ${newOrder.side} ${newOrder.status.toLowerCase()}`,
        detail: `${newOrder.qty.toLocaleString()} @ ${newOrder.price} (${newOrder.type}) · ${newOrder.id}`,
        severity: newOrder.status === 'FILLED' ? 'bullish' : 'info',
        read: false,
      },
      ...prev,
    ]);
    showToast(`${newOrder.id}: ${newOrder.side} ${newOrder.symbol} (${newOrder.status})`);
  };

  const handleCancelOrder = (orderId: string) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: 'CANCELLED' } : o)));
    showToast(`Order ${orderId} cancelled`);
  };

  const handleRecalibrate = () => {
    setInstruments((prev) =>
      prev.map((inst) => {
        const delta = Math.round((Math.random() - 0.5) * 4);
        const nextBull = Math.min(92, Math.max(18, inst.bullProb + delta));
        const nextConf = Math.min(95, Math.max(66, inst.confidence + (Math.random() > 0.45 ? 1 : -1)));
        return {
          ...inst,
          bullProb: nextBull,
          bearProb: 100 - nextBull,
          confidence: nextConf,
          aiBias: nextBull >= 50 ? 'BULLISH' : 'BEARISH',
        };
      })
    );
    setFeatures((prev) =>
      prev.map((f) => {
        const nextPct = Math.max(8, Number((f.pct + (Math.random() - 0.5) * 2.4).toFixed(1)));
        return {
          ...f,
          pct: nextPct,
          barWidth: Math.min(95, Math.max(25, Math.round(nextPct * 2.8))),
        };
      })
    );
    showToast('Ensemble model probabilities recalibrated');
  };

  return (
    <AppShell
      activeRoute={activeRoute}
      onNavigate={navigate}
      instruments={instruments}
      onSelectInstrument={handleSelectInstrument}
      alerts={alerts}
      onMarkAllRead={() => setAlerts((prev) => prev.map((a) => ({ ...a, read: true })))}
      liveFeedActive={liveFeedActive}
      onToggleLiveFeed={() => setLiveFeedActive((v) => !v)}
    >
      {activeRoute === 'main-dashboard' && (
        <MainDashboard
          instruments={instruments}
          positions={positions}
          selectedSymbol={selectedSymbol}
          onSelectSymbol={setSelectedSymbol}
          onNavigate={navigate}
          onOpenInTerminal={(sym) => handleSelectInstrument(sym, true)}
        />
      )}

      {activeRoute === 'advanced-trading-terminal' && (
        <TradingTerminal
          instruments={instruments}
          selectedSymbol={selectedSymbol}
          onSelectSymbol={setSelectedSymbol}
          orders={orders}
          onPlaceOrder={handlePlaceOrder}
          onCancelOrder={handleCancelOrder}
          portfolioEquity={portfolioEquity}
        />
      )}

      {activeRoute === 'ai-intelligence-dashboard' && (
        <AIIntelligenceDashboard
          instruments={instruments}
          features={features}
          warnings={INITIAL_RISK_WARNINGS}
          onRecalibrate={handleRecalibrate}
          onOpenInTerminal={(sym) => handleSelectInstrument(sym, true)}
        />
      )}

      {activeRoute === 'ai-market-analyst' && (
        <AIMarketAnalyst
          instruments={instruments}
          selectedSymbol={selectedSymbol}
          onSelectSymbol={setSelectedSymbol}
        />
      )}

      {activeRoute === 'market-overview' && (
        <MarketOverviewView
          instruments={instruments}
          positions={positions}
          orders={orders}
          onOpenInTerminal={(sym) => handleSelectInstrument(sym, true)}
          onNavigate={navigate}
        />
      )}

      {activeRoute === 'predictions-market-behaviour' && (
        <PredictionsRegimeView
          instruments={instruments}
          positions={positions}
          orders={orders}
          onOpenInTerminal={(sym) => handleSelectInstrument(sym, true)}
          onNavigate={navigate}
        />
      )}

      {activeRoute === 'strategy-builder' && (
        <StrategyBuilderView
          instruments={instruments}
          positions={positions}
          orders={orders}
          onOpenInTerminal={(sym) => handleSelectInstrument(sym, true)}
          onNavigate={navigate}
        />
      )}

      {activeRoute === 'paper-trading' && (
        <PaperTradingView
          instruments={instruments}
          positions={positions}
          orders={orders}
          onOpenInTerminal={(sym) => handleSelectInstrument(sym, true)}
          onNavigate={navigate}
        />
      )}

      {activeRoute === 'portfolio-management' && (
        <PortfolioView
          instruments={instruments}
          positions={positions}
          orders={orders}
          onOpenInTerminal={(sym) => handleSelectInstrument(sym, true)}
          onNavigate={navigate}
        />
      )}

      {activeRoute === 'risk-management' && <RiskManagementView />}
      {activeRoute === 'broker-connections' && <BrokerConnectionsView />}
      {activeRoute === 'admin-dashboard' && <AdminDashboardView />}

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-md bg-dark-surface-container-highest border border-dark-secondary/70 text-dark-on-surface font-mono text-mono-sm shadow-xl"
        >
          {toast}
        </div>
      )}
    </AppShell>
  );
}
