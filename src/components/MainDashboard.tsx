import { useMemo, useState } from 'react';
import { Sparkles, TrendingUp, BarChart3, AlertTriangle } from 'lucide-react';
import type {
  ActivePosition,
  AssetClass,
  CandlePoint,
  MarketInstrument,
  RouteId,
} from '../types/trading';
import { formatCurrency, formatPrice, generateCandles } from '../data/marketData';
import { CandlestickChart } from './CandlestickChart';

interface MainDashboardProps {
  instruments: MarketInstrument[];
  positions: ActivePosition[];
  selectedSymbol: string;
  onSelectSymbol: (symbol: string) => void;
  onNavigate: (route: RouteId) => void;
  onOpenInTerminal: (symbol: string) => void;
}

const ASSET_TABS: { id: AssetClass; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'fx', label: 'Forex' },
  { id: 'stocks', label: 'Stocks' },
  { id: 'indices', label: 'Indices' },
  { id: 'commodities', label: 'Commodities' },
  { id: 'crypto', label: 'Crypto' },
];

export function MainDashboard({
  instruments,
  positions,
  selectedSymbol,
  onSelectSymbol,
  onNavigate,
  onOpenInTerminal,
}: MainDashboardProps) {
  const [assetFilter, setAssetFilter] = useState<AssetClass>('all');
  const [hoveredCandle, setHoveredCandle] = useState<CandlePoint | null>(null);

  const selectedInstrument = useMemo(
    () => instruments.find((i) => i.symbol === selectedSymbol) ?? instruments[0],
    [instruments, selectedSymbol]
  );

  const filteredPulseCards = useMemo(() => {
    const list =
      assetFilter === 'all'
        ? instruments
        : instruments.filter((i) => i.assetClass === assetFilter);
    return list.slice(0, 4);
  }, [instruments, assetFilter]);

  const watchlistItems = useMemo(() => {
    if (assetFilter === 'all') return instruments.slice(0, 5);
    return instruments.filter((i) => i.assetClass === assetFilter);
  }, [instruments, assetFilter]);

  const candles = useMemo(
    () => generateCandles(selectedInstrument, '1H', 18),
    [selectedInstrument]
  );

  const displayCandle = hoveredCandle ?? candles[candles.length - 1];

  const positionPnLs = useMemo(() => {
    return positions.map((pos) => {
      const inst = instruments.find((i) => i.symbol === pos.symbol);
      const mark = inst?.price ?? pos.entry;
      const rawDiff = pos.side === 'LONG' ? mark - pos.entry : pos.entry - mark;
      const pnl = rawDiff * pos.qtyNumeric * pos.multiplier;
      return { ...pos, mark, pnl };
    });
  }, [positions, instruments]);

  const totalOpenPnL = positionPnLs.reduce((acc, p) => acc + p.pnl, 0);
  const netEquity = 2818970.45 + totalOpenPnL;
  const sessionPnL = 22480.1 + totalOpenPnL;
  const sessionPct = (sessionPnL / (netEquity - sessionPnL)) * 100;

  return (
    <div className="flex flex-col gap-section">
      {/* Page Title Row */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg font-semibold text-dark-on-surface">
            Main Dashboard
          </h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Intelligence Beyond the Market · Multi-asset telemetry, live watchlists &amp; AI signal synthesis
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => onNavigate('ai-market-analyst')}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-dark-surface-container-high text-dark-secondary border border-dark-outline-variant hover:bg-dark-surface-container-highest transition-colors duration-100 whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span className="font-label text-label-lg font-semibold">Ask AI Analyst</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('advanced-trading-terminal')}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-electric-blue text-on-electric-blue hover:bg-electric-blue/90 transition-colors duration-100 whitespace-nowrap shrink-0"
          >
            <span className="font-label text-label-lg font-semibold">Open Terminal</span>
          </button>
        </div>
      </div>

      {/* Top KPI Row (4 Cards) */}
      <section
        aria-label="Portfolio and AI summary metrics"
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch"
      >
        <article className="h-full flex flex-col justify-between gap-gutter-sm p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-lg font-semibold text-dark-on-surface-variant">
              Net Portfolio Equity
            </h2>
            <span className="font-label text-label-sm font-semibold text-bullish tabular-nums">
              {sessionPct >= 0 ? '+' : ''}
              {sessionPct.toFixed(2)}%
            </span>
          </header>
          <div className="flex flex-col gap-gutter-xs">
            <p className="font-mono text-mono-lg font-semibold text-dark-on-surface tabular-nums">
              {formatCurrency(netEquity)}
            </p>
            <p className="font-body text-body-sm text-dark-on-surface-variant tabular-nums">
              {formatCurrency(sessionPnL, true)} session PnL
            </p>
          </div>
        </article>

        <article className="h-full flex flex-col justify-between gap-gutter-sm p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-lg font-semibold text-dark-on-surface-variant">
              AI Regime Consensus
            </h2>
            <span className="font-label text-label-sm font-semibold text-dark-secondary tabular-nums">
              84.6% CONF
            </span>
          </header>
          <div className="flex flex-col gap-gutter-xs">
            <p className="font-title text-title-md font-semibold text-dark-on-surface">
              Momentum Expansion
            </p>
            <p className="font-body text-body-sm text-dark-on-surface-variant tabular-nums">
              71% Bullish · 29% Bearish skew
            </p>
          </div>
        </article>

        <article className="h-full flex flex-col justify-between gap-gutter-sm p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-sm font-semibold text-dark-on-surface-variant uppercase">
              Sharpe &amp; Win Rate
            </h2>
            <span className="font-label text-label-sm font-semibold text-bullish tabular-nums">
              30D
            </span>
          </header>
          <div className="flex flex-col gap-gutter-xs">
            <p className="font-mono text-mono-lg font-semibold text-dark-on-surface tabular-nums">
              2.41 · 64.8%
            </p>
            <p className="font-body text-body-sm text-dark-on-surface-variant tabular-nums">
              2.18 profit factor · 142 trades
            </p>
          </div>
        </article>

        <article className="h-full flex flex-col justify-between gap-gutter-sm p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-sm font-semibold text-dark-on-surface-variant uppercase">
              VaR (99%, 1D)
            </h2>
            <span className="font-label text-label-sm font-semibold text-warning tabular-nums">
              34.2%
            </span>
          </header>
          <div className="flex flex-col gap-gutter-xs">
            <p className="font-mono text-mono-lg font-semibold text-dark-on-surface tabular-nums">
              $42,180.00
            </p>
            <p className="font-body text-body-sm text-dark-on-surface-variant tabular-nums">
              1.42x leverage · Max DD -2.14%
            </p>
          </div>
        </article>
      </section>

      {/* Interactive Market Cards + Chart + AI Brief */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-md items-stretch">
        {/* Left 8 Cols: Multi-Asset Strip + Candlestick Preview */}
        <div className="xl:col-span-8 flex flex-col gap-gutter-md p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <h2 className="font-headline text-headline-md font-semibold text-dark-on-surface">
                Cross-Asset Pulse
              </h2>
              <span className="px-gutter-sm py-1 rounded-sm bg-dark-surface-container-lowest font-mono text-mono-sm text-dark-secondary">
                LIVE
              </span>
            </div>

            {/* Asset Class Filter Tabs */}
            <div
              role="tablist"
              aria-label="Asset classes"
              className="inline-flex items-center gap-gutter-xs p-1 rounded bg-dark-surface-container-lowest border border-dark-outline-variant overflow-x-auto max-w-full"
            >
              {ASSET_TABS.map((tab) => {
                const selected = assetFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setAssetFilter(tab.id)}
                    className={`px-gutter-sm py-1 rounded-sm font-label text-label-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-100 ${
                      selected
                        ? 'bg-dark-surface-container-high text-dark-secondary'
                        : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4 Interactive Market Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm items-stretch">
            {filteredPulseCards.map((item) => {
              const isSelected = item.symbol === selectedInstrument.symbol;
              const isUp = item.changePct >= 0;
              return (
                <button
                  key={item.symbol}
                  type="button"
                  onClick={() => onSelectSymbol(item.symbol)}
                  className={`p-gutter-sm rounded flex flex-col gap-gutter-xs text-left transition-colors duration-100 ${
                    isSelected
                      ? 'bg-dark-surface-container-high border border-dark-secondary'
                      : 'bg-dark-surface-container-low border border-dark-outline-variant hover:bg-dark-surface-container-high'
                  }`}
                >
                  <div className="w-full flex items-center justify-between gap-2">
                    <span className="font-label text-label-lg font-semibold text-dark-on-surface">
                      {item.symbol}
                    </span>
                    <span
                      className={`font-mono text-mono-sm tabular-nums ${
                        isUp ? 'text-bullish' : 'text-bearish'
                      }`}
                    >
                      {isUp ? '+' : ''}
                      {item.changePct.toFixed(2)}%
                    </span>
                  </div>
                  <span className="font-mono text-mono-md font-medium text-dark-on-surface tabular-nums">
                    {formatPrice(item.price, item.decimals)}
                  </span>
                  <span className="font-body text-body-sm text-dark-on-surface-variant">
                    {item.categoryLabel} · {item.aiBias === 'BULLISH' ? 'Bull' : 'Bear'}{' '}
                    {item.aiBias === 'BULLISH' ? item.bullProb : item.bearProb}%
                  </span>
                </button>
              );
            })}
          </div>

          {/* Candlestick & EMA Preview Well */}
          <div className="flex-1 flex flex-col gap-gutter-sm p-gutter-md rounded bg-dark-surface-container-lowest border border-dark-outline-variant">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex flex-wrap items-center gap-gutter-md">
                <span className="font-title text-title-md font-semibold text-dark-on-surface">
                  {selectedInstrument.symbol} · 1H
                </span>
                <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                  O {formatPrice(displayCandle.open, selectedInstrument.decimals)} · H{' '}
                  {formatPrice(displayCandle.high, selectedInstrument.decimals)} · L{' '}
                  {formatPrice(displayCandle.low, selectedInstrument.decimals)} · C{' '}
                  {formatPrice(displayCandle.close, selectedInstrument.decimals)}
                </span>
              </div>
              <div className="flex items-center gap-gutter-sm font-mono text-mono-sm tabular-nums">
                <span className="text-dark-primary">EMA 20</span>
                <span className="text-dark-secondary">EMA 50</span>
                <span className="text-dark-on-surface-variant">
                  RSI {selectedInstrument.rsi14.toFixed(1)}
                </span>
              </div>
            </div>

            <CandlestickChart
              candles={candles}
              decimals={selectedInstrument.decimals}
              heightClass="h-52"
              showEma20
              showEma50
              onHoverCandle={setHoveredCandle}
              ariaLabel={`${selectedInstrument.symbol} 1H candlestick chart with EMA overlays`}
            />
          </div>
        </div>

        {/* Right 4 Cols: AI Market Intelligence Synthesis */}
        <div className="xl:col-span-4 flex flex-col justify-between gap-gutter-md p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant min-w-0">
          <div className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-md font-semibold text-dark-on-surface">
                AI Signal Synthesis
              </h2>
              <span
                role="status"
                className={`px-gutter-sm py-1 rounded-sm font-label text-label-sm font-semibold whitespace-nowrap ${
                  selectedInstrument.aiBias === 'BULLISH'
                    ? 'bg-bullish-container text-on-bullish-container'
                    : 'bg-bearish-container text-on-bearish-container'
                }`}
              >
                CONFIDENCE {selectedInstrument.confidence}%
              </span>
            </div>

            {/* Bullish / Bearish Probability Bar */}
            <div className="flex flex-col gap-gutter-xs p-gutter-sm rounded bg-dark-surface-container-low border border-dark-outline-variant">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm font-semibold text-bullish tabular-nums">
                  BULLISH {selectedInstrument.bullProb}%
                </span>
                <span className="font-label text-label-sm font-semibold text-bearish tabular-nums">
                  BEARISH {selectedInstrument.bearProb}%
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-bearish-container overflow-hidden flex">
                <div
                  className="h-full bg-bullish transition-all duration-200"
                  style={{ width: `${selectedInstrument.bullProb}%` }}
                />
              </div>
              <div className="flex items-center justify-between mt-1 gap-2">
                <span className="font-body text-body-sm text-dark-on-surface-variant truncate">
                  Regime: {selectedInstrument.regime}
                </span>
                <span className="font-mono text-mono-sm text-dark-secondary shrink-0">
                  24H HORIZON
                </span>
              </div>
            </div>

            {/* Supporting Evidence */}
            <div className="flex flex-col gap-gutter-sm">
              <h3 className="font-label text-[11px] font-semibold text-dark-outline uppercase tracking-wider">
                Supporting Evidence
              </h3>
              <ul className="flex flex-col gap-gutter-sm">
                {selectedInstrument.evidence.slice(0, 2).map((ev, i) => (
                  <li
                    key={i}
                    className="p-gutter-sm rounded bg-dark-surface-container-low border border-dark-outline-variant flex items-start gap-gutter-sm"
                  >
                    {ev.icon === 'trend' ? (
                      <TrendingUp className="w-4 h-4 text-dark-secondary mt-0.5 shrink-0" />
                    ) : (
                      <BarChart3 className="w-4 h-4 text-dark-secondary mt-0.5 shrink-0" />
                    )}
                    <span className="font-body text-body-sm text-dark-on-surface">{ev.summary}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Risk Warning */}
            <div className="p-gutter-sm rounded bg-warning-container text-on-warning-container flex items-start gap-gutter-sm">
              <AlertTriangle className="w-[18px] h-[18px] shrink-0 mt-0.5" />
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm font-semibold">
                  {selectedInstrument.warning.title}
                </span>
                <span className="font-body text-body-sm">{selectedInstrument.warning.detail}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('ai-intelligence-dashboard')}
            className="w-full py-2.5 px-gutter-md rounded bg-dark-surface-container-high border border-dark-outline-variant text-dark-secondary hover:bg-dark-surface-container-highest transition-colors duration-100 font-label text-label-lg font-semibold"
          >
            Open Full AI Intelligence
          </button>
        </div>
      </section>

      {/* Bottom Row: Live Market Watchlist + Open Positions */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-md items-stretch">
        {/* Live Market Watchlist (7 cols) */}
        <div className="xl:col-span-7 flex flex-col gap-gutter-sm p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant min-w-0">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-md font-semibold text-dark-on-surface">
              Live Market Watchlist
            </h2>
            <span className="font-mono text-mono-sm text-dark-on-surface-variant">
              {watchlistItems.length} INSTRUMENTS · MULTI-ASSET
            </span>
          </div>
          <div className="w-full overflow-x-auto rounded bg-dark-surface-container-low border border-dark-outline-variant">
            <table className="w-full text-left border-collapse">
              <thead className="bg-dark-surface-container-lowest border-b border-dark-outline-variant">
                <tr>
                  <th scope="col" className="px-gutter-md py-gutter-sm text-dark-on-surface-variant font-label text-label-sm font-semibold uppercase">
                    Symbol
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm text-right text-dark-on-surface-variant font-label text-label-sm font-semibold uppercase">
                    Last
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm text-right text-dark-on-surface-variant font-label text-label-sm font-semibold uppercase">
                    24h Chg
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm text-dark-on-surface-variant font-label text-label-sm font-semibold uppercase">
                    AI Signal
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-outline-variant">
                {watchlistItems.map((item) => (
                  <tr
                    key={item.symbol}
                    onClick={() => onOpenInTerminal(item.symbol)}
                    className="hover:bg-dark-surface-container-high transition-colors duration-100 cursor-pointer"
                  >
                    <td className="px-gutter-md py-2.5 whitespace-nowrap">
                      <span className="font-label text-label-lg font-semibold text-dark-on-surface">
                        {item.symbol}
                      </span>
                      <span className="font-body text-body-sm text-dark-on-surface-variant ml-2">
                        {item.categoryLabel}
                      </span>
                    </td>
                    <td className="px-gutter-md py-2.5 text-right font-mono text-mono-md text-dark-on-surface tabular-nums whitespace-nowrap">
                      {formatPrice(item.price, item.decimals)}
                    </td>
                    <td
                      className={`px-gutter-md py-2.5 text-right font-mono text-mono-md tabular-nums whitespace-nowrap ${
                        item.changePct >= 0 ? 'text-bullish' : 'text-bearish'
                      }`}
                    >
                      {item.changePct >= 0 ? '+' : ''}
                      {item.changePct.toFixed(2)}%
                    </td>
                    <td className="px-gutter-md py-2.5 whitespace-nowrap">
                      <span
                        className={`px-gutter-sm py-1 rounded-sm font-label text-label-sm font-semibold ${
                          item.aiBias === 'BULLISH'
                            ? 'bg-bullish-container text-on-bullish-container'
                            : 'bg-bearish-container text-on-bearish-container'
                        }`}
                      >
                        {item.aiBias === 'BULLISH' ? 'BULL' : 'BEAR'}{' '}
                        {item.aiBias === 'BULLISH' ? item.bullProb : item.bearProb}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Active Positions Summary (5 cols) */}
        <div className="xl:col-span-5 flex flex-col gap-gutter-sm p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant min-w-0">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-md font-semibold text-dark-on-surface">
              Active Positions
            </h2>
            <span
              className={`font-mono text-mono-sm tabular-nums ${
                totalOpenPnL >= 0 ? 'text-bullish' : 'text-bearish'
              }`}
            >
              {formatCurrency(totalOpenPnL, true)} OPEN
            </span>
          </div>
          <div className="w-full overflow-x-auto rounded bg-dark-surface-container-low border border-dark-outline-variant">
            <table className="w-full text-left border-collapse">
              <thead className="bg-dark-surface-container-lowest border-b border-dark-outline-variant">
                <tr>
                  <th scope="col" className="px-gutter-md py-gutter-sm text-dark-on-surface-variant font-label text-label-sm font-semibold uppercase">
                    Position
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm text-right text-dark-on-surface-variant font-label text-label-sm font-semibold uppercase">
                    Entry
                  </th>
                  <th scope="col" className="px-gutter-md py-gutter-sm text-right text-dark-on-surface-variant font-label text-label-sm font-semibold uppercase">
                    Unrealized
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-outline-variant">
                {positionPnLs.map((pos) => {
                  const inst = instruments.find((i) => i.symbol === pos.symbol);
                  const dec = inst?.decimals ?? 2;
                  return (
                    <tr
                      key={pos.id}
                      onClick={() => onOpenInTerminal(pos.symbol)}
                      className="hover:bg-dark-surface-container-high transition-colors duration-100 cursor-pointer"
                    >
                      <td className="px-gutter-md py-2.5 whitespace-nowrap">
                        <span className="font-label text-label-lg font-semibold text-dark-on-surface">
                          {pos.symbol}
                        </span>
                        <span
                          className={`font-label text-label-sm font-semibold ml-2 ${
                            pos.side === 'LONG' ? 'text-bullish' : 'text-bearish'
                          }`}
                        >
                          {pos.qtyLabel}
                        </span>
                      </td>
                      <td className="px-gutter-md py-2.5 text-right font-mono text-mono-md text-dark-on-surface-variant tabular-nums whitespace-nowrap">
                        {formatPrice(pos.entry, dec)}
                      </td>
                      <td
                        className={`px-gutter-md py-2.5 text-right font-mono text-mono-md tabular-nums whitespace-nowrap ${
                          pos.pnl >= 0 ? 'text-bullish' : 'text-bearish'
                        }`}
                      >
                        {formatCurrency(pos.pnl, true)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
