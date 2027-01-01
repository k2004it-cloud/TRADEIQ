import { useEffect, useMemo, useState } from 'react';
import { ShieldCheck, XCircle, ChevronDown } from 'lucide-react';
import type {
  CandlePoint,
  MarketInstrument,
  OrderSide,
  OrderType,
  PlacedOrder,
  Timeframe,
} from '../types/trading';
import {
  buildInitialTape,
  buildOrderBook,
  formatCurrency,
  formatPrice,
  generateCandles,
} from '../data/marketData';
import { CandlestickChart, RsiChart } from './CandlestickChart';

interface TradingTerminalProps {
  instruments: MarketInstrument[];
  selectedSymbol: string;
  onSelectSymbol: (symbol: string) => void;
  orders: PlacedOrder[];
  onPlaceOrder: (order: Omit<PlacedOrder, 'id' | 'status' | 'timestamp'>) => void;
  onCancelOrder: (orderId: string) => void;
  portfolioEquity: number;
}

const TIMEFRAMES: Timeframe[] = ['5m', '15m', '1H', '4H', '1D'];

export function TradingTerminal({
  instruments,
  selectedSymbol,
  onSelectSymbol,
  orders,
  onPlaceOrder,
  onCancelOrder,
  portfolioEquity,
}: TradingTerminalProps) {
  const instrument = useMemo(
    () => instruments.find((i) => i.symbol === selectedSymbol) ?? instruments[0],
    [instruments, selectedSymbol]
  );

  const [timeframe, setTimeframe] = useState<Timeframe>('1H');
  const [showEma20, setShowEma20] = useState(true);
  const [showVwap, setShowVwap] = useState(true);
  const [showRsi, setShowRsi] = useState(true);
  const [hoveredCandle, setHoveredCandle] = useState<CandlePoint | null>(null);

  const [side, setSide] = useState<OrderSide>('BUY');
  const [orderType, setOrderType] = useState<OrderType>('LIMIT');
  const [qtyInput, setQtyInput] = useState(String(instrument.defaultQty));
  const [priceInput, setPriceInput] = useState(instrument.price.toFixed(instrument.decimals));
  const [stopInput, setStopInput] = useState(instrument.defaultStop.toFixed(instrument.decimals));
  const [tpInput, setTpInput] = useState(instrument.defaultTakeProfit.toFixed(instrument.decimals));
  const [orderTab, setOrderTab] = useState<'WORKING' | 'ALL'>('WORKING');
  const [formNotice, setFormNotice] = useState<{ tone: 'bullish' | 'bearish'; text: string } | null>(null);

  // Sync ticket defaults when instrument changes
  useEffect(() => {
    setQtyInput(String(instrument.defaultQty));
    setPriceInput(instrument.price.toFixed(instrument.decimals));
    setStopInput(instrument.defaultStop.toFixed(instrument.decimals));
    setTpInput(instrument.defaultTakeProfit.toFixed(instrument.decimals));
    setSide(instrument.aiBias === 'BULLISH' ? 'BUY' : 'SELL');
    setFormNotice(null);
  }, [instrument.symbol]); // eslint-disable-line react-hooks/exhaustive-deps

  const candles = useMemo(() => generateCandles(instrument, timeframe, 16), [instrument, timeframe]);
  const displayCandle = hoveredCandle ?? candles[candles.length - 1];
  const orderBook = useMemo(() => buildOrderBook(instrument), [instrument]);
  const tape = useMemo(() => buildInitialTape(instrument), [instrument]);

  const maxAskTotal = Math.max(...orderBook.asks.map((r) => r.total), 1);
  const maxBidTotal = Math.max(...orderBook.bids.map((r) => r.total), 1);

  const parsedQty = Math.max(0, Number(qtyInput.replace(/,/g, '')) || 0);
  const parsedPrice = orderType === 'MARKET'
    ? instrument.price
    : Math.max(0, Number(priceInput.replace(/,/g, '')) || instrument.price);
  const parsedStop = Math.max(0, Number(stopInput.replace(/,/g, '')) || 0);
  const parsedTp = Math.max(0, Number(tpInput.replace(/,/g, '')) || 0);

  const notional = parsedQty * parsedPrice;
  const riskPerUnit = Math.abs(parsedPrice - parsedStop);
  const rewardPerUnit = Math.abs(parsedTp - parsedPrice);
  const rrRatio = riskPerUnit > 0 ? rewardPerUnit / riskPerUnit : 0;
  const riskDollars = riskPerUnit * parsedQty;
  const equityAtRiskPct = portfolioEquity > 0 ? (riskDollars / portfolioEquity) * 100 : 0;

  const isAligned =
    (side === 'BUY' && instrument.aiBias === 'BULLISH') ||
    (side === 'SELL' && instrument.aiBias === 'BEARISH');

  const visibleOrders = orderTab === 'WORKING' ? orders.filter((o) => o.status === 'WORKING') : orders;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedQty <= 0) {
      setFormNotice({ tone: 'bearish', text: 'Enter a valid quantity greater than zero.' });
      return;
    }
    onPlaceOrder({
      symbol: instrument.symbol,
      side,
      type: orderType,
      qty: parsedQty,
      price: parsedPrice,
      stopLoss: parsedStop,
      takeProfit: parsedTp,
      notional,
    });
    setFormNotice({
      tone: 'bullish',
      text: `${side} ${parsedQty.toLocaleString()} ${instrument.symbol} (${orderType}) routed at ${formatPrice(
        parsedPrice,
        instrument.decimals
      )}.`,
    });
  };

  return (
    <div className="flex flex-col gap-gutter-md">
      {/* Instrument Ticker Bar */}
      <section
        aria-label="Active instrument summary"
        className="p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-md"
      >
        <div className="flex flex-wrap items-center gap-gutter-md">
          <div className="flex flex-col">
            <div className="flex items-center gap-gutter-sm">
              <div className="relative flex items-center">
                <select
                  aria-label="Select trading instrument"
                  value={instrument.symbol}
                  onChange={(e) => onSelectSymbol(e.target.value)}
                  className="appearance-none bg-transparent pr-6 font-headline text-headline-md font-semibold text-dark-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-dark-secondary rounded cursor-pointer"
                >
                  {instruments.map((inst) => (
                    <option key={inst.symbol} value={inst.symbol} className="bg-dark-surface-container text-dark-on-surface">
                      {inst.symbol} · {inst.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-dark-on-surface-variant pointer-events-none absolute right-0" />
              </div>
              <span className="px-gutter-sm py-0.5 rounded-sm bg-dark-surface-container-lowest font-mono text-mono-sm text-dark-on-surface-variant">
                {instrument.exchange}
              </span>
            </div>
            <span className="font-body text-body-sm text-dark-on-surface-variant">
              {instrument.venue}
            </span>
          </div>

          <div className="pl-gutter-md border-l border-dark-outline-variant flex items-baseline gap-gutter-sm">
            <span className="font-mono text-mono-lg font-semibold text-dark-on-surface tabular-nums">
              {formatPrice(instrument.price, instrument.decimals)}
            </span>
            <span
              className={`font-mono text-mono-md tabular-nums ${
                instrument.change >= 0 ? 'text-bullish' : 'text-bearish'
              }`}
            >
              {instrument.change >= 0 ? '+' : ''}
              {formatPrice(instrument.change, instrument.decimals)} ({instrument.changePct >= 0 ? '+' : ''}
              {instrument.changePct.toFixed(2)}%)
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-lg">
          <div className="flex flex-col">
            <span className="font-label text-[11px] font-semibold text-dark-outline uppercase">
              BID / ASK
            </span>
            <span className="font-mono text-mono-md text-dark-on-surface tabular-nums">
              {formatPrice(instrument.bid, instrument.decimals)} /{' '}
              {formatPrice(instrument.ask, instrument.decimals)}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-label text-[11px] font-semibold text-dark-outline uppercase">
              24H VOL
            </span>
            <span className="font-mono text-mono-md text-dark-on-surface tabular-nums">
              {instrument.volumeLabel}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="font-label text-[11px] font-semibold text-dark-outline uppercase">
              ATR (14)
            </span>
            <span className="font-mono text-mono-md text-dark-on-surface tabular-nums">
              {formatPrice(instrument.atr14, instrument.decimals)}
            </span>
          </div>
          <span
            role="status"
            className={`px-gutter-sm py-1 rounded-sm font-label text-label-sm font-semibold whitespace-nowrap ${
              instrument.aiBias === 'BULLISH'
                ? 'bg-bullish-container text-on-bullish-container'
                : 'bg-bearish-container text-on-bearish-container'
            }`}
          >
            AI BIAS: {instrument.aiBias}{' '}
            {instrument.aiBias === 'BULLISH' ? instrument.bullProb : instrument.bearProb}%
          </span>
        </div>
      </section>

      {/* 3-Column Terminal Grid (6 cols Chart, 3 cols Order Book, 3 cols Order Ticket) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-md items-stretch">
        {/* Left 6 Cols: Candlestick Chart & Technical Indicators */}
        <div className="xl:col-span-6 flex flex-col gap-gutter-sm p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant min-w-0">
          {/* Chart Controls */}
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="inline-flex items-center gap-gutter-xs p-1 rounded bg-dark-surface-container-lowest border border-dark-outline-variant">
              {TIMEFRAMES.map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  className={`px-gutter-sm py-1 rounded-sm font-mono text-mono-sm transition-colors duration-100 ${
                    timeframe === tf
                      ? 'bg-dark-surface-container-high text-dark-secondary'
                      : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-gutter-xs">
              <button
                type="button"
                onClick={() => setShowEma20((v) => !v)}
                className={`px-gutter-sm py-1 rounded-sm border font-mono text-mono-sm transition-colors ${
                  showEma20
                    ? 'bg-dark-surface-container-high border-dark-primary/60 text-dark-primary'
                    : 'bg-dark-surface-container-low border-dark-outline-variant text-dark-outline'
                }`}
              >
                EMA 20
              </button>
              <button
                type="button"
                onClick={() => setShowVwap((v) => !v)}
                className={`px-gutter-sm py-1 rounded-sm border font-mono text-mono-sm transition-colors ${
                  showVwap
                    ? 'bg-dark-surface-container-high border-dark-secondary/60 text-dark-secondary'
                    : 'bg-dark-surface-container-low border-dark-outline-variant text-dark-outline'
                }`}
              >
                VWAP
              </button>
              <button
                type="button"
                onClick={() => setShowRsi((v) => !v)}
                className={`px-gutter-sm py-1 rounded-sm border font-mono text-mono-sm transition-colors ${
                  showRsi
                    ? 'bg-dark-surface-container-high border-dark-outline text-dark-on-surface'
                    : 'bg-dark-surface-container-low border-dark-outline-variant text-dark-outline'
                }`}
              >
                RSI 14
              </button>
            </div>
          </div>

          {/* Main Candlestick Canvas */}
          <div className="flex-1 flex flex-col gap-gutter-sm p-gutter-sm rounded bg-dark-surface-container-lowest border border-dark-outline-variant">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm font-mono text-mono-sm tabular-nums">
              <span className="text-dark-on-surface-variant">
                O {formatPrice(displayCandle.open, instrument.decimals)} · H{' '}
                {formatPrice(displayCandle.high, instrument.decimals)} · L{' '}
                {formatPrice(displayCandle.low, instrument.decimals)} · C{' '}
                {formatPrice(displayCandle.close, instrument.decimals)}
              </span>
              <span className="text-dark-secondary">
                VWAP {formatPrice(instrument.price + instrument.vwapOffset, instrument.decimals)}
              </span>
            </div>

            <CandlestickChart
              candles={candles}
              decimals={instrument.decimals}
              heightClass="h-72"
              showVolume
              showEma20={showEma20}
              showEma50={false}
              showVwap={showVwap}
              onHoverCandle={setHoveredCandle}
              ariaLabel={`${instrument.symbol} ${timeframe} candlestick chart with VWAP, EMA, and volume`}
            />

            {/* RSI Sub-pane */}
            {showRsi && (
              <div className="pt-gutter-sm border-t border-dark-outline-variant flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between font-mono text-mono-sm tabular-nums">
                  <span className="text-dark-on-surface-variant">RSI (14)</span>
                  <span className="text-dark-secondary">
                    {instrument.rsi14.toFixed(2)} ·{' '}
                    {instrument.rsi14 >= 60
                      ? 'Neutral-Bullish'
                      : instrument.rsi14 <= 45
                      ? 'Softening'
                      : 'Balanced'}
                  </span>
                </div>
                <RsiChart candles={candles} />
              </div>
            )}
          </div>
        </div>

        {/* Middle 3 Cols: Level 2 Order Book & Time & Sales */}
        <div className="xl:col-span-3 flex flex-col justify-between gap-gutter-md p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant min-w-0">
          <div className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md font-semibold text-dark-on-surface">
                Order Book
              </h2>
              <span className="font-mono text-mono-sm text-dark-on-surface-variant tabular-nums">
                SPREAD {formatPrice(instrument.spread, instrument.decimals)}
              </span>
            </div>

            <div className="flex flex-col gap-gutter-xs font-mono text-mono-sm tabular-nums">
              <div className="grid grid-cols-3 text-dark-outline pb-1 border-b border-dark-outline-variant text-[11px]">
                <span>PRICE</span>
                <span className="text-right">SIZE</span>
                <span className="text-right">TOTAL</span>
              </div>

              {/* Asks */}
              {orderBook.asks.map((row) => (
                <button
                  key={`ask-${row.price}`}
                  type="button"
                  onClick={() => {
                    setOrderType('LIMIT');
                    setPriceInput(row.price.toFixed(instrument.decimals));
                  }}
                  title="Click to populate Limit Price"
                  className="relative overflow-hidden grid grid-cols-3 py-1.5 px-1.5 rounded-sm bg-dark-surface-container-lowest hover:bg-dark-surface-container-high transition-colors text-left"
                >
                  <span
                    className="absolute inset-y-0 right-0 bg-bearish/12 pointer-events-none"
                    style={{ width: `${(row.total / maxAskTotal) * 100}%` }}
                  />
                  <span className="relative text-bearish">{formatPrice(row.price, instrument.decimals)}</span>
                  <span className="relative text-right text-dark-on-surface">{row.size.toLocaleString()}</span>
                  <span className="relative text-right text-dark-on-surface-variant">
                    {row.total.toLocaleString()}
                  </span>
                </button>
              ))}

              {/* Mid Spread */}
              <div className="my-1 py-1.5 px-gutter-sm rounded bg-dark-surface-container-high flex items-center justify-between">
                <span className="text-dark-on-surface font-mono text-mono-md font-semibold">
                  {formatPrice(instrument.price, instrument.decimals)}
                </span>
                <span className="text-dark-secondary font-label text-label-sm font-semibold">MID</span>
              </div>

              {/* Bids */}
              {orderBook.bids.map((row) => (
                <button
                  key={`bid-${row.price}`}
                  type="button"
                  onClick={() => {
                    setOrderType('LIMIT');
                    setPriceInput(row.price.toFixed(instrument.decimals));
                  }}
                  title="Click to populate Limit Price"
                  className="relative overflow-hidden grid grid-cols-3 py-1.5 px-1.5 rounded-sm bg-dark-surface-container-lowest hover:bg-dark-surface-container-high transition-colors text-left"
                >
                  <span
                    className="absolute inset-y-0 right-0 bg-bullish/12 pointer-events-none"
                    style={{ width: `${(row.total / maxBidTotal) * 100}%` }}
                  />
                  <span className="relative text-bullish">{formatPrice(row.price, instrument.decimals)}</span>
                  <span className="relative text-right text-dark-on-surface">{row.size.toLocaleString()}</span>
                  <span className="relative text-right text-dark-on-surface-variant">
                    {row.total.toLocaleString()}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Time & Sales */}
          <div className="pt-gutter-sm border-t border-dark-outline-variant flex flex-col gap-gutter-xs">
            <h3 className="font-label text-[11px] font-semibold text-dark-outline uppercase tracking-wider">
              Time &amp; Sales
            </h3>
            <div className="flex flex-col gap-1.5 font-mono text-mono-sm tabular-nums">
              {tape.map((t) => (
                <div key={t.id} className="flex justify-between">
                  <span className="text-dark-outline">{t.time}</span>
                  <span className={t.side === 'BUY' ? 'text-bullish' : 'text-bearish'}>
                    {formatPrice(t.price, instrument.decimals)}
                  </span>
                  <span className="text-dark-on-surface">{t.size.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 3 Cols: Institutional Order Ticket */}
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-3 flex flex-col justify-between gap-gutter-md p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant min-w-0"
        >
          <div className="flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md font-semibold text-dark-on-surface">
              Order Ticket
            </h2>

            {/* Buy / Sell Toggle */}
            <div className="grid grid-cols-2 gap-gutter-xs p-1 rounded bg-dark-surface-container-lowest border border-dark-outline-variant">
              <button
                type="button"
                onClick={() => setSide('BUY')}
                className={`py-2 rounded-sm font-label text-label-lg font-semibold transition-colors ${
                  side === 'BUY'
                    ? 'bg-bullish text-on-bullish'
                    : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                BUY / LONG
              </button>
              <button
                type="button"
                onClick={() => setSide('SELL')}
                className={`py-2 rounded-sm font-label text-label-lg font-semibold transition-colors ${
                  side === 'SELL'
                    ? 'bg-bearish text-on-bearish'
                    : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                SELL / SHORT
              </button>
            </div>

            {/* Order Type */}
            <div className="grid grid-cols-3 gap-gutter-xs">
              {(['LIMIT', 'MARKET', 'TWAP'] as OrderType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setOrderType(type)}
                  className={`py-1.5 rounded-sm border font-label text-label-sm font-semibold transition-colors ${
                    orderType === type
                      ? 'bg-dark-surface-container-high border-dark-secondary text-dark-secondary'
                      : 'bg-dark-surface-container-low border-dark-outline-variant text-dark-on-surface-variant hover:text-dark-on-surface'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            {/* Inputs */}
            <div className="flex flex-col gap-gutter-sm">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm font-semibold text-dark-on-surface-variant">
                  Quantity ({instrument.qtyUnit})
                </span>
                <input
                  type="text"
                  value={qtyInput}
                  onChange={(e) => setQtyInput(e.target.value)}
                  className="w-full px-gutter-sm py-2 rounded bg-dark-surface-container-lowest border border-dark-outline-variant font-mono text-mono-md text-dark-on-surface tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-dark-secondary"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm font-semibold text-dark-on-surface-variant">
                  {orderType === 'MARKET' ? 'Estimated Fill Price' : 'Limit Price (USD)'}
                </span>
                <input
                  type="text"
                  disabled={orderType === 'MARKET'}
                  value={orderType === 'MARKET' ? instrument.price.toFixed(instrument.decimals) : priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  className="w-full px-gutter-sm py-2 rounded bg-dark-surface-container-lowest border border-dark-outline-variant font-mono text-mono-md text-dark-on-surface tabular-nums disabled:opacity-65 focus:outline-none focus-visible:ring-2 focus-visible:ring-dark-secondary"
                />
              </label>
              <div className="grid grid-cols-2 gap-gutter-sm">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm font-semibold text-dark-on-surface-variant">
                    Stop Loss
                  </span>
                  <input
                    type="text"
                    value={stopInput}
                    onChange={(e) => setStopInput(e.target.value)}
                    className="w-full px-gutter-sm py-2 rounded bg-dark-surface-container-lowest border border-dark-outline-variant font-mono text-mono-md text-bearish tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-dark-secondary"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm font-semibold text-dark-on-surface-variant">
                    Take Profit
                  </span>
                  <input
                    type="text"
                    value={tpInput}
                    onChange={(e) => setTpInput(e.target.value)}
                    className="w-full px-gutter-sm py-2 rounded bg-dark-surface-container-lowest border border-dark-outline-variant font-mono text-mono-md text-bullish tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-dark-secondary"
                  />
                </label>
              </div>
            </div>

            {/* Risk Summary */}
            <div className="p-gutter-sm rounded bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-1.5 font-mono text-mono-sm tabular-nums">
              <div className="flex justify-between">
                <span className="text-dark-on-surface-variant">Notional Value</span>
                <span className="text-dark-on-surface">{formatCurrency(notional)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-on-surface-variant">Risk / Reward</span>
                <span className="text-dark-secondary">1 : {rrRatio.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-on-surface-variant">Equity at Risk</span>
                <span className="text-dark-on-surface">
                  {equityAtRiskPct.toFixed(2)}% ({formatCurrency(riskDollars)})
                </span>
              </div>
            </div>

            {/* AI Pre-Trade Check */}
            <div className="p-gutter-sm rounded bg-dark-surface-container-high border border-dark-outline-variant flex items-start gap-gutter-sm">
              <ShieldCheck
                className={`w-4 h-4 shrink-0 mt-0.5 ${isAligned ? 'text-dark-secondary' : 'text-warning'}`}
              />
              <div className="flex flex-col gap-0.5">
                <span
                  className={`font-label text-label-sm font-semibold ${
                    isAligned ? 'text-dark-secondary' : 'text-warning'
                  }`}
                >
                  AI PRE-TRADE GUARD
                </span>
                <span className="font-body text-body-sm text-dark-on-surface">
                  {isAligned
                    ? `Aligned with 1H/4H momentum regime (${
                        instrument.aiBias === 'BULLISH' ? instrument.bullProb : instrument.bearProb
                      }% ${instrument.aiBias}).`
                    : `Counter-trend to current AI regime (${instrument.aiBias} ${
                        instrument.aiBias === 'BULLISH' ? instrument.bullProb : instrument.bearProb
                      }%). Confirm sizing.`}
                </span>
              </div>
            </div>

            {formNotice && (
              <div
                role="status"
                className={`px-gutter-sm py-2 rounded text-body-sm ${
                  formNotice.tone === 'bullish'
                    ? 'bg-bullish-container text-on-bullish-container'
                    : 'bg-bearish-container text-on-bearish-container'
                }`}
              >
                {formNotice.text}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-gutter-md rounded bg-electric-blue text-on-electric-blue hover:bg-electric-blue/90 transition-colors duration-100 font-label text-label-lg font-semibold"
          >
            Place {side === 'BUY' ? 'Buy' : 'Sell'} Order
          </button>
        </form>
      </section>

      {/* Bottom Blotter: Working & Recent Orders */}
      <section className="p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant flex flex-col gap-gutter-sm">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-md">
            <h2 className="font-headline text-headline-md font-semibold text-dark-on-surface">
              Order Blotter
            </h2>
            <div className="inline-flex items-center gap-1 p-1 rounded bg-dark-surface-container-lowest border border-dark-outline-variant">
              <button
                type="button"
                onClick={() => setOrderTab('WORKING')}
                className={`px-gutter-sm py-1 rounded-sm font-label text-label-sm font-semibold ${
                  orderTab === 'WORKING'
                    ? 'bg-dark-surface-container-high text-dark-secondary'
                    : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                Working ({orders.filter((o) => o.status === 'WORKING').length})
              </button>
              <button
                type="button"
                onClick={() => setOrderTab('ALL')}
                className={`px-gutter-sm py-1 rounded-sm font-label text-label-sm font-semibold ${
                  orderTab === 'ALL'
                    ? 'bg-dark-surface-container-high text-dark-secondary'
                    : 'text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                All ({orders.length})
              </button>
            </div>
          </div>
          <span className="font-mono text-mono-sm text-dark-on-surface-variant">
            Click any Order Book row to populate Limit Price
          </span>
        </div>

        <div className="w-full overflow-x-auto rounded bg-dark-surface-container-low border border-dark-outline-variant">
          <table className="w-full text-left border-collapse">
            <thead className="bg-dark-surface-container-lowest border-b border-dark-outline-variant">
              <tr>
                <th className="px-gutter-md py-2 text-dark-on-surface-variant font-label text-label-sm font-semibold uppercase">Order ID</th>
                <th className="px-gutter-md py-2 text-dark-on-surface-variant font-label text-label-sm font-semibold uppercase">Time</th>
                <th className="px-gutter-md py-2 text-dark-on-surface-variant font-label text-label-sm font-semibold uppercase">Symbol</th>
                <th className="px-gutter-md py-2 text-dark-on-surface-variant font-label text-label-sm font-semibold uppercase">Side / Type</th>
                <th className="px-gutter-md py-2 text-right text-dark-on-surface-variant font-label text-label-sm font-semibold uppercase">Qty</th>
                <th className="px-gutter-md py-2 text-right text-dark-on-surface-variant font-label text-label-sm font-semibold uppercase">Price</th>
                <th className="px-gutter-md py-2 text-right text-dark-on-surface-variant font-label text-label-sm font-semibold uppercase">Notional</th>
                <th className="px-gutter-md py-2 text-dark-on-surface-variant font-label text-label-sm font-semibold uppercase">Status</th>
                <th className="px-gutter-md py-2 text-right text-dark-on-surface-variant font-label text-label-sm font-semibold uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-outline-variant font-mono text-mono-sm tabular-nums">
              {visibleOrders.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-gutter-md py-6 text-center font-body text-body-sm text-dark-on-surface-variant">
                    No working orders. Use the Order Ticket above to stage a simulated trade.
                  </td>
                </tr>
              ) : (
                visibleOrders.map((ord) => {
                  const inst = instruments.find((i) => i.symbol === ord.symbol);
                  const dec = inst?.decimals ?? 2;
                  return (
                    <tr key={ord.id} className="hover:bg-dark-surface-container-high transition-colors">
                      <td className="px-gutter-md py-2.5 text-dark-on-surface">{ord.id}</td>
                      <td className="px-gutter-md py-2.5 text-dark-outline">{ord.timestamp}</td>
                      <td className="px-gutter-md py-2.5 font-label font-semibold text-dark-on-surface">{ord.symbol}</td>
                      <td className="px-gutter-md py-2.5">
                        <span className={ord.side === 'BUY' ? 'text-bullish' : 'text-bearish'}>
                          {ord.side}
                        </span>{' '}
                        <span className="text-dark-on-surface-variant">· {ord.type}</span>
                      </td>
                      <td className="px-gutter-md py-2.5 text-right text-dark-on-surface">{ord.qty.toLocaleString()}</td>
                      <td className="px-gutter-md py-2.5 text-right text-dark-on-surface">{formatPrice(ord.price, dec)}</td>
                      <td className="px-gutter-md py-2.5 text-right text-dark-on-surface-variant">{formatCurrency(ord.notional)}</td>
                      <td className="px-gutter-md py-2.5">
                        <span
                          className={`px-2 py-0.5 rounded-sm font-label text-[11px] font-semibold ${
                            ord.status === 'FILLED'
                              ? 'bg-bullish-container text-on-bullish-container'
                              : ord.status === 'WORKING'
                              ? 'bg-dark-surface-container-high text-dark-secondary'
                              : 'bg-dark-surface-container-lowest text-dark-outline'
                          }`}
                        >
                          {ord.status}
                        </span>
                      </td>
                      <td className="px-gutter-md py-2.5 text-right">
                        {ord.status === 'WORKING' ? (
                          <button
                            type="button"
                            onClick={() => onCancelOrder(ord.id)}
                            className="inline-flex items-center gap-1 text-bearish hover:underline font-label text-label-sm font-semibold"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Cancel
                          </button>
                        ) : (
                          <span className="text-dark-outline">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
