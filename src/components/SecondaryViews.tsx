import { useState } from 'react';
import { Play, CheckCircle2, XCircle } from 'lucide-react';
import type { ActivePosition, MarketInstrument, PlacedOrder, RouteId } from '../types/trading';
import { formatCurrency, formatPrice } from '../data/marketData';

interface SharedViewProps {
  instruments: MarketInstrument[];
  positions: ActivePosition[];
  orders: PlacedOrder[];
  onOpenInTerminal: (symbol: string) => void;
  onNavigate: (route: RouteId) => void;
}

export function MarketOverviewView({ instruments, onOpenInTerminal }: SharedViewProps) {
  const [filter, setFilter] = useState<'ALL' | 'BULLISH' | 'BEARISH'>('ALL');
  const rows = instruments.filter((i) => filter === 'ALL' || i.aiBias === filter);

  return (
    <div className="flex flex-col gap-section">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg font-semibold text-dark-on-surface">
            Market Overview
          </h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Cross-asset liquidity, implied volatility, spreads &amp; directional AI regime matrix
          </p>
        </div>
        <div className="inline-flex items-center gap-1 p-1 rounded bg-dark-surface-container-lowest border border-dark-outline-variant">
          {(['ALL', 'BULLISH', 'BEARISH'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-sm font-label text-label-sm font-semibold ${
                filter === f
                  ? 'bg-dark-surface-container-high text-dark-secondary'
                  : 'text-dark-on-surface-variant hover:text-dark-on-surface'
              }`}
            >
              {f === 'ALL' ? 'All Assets' : f === 'BULLISH' ? 'Bullish' : 'Bearish'}
            </button>
          ))}
        </div>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-md">
        {rows.map((inst) => (
          <button
            key={inst.symbol}
            type="button"
            onClick={() => onOpenInTerminal(inst.symbol)}
            className="p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant hover:border-dark-secondary text-left flex flex-col gap-gutter-sm transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="font-headline text-headline-md font-semibold text-dark-on-surface">
                  {inst.symbol}
                </div>
                <div className="font-body text-body-sm text-dark-on-surface-variant">
                  {inst.name} · {inst.exchange}
                </div>
              </div>
              <span
                className={`px-2 py-1 rounded-sm font-label text-label-sm font-semibold ${
                  inst.aiBias === 'BULLISH'
                    ? 'bg-bullish-container text-on-bullish-container'
                    : 'bg-bearish-container text-on-bearish-container'
                }`}
              >
                {inst.aiBias} {inst.aiBias === 'BULLISH' ? inst.bullProb : inst.bearProb}%
              </span>
            </div>
            <div className="flex items-baseline justify-between font-mono tabular-nums">
              <span className="text-mono-lg font-semibold text-dark-on-surface">
                {formatPrice(inst.price, inst.decimals)}
              </span>
              <span className={inst.changePct >= 0 ? 'text-bullish text-mono-md' : 'text-bearish text-mono-md'}>
                {inst.changePct >= 0 ? '+' : ''}
                {inst.changePct.toFixed(2)}%
              </span>
            </div>
            <div className="pt-2 border-t border-dark-outline-variant flex items-center justify-between text-mono-sm font-mono text-dark-on-surface-variant tabular-nums">
              <span>ATR {formatPrice(inst.atr14, inst.decimals)}</span>
              <span>RSI {inst.rsi14.toFixed(1)}</span>
              <span>Vol {inst.volumeLabel}</span>
            </div>
          </button>
        ))}
      </section>
    </div>
  );
}

export function PredictionsRegimeView({ instruments, onOpenInTerminal }: SharedViewProps) {
  const [horizon, setHorizon] = useState<'24H' | '5D' | '20D'>('5D');
  const shiftAdj = horizon === '24H' ? -2 : horizon === '20D' ? 3 : 0;

  return (
    <div className="flex flex-col gap-section">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg font-semibold text-dark-on-surface">
            Predictions &amp; Market Regime
          </h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Multi-horizon regime probabilities, transition likelihoods &amp; volatility forecasts
          </p>
        </div>
        <div className="inline-flex items-center gap-1 p-1 rounded bg-dark-surface-container-lowest border border-dark-outline-variant">
          {(['24H', '5D', '20D'] as const).map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => setHorizon(h)}
              className={`px-3 py-1 rounded-sm font-mono text-mono-sm ${
                horizon === h
                  ? 'bg-dark-surface-container-high text-dark-secondary'
                  : 'text-dark-on-surface-variant hover:text-dark-on-surface'
              }`}
            >
              {h}
            </button>
          ))}
        </div>
      </div>

      <section className="p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-dark-surface-container-lowest border-b border-dark-outline-variant">
            <tr>
              <th className="px-gutter-md py-2.5 font-label text-label-sm font-semibold text-dark-on-surface-variant uppercase">Instrument</th>
              <th className="px-gutter-md py-2.5 font-label text-label-sm font-semibold text-dark-on-surface-variant uppercase">Detected Regime</th>
              <th className="px-gutter-md py-2.5 text-right font-label text-label-sm font-semibold text-dark-on-surface-variant uppercase">Bull Prob ({horizon})</th>
              <th className="px-gutter-md py-2.5 text-right font-label text-label-sm font-semibold text-dark-on-surface-variant uppercase">Confidence</th>
              <th className="px-gutter-md py-2.5 text-right font-label text-label-sm font-semibold text-dark-on-surface-variant uppercase">Shift Risk</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dark-outline-variant">
            {instruments.map((inst) => {
              const bull = Math.min(94, Math.max(12, inst.bullProb + shiftAdj));
              const shiftRisk = Math.round(100 - inst.confidence + (horizon === '20D' ? 9 : horizon === '24H' ? -3 : 0));
              return (
                <tr
                  key={inst.symbol}
                  onClick={() => onOpenInTerminal(inst.symbol)}
                  className="hover:bg-dark-surface-container-high cursor-pointer transition-colors"
                >
                  <td className="px-gutter-md py-3 font-label text-label-lg font-semibold text-dark-on-surface">
                    {inst.symbol}
                  </td>
                  <td className="px-gutter-md py-3 text-body-sm text-dark-secondary">
                    {inst.regime}
                  </td>
                  <td className="px-gutter-md py-3 text-right font-mono text-mono-md tabular-nums">
                    <span className={bull >= 50 ? 'text-bullish' : 'text-bearish'}>{bull}%</span>
                  </td>
                  <td className="px-gutter-md py-3 text-right font-mono text-mono-md text-dark-on-surface tabular-nums">
                    {inst.confidence}%
                  </td>
                  <td className="px-gutter-md py-3 text-right font-mono text-mono-md text-warning tabular-nums">
                    {shiftRisk}%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}

export function StrategyBuilderView({ onNavigate }: SharedViewProps) {
  const [lookback, setLookback] = useState(20);
  const [stopAtr, setStopAtr] = useState(1.8);
  const [ran, setRan] = useState(false);

  const sharpe = (1.92 + (24 - Math.abs(lookback - 22)) * 0.025 + (stopAtr - 1.5) * 0.14).toFixed(2);
  const winRate = (60.4 + (24 - Math.abs(lookback - 20)) * 0.22).toFixed(1);
  const maxDd = (3.4 + Math.max(0, stopAtr - 1.4) * 1.1).toFixed(2);

  return (
    <div className="flex flex-col gap-section">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg font-semibold text-dark-on-surface">
            Strategy &amp; Backtest
          </h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Parameterize systematic momentum rules and inspect simulated walk-forward metrics
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRan(true)}
          className="inline-flex items-center gap-2 px-gutter-md py-2 rounded bg-electric-blue text-on-electric-blue hover:bg-electric-blue/90 font-label text-label-lg font-semibold"
        >
          <Play className="w-4 h-4" />
          Run Backtest
        </button>
      </div>

      <section className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-md">
        <div className="xl:col-span-5 p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant flex flex-col gap-gutter-md">
          <h2 className="font-headline text-headline-md font-semibold text-dark-on-surface">
            Rule Parameters
          </h2>
          <label className="flex flex-col gap-1.5">
            <div className="flex justify-between text-label-sm font-label font-semibold">
              <span className="text-dark-on-surface-variant">EMA Lookback Period</span>
              <span className="font-mono text-dark-secondary tabular-nums">{lookback} bars</span>
            </div>
            <input
              type="range"
              min={8}
              max={50}
              value={lookback}
              onChange={(e) => {
                setLookback(Number(e.target.value));
                setRan(false);
              }}
              className="accent-[#2563EB]"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <div className="flex justify-between text-label-sm font-label font-semibold">
              <span className="text-dark-on-surface-variant">ATR Trailing Stop Multiple</span>
              <span className="font-mono text-dark-secondary tabular-nums">{stopAtr.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min={1.0}
              max={3.5}
              step={0.1}
              value={stopAtr}
              onChange={(e) => {
                setStopAtr(Number(e.target.value));
                setRan(false);
              }}
              className="accent-[#2563EB]"
            />
          </label>
          <button
            type="button"
            onClick={() => onNavigate('advanced-trading-terminal')}
            className="mt-2 py-2 px-gutter-md rounded bg-dark-surface-container-high border border-dark-outline-variant text-dark-secondary font-label text-label-lg font-semibold hover:bg-dark-surface-container-highest"
          >
            Deploy to Trading Terminal
          </button>
        </div>

        <div className="xl:col-span-7 grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          <div className="p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant flex flex-col justify-between">
            <span className="font-label text-label-sm font-semibold text-dark-on-surface-variant uppercase">
              Sharpe Ratio
            </span>
            <span className="font-mono text-display-lg font-semibold text-bullish tabular-nums mt-2">
              {sharpe}
            </span>
            <span className="font-body text-body-sm text-dark-on-surface-variant mt-1">
              {ran ? 'Updated walk-forward run' : 'Baseline estimate'}
            </span>
          </div>
          <div className="p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant flex flex-col justify-between">
            <span className="font-label text-label-sm font-semibold text-dark-on-surface-variant uppercase">
              Win Rate
            </span>
            <span className="font-mono text-display-lg font-semibold text-dark-on-surface tabular-nums mt-2">
              {winRate}%
            </span>
            <span className="font-body text-body-sm text-dark-on-surface-variant mt-1">
              148 simulated trades
            </span>
          </div>
          <div className="p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant flex flex-col justify-between">
            <span className="font-label text-label-sm font-semibold text-dark-on-surface-variant uppercase">
              Max Drawdown
            </span>
            <span className="font-mono text-display-lg font-semibold text-warning tabular-nums mt-2">
              -{maxDd}%
            </span>
            <span className="font-body text-body-sm text-dark-on-surface-variant mt-1">
              Peak-to-trough 180D
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}

export function PaperTradingView({ orders, instruments, onNavigate }: SharedViewProps) {
  return (
    <div className="flex flex-col gap-section">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-headline-lg font-semibold text-dark-on-surface">
            Paper Trading
          </h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Simulated execution journal tracking every order staged from the Trading Terminal
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('advanced-trading-terminal')}
          className="px-gutter-md py-2 rounded bg-electric-blue text-on-electric-blue hover:bg-electric-blue/90 font-label text-label-lg font-semibold"
        >
          New Paper Order
        </button>
      </div>
      <section className="p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant overflow-x-auto">
        <table className="w-full text-left border-collapse font-mono text-mono-sm tabular-nums">
          <thead className="bg-dark-surface-container-lowest border-b border-dark-outline-variant">
            <tr>
              <th className="px-gutter-md py-2.5 font-label text-label-sm font-semibold text-dark-on-surface-variant uppercase">ID</th>
              <th className="px-gutter-md py-2.5 font-label text-label-sm font-semibold text-dark-on-surface-variant uppercase">Symbol</th>
              <th className="px-gutter-md py-2.5 font-label text-label-sm font-semibold text-dark-on-surface-variant uppercase">Side / Type</th>
              <th className="px-gutter-md py-2.5 text-right font-label text-label-sm font-semibold text-dark-on-surface-variant uppercase">Qty</th>
              <th className="px-gutter-md py-2.5 text-right font-label text-label-sm font-semibold text-dark-on-surface-variant uppercase">Price</th>
              <th className="px-gutter-md py-2.5 font-label text-label-sm font-semibold text-dark-on-surface-variant uppercase">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dark-outline-variant">
            {orders.map((ord) => {
              const dec = instruments.find((i) => i.symbol === ord.symbol)?.decimals ?? 2;
              return (
                <tr key={ord.id} className="hover:bg-dark-surface-container-high">
                  <td className="px-gutter-md py-3 text-dark-on-surface">{ord.id}</td>
                  <td className="px-gutter-md py-3 font-label font-semibold text-dark-on-surface">{ord.symbol}</td>
                  <td className="px-gutter-md py-3">
                    <span className={ord.side === 'BUY' ? 'text-bullish' : 'text-bearish'}>{ord.side}</span> · {ord.type}
                  </td>
                  <td className="px-gutter-md py-3 text-right text-dark-on-surface">{ord.qty.toLocaleString()}</td>
                  <td className="px-gutter-md py-3 text-right text-dark-on-surface">{formatPrice(ord.price, dec)}</td>
                  <td className="px-gutter-md py-3 text-dark-secondary">{ord.status}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}

export function PortfolioView({ positions, instruments }: SharedViewProps) {
  const rows = positions.map((pos) => {
    const inst = instruments.find((i) => i.symbol === pos.symbol);
    const mark = inst?.price ?? pos.entry;
    const pnl = (pos.side === 'LONG' ? mark - pos.entry : pos.entry - mark) * pos.qtyNumeric;
    const value = mark * pos.qtyNumeric;
    return { ...pos, mark, pnl, value, decimals: inst?.decimals ?? 2 };
  });
  const totalPnl = rows.reduce((s, r) => s + r.pnl, 0);

  return (
    <div className="flex flex-col gap-section">
      <div>
        <h1 className="font-headline text-headline-lg font-semibold text-dark-on-surface">
          Portfolio Management
        </h1>
        <p className="font-body text-body-sm text-dark-on-surface-variant">
          Multi-asset holdings, mark-to-market valuations &amp; unrealized profit attribution
        </p>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
        <div className="p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant">
          <div className="font-label text-label-sm font-semibold text-dark-on-surface-variant uppercase">Total Equity</div>
          <div className="font-mono text-mono-lg font-semibold text-dark-on-surface tabular-nums mt-1">
            {formatCurrency(2818970.45 + totalPnl)}
          </div>
        </div>
        <div className="p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant">
          <div className="font-label text-label-sm font-semibold text-dark-on-surface-variant uppercase">Open Unrealized PnL</div>
          <div className={`font-mono text-mono-lg font-semibold tabular-nums mt-1 ${totalPnl >= 0 ? 'text-bullish' : 'text-bearish'}`}>
            {formatCurrency(totalPnl, true)}
          </div>
        </div>
        <div className="p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant">
          <div className="font-label text-label-sm font-semibold text-dark-on-surface-variant uppercase">Active Positions</div>
          <div className="font-mono text-mono-lg font-semibold text-dark-on-surface tabular-nums mt-1">
            {rows.length} Open
          </div>
        </div>
      </section>

      <section className="p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-dark-surface-container-lowest border-b border-dark-outline-variant">
            <tr>
              <th className="px-gutter-md py-2.5 font-label text-label-sm font-semibold text-dark-on-surface-variant uppercase">Position</th>
              <th className="px-gutter-md py-2.5 text-right font-label text-label-sm font-semibold text-dark-on-surface-variant uppercase">Entry</th>
              <th className="px-gutter-md py-2.5 text-right font-label text-label-sm font-semibold text-dark-on-surface-variant uppercase">Mark</th>
              <th className="px-gutter-md py-2.5 text-right font-label text-label-sm font-semibold text-dark-on-surface-variant uppercase">Unrealized PnL</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-dark-outline-variant font-mono text-mono-md tabular-nums">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-dark-surface-container-high">
                <td className="px-gutter-md py-3">
                  <span className="font-label font-semibold text-dark-on-surface">{r.symbol}</span>
                  <span className={`ml-2 text-label-sm font-label font-semibold ${r.side === 'LONG' ? 'text-bullish' : 'text-bearish'}`}>
                    {r.qtyLabel}
                  </span>
                </td>
                <td className="px-gutter-md py-3 text-right text-dark-on-surface-variant">{formatPrice(r.entry, r.decimals)}</td>
                <td className="px-gutter-md py-3 text-right text-dark-on-surface">{formatPrice(r.mark, r.decimals)}</td>
                <td className={`px-gutter-md py-3 text-right ${r.pnl >= 0 ? 'text-bullish' : 'text-bearish'}`}>
                  {formatCurrency(r.pnl, true)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}

export function RiskManagementView() {
  const limits = [
    { label: 'Daily VaR (99%, 1D)', used: '$42,180', cap: '$123,000', pct: 34 },
    { label: 'Gross Portfolio Leverage', used: '1.42x', cap: '2.50x', pct: 57 },
    { label: 'Single-Asset Concentration (EUR/USD)', used: '22.8%', cap: '30.0%', pct: 76 },
    { label: 'Crypto Perpetual Exposure', used: '$141,315', cap: '$250,000', pct: 56 },
  ];
  return (
    <div className="flex flex-col gap-section">
      <div>
        <h1 className="font-headline text-headline-lg font-semibold text-dark-on-surface">
          Risk Management
        </h1>
        <p className="font-body text-body-sm text-dark-on-surface-variant">
          Value-at-Risk utilization, gross leverage budgets &amp; concentration guardrails
        </p>
      </div>
      <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        {limits.map((lim) => (
          <div key={lim.label} className="p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-lg font-semibold text-dark-on-surface">{lim.label}</span>
              <span className="font-mono text-mono-sm text-dark-secondary tabular-nums">{lim.pct}%</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-dark-surface-container-lowest overflow-hidden">
              <div
                className={`h-full ${lim.pct >= 75 ? 'bg-warning' : 'bg-electric-blue'}`}
                style={{ width: `${lim.pct}%` }}
              />
            </div>
            <div className="flex justify-between font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
              <span>Current: {lim.used}</span>
              <span>Limit: {lim.cap}</span>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

export function BrokerConnectionsView() {
  const [brokers, setBrokers] = useState([
    { id: 'ibkr', name: 'Interactive Brokers FIX', venue: 'Equities / Options', latency: '9ms', connected: true },
    { id: 'lmax', name: 'LMAX Prime FX', venue: 'Institutional Spot FX', latency: '11ms', connected: true },
    { id: 'cme', name: 'CME Globex Gateway', venue: 'Index Futures', latency: '14ms', connected: true },
    { id: 'cb', name: 'Coinbase Prime WS', venue: 'Digital Assets', latency: '21ms', connected: true },
    { id: 'oanda', name: 'OANDA Backup Feed', venue: 'Retail FX Failover', latency: '—', connected: false },
  ]);

  return (
    <div className="flex flex-col gap-section">
      <div>
        <h1 className="font-headline text-headline-lg font-semibold text-dark-on-surface">
          Broker Connections
        </h1>
        <p className="font-body text-body-sm text-dark-on-surface-variant">
          Simulated FIX &amp; WebSocket venue routing status
        </p>
      </div>
      <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        {brokers.map((b) => (
          <div key={b.id} className="p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant flex items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                {b.connected ? (
                  <CheckCircle2 className="w-4 h-4 text-bullish" />
                ) : (
                  <XCircle className="w-4 h-4 text-dark-outline" />
                )}
                <span className="font-label text-label-lg font-semibold text-dark-on-surface">{b.name}</span>
              </div>
              <span className="font-body text-body-sm text-dark-on-surface-variant">
                {b.venue} · Latency {b.latency}
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                setBrokers((prev) =>
                  prev.map((item) =>
                    item.id === b.id
                      ? { ...item, connected: !item.connected, latency: !item.connected ? '12ms' : '—' }
                      : item
                  )
                )
              }
              className={`px-3 py-1.5 rounded font-label text-label-sm font-semibold border transition-colors ${
                b.connected
                  ? 'bg-dark-surface-container-low border-dark-outline-variant text-dark-on-surface-variant hover:text-dark-on-surface'
                  : 'bg-electric-blue border-electric-blue text-on-electric-blue'
              }`}
            >
              {b.connected ? 'Disconnect' : 'Connect'}
            </button>
          </div>
        ))}
      </section>
    </div>
  );
}

export function AdminDashboardView() {
  const [preTradeGuard, setPreTradeGuard] = useState(true);
  const [autoAudit, setAutoAudit] = useState(true);

  return (
    <div className="flex flex-col gap-section">
      <div>
        <h1 className="font-headline text-headline-lg font-semibold text-dark-on-surface">
          Administration
        </h1>
        <p className="font-body text-body-sm text-dark-on-surface-variant">
          Desk controls, pre-trade safety guardrails &amp; compliance preferences
        </p>
      </div>
      <section className="p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant flex flex-col divide-y divide-dark-outline-variant">
        <div className="py-3 flex items-center justify-between gap-4">
          <div>
            <div className="font-label text-label-lg font-semibold text-dark-on-surface">AI Pre-Trade Guard</div>
            <div className="font-body text-body-sm text-dark-on-surface-variant">
              Warn when staged orders conflict with active 1H/4H AI regime bias
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPreTradeGuard((v) => !v)}
            className={`px-3 py-1.5 rounded font-label text-label-sm font-semibold ${
              preTradeGuard ? 'bg-bullish-container text-on-bullish-container' : 'bg-dark-surface-container-low text-dark-outline'
            }`}
          >
            {preTradeGuard ? 'Enabled' : 'Disabled'}
          </button>
        </div>
        <div className="py-3 flex items-center justify-between gap-4">
          <div>
            <div className="font-label text-label-lg font-semibold text-dark-on-surface">Order Audit Logging</div>
            <div className="font-body text-body-sm text-dark-on-surface-variant">
              Retain simulated execution history locally in browser storage
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAutoAudit((v) => !v)}
            className={`px-3 py-1.5 rounded font-label text-label-sm font-semibold ${
              autoAudit ? 'bg-bullish-container text-on-bullish-container' : 'bg-dark-surface-container-low text-dark-outline'
            }`}
          >
            {autoAudit ? 'Enabled' : 'Disabled'}
          </button>
        </div>
      </section>
    </div>
  );
}
