import type {
  ActivePosition,
  AlertItem,
  CandlePoint,
  FeatureAttribution,
  MarketInstrument,
  OrderBookRow,
  PlacedOrder,
  RiskWarningItem,
  Timeframe,
  TradeTapeRow,
} from '../types/trading';

export const INITIAL_INSTRUMENTS: MarketInstrument[] = [
  {
    symbol: 'NVDA',
    name: 'NVIDIA Corp',
    exchange: 'NASDAQ',
    venue: 'Direct Market Access · IBKR SmartRouter',
    assetClass: 'stocks',
    categoryLabel: 'Stocks',
    price: 142.68,
    prevClose: 138.34,
    change: 4.34,
    changePct: 3.14,
    bid: 142.66,
    ask: 142.69,
    spread: 0.03,
    decimals: 2,
    volumeLabel: '48.24M',
    atr14: 3.82,
    rsi14: 64.82,
    aiBias: 'BULLISH',
    bullProb: 81,
    bearProb: 19,
    confidence: 88,
    regime: 'Momentum Expansion',
    regimeTone: 'secondary',
    defaultQty: 1200,
    qtyUnit: 'Shares',
    defaultStop: 138.4,
    defaultTakeProfit: 151.0,
    lotMultiplier: 1,
    vwapOffset: -1.23,
    evidence: [
      {
        category: 'OPTIONS FLOW · EQUITIES',
        weight: '0.31',
        summary: 'Institutional net call gamma increased +18.4% across mega-cap semis.',
        icon: 'trend',
      },
      {
        category: 'DARK POOL · SEMIS',
        weight: '0.24',
        summary: 'Block prints totaling $610M executed at ask-side VWAP during London–NY overlap.',
        icon: 'analytics',
      },
      {
        category: 'MACRO · REAL YIELDS',
        weight: '0.19',
        summary: '10Y real yields eased 6 bps, supporting equity multiple expansion.',
        icon: 'flow',
      },
    ],
    warning: {
      title: 'RISK WARNING · CRYPTO & FX',
      detail: 'BTC perpetual funding elevated (+0.042%); watch US CPI print at 08:30 EST.',
    },
  },
  {
    symbol: 'EUR/USD',
    name: 'Euro / US Dollar',
    exchange: 'EBS / FX',
    venue: 'Institutional Spot FX · LMAX Prime',
    assetClass: 'fx',
    categoryLabel: 'Forex',
    price: 1.0842,
    prevClose: 1.0797,
    change: 0.0045,
    changePct: 0.42,
    bid: 1.0841,
    ask: 1.0843,
    spread: 0.0002,
    decimals: 4,
    volumeLabel: '1.42B',
    atr14: 0.0058,
    rsi14: 58.4,
    aiBias: 'BULLISH',
    bullProb: 68,
    bearProb: 32,
    confidence: 79,
    regime: 'Yield Differential',
    regimeTone: 'secondary',
    defaultQty: 250000,
    qtyUnit: 'Units',
    defaultStop: 1.0785,
    defaultTakeProfit: 1.095,
    lotMultiplier: 1,
    vwapOffset: -0.0018,
    evidence: [
      {
        category: 'RATES & FX · MACRO',
        weight: '0.29',
        summary: 'US–DE 2Y spread narrowed 8 bps over 48h, reinforcing institutional accumulation above 1.0800.',
        icon: 'analytics',
      },
      {
        category: 'POSITIONING · CFTC',
        weight: '0.22',
        summary: 'Leveraged funds trimmed USD longs by $2.1B ahead of US inflation release.',
        icon: 'trend',
      },
    ],
    warning: {
      title: 'EVENT RISK · US CPI RELEASE',
      detail: 'Implied overnight EUR/USD vol jumped to 11.4%; tighten stops ahead of 08:30 EST.',
    },
  },
  {
    symbol: 'XAU/USD',
    name: 'Spot Gold',
    exchange: 'COMEX / OTC',
    venue: 'Precious Metals Liquidity · Bullion Desk',
    assetClass: 'commodities',
    categoryLabel: 'Gold',
    price: 2684.5,
    prevClose: 2660.3,
    change: 24.2,
    changePct: 0.91,
    bid: 2684.2,
    ask: 2684.8,
    spread: 0.6,
    decimals: 2,
    volumeLabel: '312.8K oz',
    atr14: 26.4,
    rsi14: 61.2,
    aiBias: 'BULLISH',
    bullProb: 62,
    bearProb: 38,
    confidence: 74,
    regime: 'Breakout Structure',
    regimeTone: 'secondary',
    defaultQty: 40,
    qtyUnit: 'Ounces',
    defaultStop: 2642.0,
    defaultTakeProfit: 2745.0,
    lotMultiplier: 1,
    vwapOffset: -9.8,
    evidence: [
      {
        category: 'RESERVE FLOWS · SOVEREIGN',
        weight: '0.26',
        summary: 'Physical ETF inflows recorded 4th consecutive positive session (+18.2 tonnes).',
        icon: 'trend',
      },
      {
        category: 'CORRELATION · DXY',
        weight: '0.21',
        summary: 'Gold resilience despite modest USD rebound signals sovereign dip buying.',
        icon: 'analytics',
      },
    ],
    warning: {
      title: 'CORRELATION WATCH · NDX–GOLD',
      detail: '10D NDX–Gold correlation reached +0.48; reduced hedge efficiency if real yields spike.',
    },
  },
  {
    symbol: 'BTC/USD',
    name: 'Bitcoin Spot',
    exchange: 'COINBASE',
    venue: 'Multi-Venue Aggregation · Coinbase / CME',
    assetClass: 'crypto',
    categoryLabel: 'Crypto',
    price: 94210.5,
    prevClose: 95335.6,
    change: -1125.1,
    changePct: -1.18,
    bid: 94202.0,
    ask: 94219.0,
    spread: 17.0,
    decimals: 2,
    volumeLabel: '$3.84B',
    atr14: 2410.0,
    rsi14: 44.6,
    aiBias: 'BEARISH',
    bullProb: 36,
    bearProb: 64,
    confidence: 82,
    regime: 'Mean Reversion',
    regimeTone: 'warning',
    defaultQty: 1.5,
    qtyUnit: 'BTC',
    defaultStop: 96800.0,
    defaultTakeProfit: 90400.0,
    lotMultiplier: 1,
    vwapOffset: 685.0,
    evidence: [
      {
        category: 'DERIVATIVES · FUNDING',
        weight: '0.33',
        summary: 'Perpetual funding held at +0.042% (94th percentile), signaling crowded long leverage.',
        icon: 'analytics',
      },
      {
        category: 'ORDER BOOK · LIQUIDITY',
        weight: '0.25',
        summary: 'Downside liquidation cluster concentrated between $91,800 and $92,200.',
        icon: 'flow',
      },
    ],
    warning: {
      title: 'HIGH · CRYPTO LEVERAGE CROWDING',
      detail: 'Open interest divergence against spot CVD raises risk of sharp long flush below $93.4k.',
    },
  },
  {
    symbol: 'SPX500',
    name: 'S&P 500 Index',
    exchange: 'CME / CFD',
    venue: 'Index Futures Desk · CME Globex ES',
    assetClass: 'indices',
    categoryLabel: 'Index',
    price: 5984.2,
    prevClose: 5939.06,
    change: 45.14,
    changePct: 0.76,
    bid: 5983.95,
    ask: 5984.45,
    spread: 0.5,
    decimals: 2,
    volumeLabel: '1.68M',
    atr14: 38.6,
    rsi14: 62.9,
    aiBias: 'BULLISH',
    bullProb: 74,
    bearProb: 26,
    confidence: 85,
    regime: 'Low-Vol Grind',
    regimeTone: 'secondary',
    defaultQty: 10,
    qtyUnit: 'Contracts',
    defaultStop: 5920.0,
    defaultTakeProfit: 6085.0,
    lotMultiplier: 1,
    vwapOffset: -14.2,
    evidence: [
      {
        category: 'OPTIONS FLOW · EQUITIES',
        weight: '0.31',
        summary: 'Dealer net gamma flipped +$4.2B positive above SPX 5,950, compressing intraday volatility.',
        icon: 'trend',
      },
      {
        category: 'BREADTH · INTERNALS',
        weight: '0.23',
        summary: '74% of index constituents trading above their 20-day moving average.',
        icon: 'analytics',
      },
    ],
    warning: {
      title: 'MODERATE · US CPI STRADDLE',
      detail: 'Implied 1D SPX straddle prices a ±1.15% move tomorrow at 08:30 EST.',
    },
  },
  {
    symbol: 'AAPL',
    name: 'Apple Inc',
    exchange: 'NASDAQ',
    venue: 'Direct Market Access · IBKR SmartRouter',
    assetClass: 'stocks',
    categoryLabel: 'NASDAQ',
    price: 234.18,
    prevClose: 232.04,
    change: 2.14,
    changePct: 0.92,
    bid: 234.16,
    ask: 234.2,
    spread: 0.04,
    decimals: 2,
    volumeLabel: '31.92M',
    atr14: 3.15,
    rsi14: 56.1,
    aiBias: 'BULLISH',
    bullProb: 66,
    bearProb: 34,
    confidence: 76,
    regime: 'Steady Accumulation',
    regimeTone: 'secondary',
    defaultQty: 400,
    qtyUnit: 'Shares',
    defaultStop: 229.5,
    defaultTakeProfit: 244.0,
    lotMultiplier: 1,
    vwapOffset: -0.92,
    evidence: [
      {
        category: 'INSTITUTIONAL · FLOW',
        weight: '0.25',
        summary: 'Buyback execution window supporting bid-side depth during afternoon dips.',
        icon: 'trend',
      },
    ],
    warning: {
      title: 'WATCH · SERVICES MARGIN GUIDANCE',
      detail: 'Options skew slightly elevated into next week’s supply-chain channel checks.',
    },
  },
];

export const INITIAL_POSITIONS: ActivePosition[] = [
  {
    id: 'pos-nvda',
    symbol: 'NVDA',
    side: 'LONG',
    qtyLabel: 'LONG 1,200',
    qtyNumeric: 1200,
    entry: 131.4,
    multiplier: 1,
    stopLoss: 138.4,
    takeProfit: 151.0,
  },
  {
    id: 'pos-eurusd',
    symbol: 'EUR/USD',
    side: 'LONG',
    qtyLabel: 'LONG 2.5M',
    qtyNumeric: 2500000,
    entry: 1.0794,
    multiplier: 1,
    stopLoss: 1.078,
    takeProfit: 1.095,
  },
  {
    id: 'pos-xauusd',
    symbol: 'XAU/USD',
    side: 'LONG',
    qtyLabel: 'LONG 40 oz',
    qtyNumeric: 40,
    entry: 2642.0,
    multiplier: 1,
    stopLoss: 2620.0,
    takeProfit: 2740.0,
  },
  {
    id: 'pos-btcusd',
    symbol: 'BTC/USD',
    side: 'SHORT',
    qtyLabel: 'SHORT 1.5',
    qtyNumeric: 1.5,
    entry: 95346.5,
    multiplier: 1,
    stopLoss: 96800.0,
    takeProfit: 90400.0,
  },
];

export const INITIAL_ORDERS: PlacedOrder[] = [
  {
    id: 'ORD-9041',
    symbol: 'SPX500',
    side: 'BUY',
    type: 'LIMIT',
    qty: 4,
    price: 5962.5,
    stopLoss: 5920.0,
    takeProfit: 6045.0,
    status: 'WORKING',
    timestamp: '14:18:22',
    notional: 23850,
  },
  {
    id: 'ORD-9038',
    symbol: 'EUR/USD',
    side: 'BUY',
    type: 'TWAP',
    qty: 500000,
    price: 1.0835,
    stopLoss: 1.0785,
    takeProfit: 1.094,
    status: 'FILLED',
    timestamp: '13:52:10',
    notional: 541750,
  },
];

export const INITIAL_FEATURES: FeatureAttribution[] = [
  { label: 'Order Flow Imbalance', pct: 28.4, barWidth: 82, color: 'blue' },
  { label: 'Macro Yield Spread', pct: 21.1, barWidth: 64, color: 'cyan' },
  { label: 'Cross-Asset Momentum', pct: 18.7, barWidth: 56, color: 'blue' },
  { label: 'Options Gamma Skew', pct: 14.2, barWidth: 42, color: 'cyan' },
];

export const INITIAL_SUPPORTING_EVIDENCE = [
  {
    id: 'ev-1',
    category: 'OPTIONS FLOW · EQUITIES',
    weight: '0.31',
    symbol: 'SPX500',
    text: 'Dealer net gamma flipped +$4.2B positive above SPX 5,950, compressing realized intraday volatility.',
  },
  {
    id: 'ev-2',
    category: 'RATES & FX · MACRO',
    weight: '0.24',
    symbol: 'EUR/USD',
    text: 'US–DE 2Y spread narrowed 8 bps over 48h, reinforcing EUR/USD institutional accumulation above 1.0800.',
  },
  {
    id: 'ev-3',
    category: 'DARK POOL · SEMIS',
    weight: '0.21',
    symbol: 'NVDA',
    text: 'Block prints totaling $610M executed at ask-side VWAP in NVDA and AVGO during London–NY overlap.',
  },
  {
    id: 'ev-4',
    category: 'DERIVATIVES · CRYPTO',
    weight: '0.18',
    symbol: 'BTC/USD',
    text: 'Perpetual basis widened to 19.4% annualized while spot volume cooled 14%, favoring tactical mean reversion.',
  },
];

export const INITIAL_RISK_WARNINGS: RiskWarningItem[] = [
  {
    id: 'rw-1',
    severity: 'HIGH',
    title: 'HIGH · CRYPTO LEVERAGE CROWDING',
    detail: 'BTC perpetual funding at +0.042% (94th percentile). Downside liquidation cluster sits at $91,800.',
    relatedSymbol: 'BTC/USD',
  },
  {
    id: 'rw-2',
    severity: 'MODERATE',
    title: 'MODERATE · US CPI EVENT VOLATILITY',
    detail: 'Implied 1D straddle prices ±1.15% SPX move tomorrow at 08:30 EST. Tighten FX stops before release.',
    relatedSymbol: 'SPX500',
  },
  {
    id: 'rw-3',
    severity: 'WATCH',
    title: 'WATCH · CROSS-ASSET CORRELATION SPIKE',
    detail: 'NDX–Gold 10D correlation rose to +0.48; diversification benefit reduced if yields spike.',
    relatedSymbol: 'XAU/USD',
  },
];

export const INITIAL_ALERTS: AlertItem[] = [
  {
    id: 'al-1',
    time: '2m ago',
    title: 'NVDA broke above 1H VWAP',
    detail: 'Volume surge 1.8x 20-period average · AI Bullish bias 81%',
    severity: 'bullish',
    read: false,
  },
  {
    id: 'al-2',
    time: '14m ago',
    title: 'BTC/USD funding threshold alert',
    detail: 'Perpetual funding crossed +0.040% across aggregated venues.',
    severity: 'warning',
    read: false,
  },
  {
    id: 'al-3',
    time: '41m ago',
    title: 'EUR/USD order ORD-9038 filled',
    detail: 'TWAP execution completed at avg price 1.0835 (0.2 bps slip).',
    severity: 'info',
    read: true,
  },
];

// Deterministic seeded pseudo-random helper
function seeded(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function generateCandles(
  instrument: MarketInstrument,
  timeframe: Timeframe,
  count = 18
): CandlePoint[] {
  const tfSeedMap: Record<Timeframe, number> = {
    '5m': 11,
    '15m': 23,
    '1H': 37,
    '4H': 53,
    '1D': 71,
  };
  const tfVolScale: Record<Timeframe, number> = {
    '5m': 0.25,
    '15m': 0.42,
    '1H': 0.75,
    '4H': 1.25,
    '1D': 2.0,
  };

  const baseSeed =
    instrument.symbol.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 13, 0) +
    tfSeedMap[timeframe];
  const rand = seeded(baseSeed);
  const direction = instrument.aiBias === 'BULLISH' ? 1 : -1;
  const stepVol = instrument.atr14 * 0.22 * tfVolScale[timeframe];

  // Build backwards from current price so the last candle closes at exact live price
  const closes: number[] = new Array(count);
  closes[count - 1] = instrument.price;

  for (let i = count - 2; i >= 0; i--) {
    const pull = (rand() - 0.36) * stepVol * direction;
    const prev = closes[i + 1] - pull;
    closes[i] = Number(Math.max(prev, instrument.price * 0.5).toFixed(instrument.decimals));
  }

  const tfLabels: Record<Timeframe, string[]> = {
    '5m': Array.from({ length: count }, (_, i) => {
      const m = 13 * 60 + 5 + i * 5;
      return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    }),
    '15m': Array.from({ length: count }, (_, i) => {
      const m = 10 * 60 + i * 15;
      return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    }),
    '1H': Array.from({ length: count }, (_, i) => `${String((24 + i - 3) % 24).padStart(2, '0')}:00`),
    '4H': Array.from({ length: count }, (_, i) => `D-${Math.floor((count - 1 - i) / 6)} ${String((i * 4) % 24).padStart(2, '0')}h`),
    '1D': Array.from({ length: count }, (_, i) => `Dec ${Math.max(1, 31 - (count - 1 - i))}`),
  };

  let ema20 = closes[0];
  let ema50 = closes[0] - direction * stepVol * 0.8;
  let cumPV = 0;
  let cumV = 0;

  return closes.map((close, idx) => {
    const prevClose = idx === 0 ? close - direction * stepVol * 0.35 : closes[idx - 1];
    const open = Number(prevClose.toFixed(instrument.decimals));
    const bodyMax = Math.max(open, close);
    const bodyMin = Math.min(open, close);
    const wickUp = (0.2 + rand() * 0.6) * stepVol * 0.65;
    const wickDown = (0.2 + rand() * 0.6) * stepVol * 0.65;
    const high = Number((bodyMax + wickUp).toFixed(instrument.decimals));
    const low = Number((bodyMin - wickDown).toFixed(instrument.decimals));
    const volume = Math.round(18 + rand() * 44 + (Math.abs(close - open) / (stepVol || 1)) * 18);

    ema20 = ema20 * 0.72 + close * 0.28;
    ema50 = ema50 * 0.84 + close * 0.16;

    const typical = (high + low + close) / 3;
    cumPV += typical * volume;
    cumV += volume;
    const vwap = cumPV / cumV;

    const momentum = (close - open) / (stepVol || 1);
    const rsiBase = instrument.aiBias === 'BULLISH' ? 48 + idx * 0.95 : 58 - idx * 0.85;
    const rsi = Math.min(82, Math.max(22, Number((rsiBase + momentum * 5.2 + (rand() - 0.5) * 4).toFixed(2))));

    return {
      time: tfLabels[timeframe][idx],
      open,
      high,
      low,
      close,
      volume,
      ema20: Number(ema20.toFixed(instrument.decimals)),
      ema50: Number(ema50.toFixed(instrument.decimals)),
      vwap: Number(vwap.toFixed(instrument.decimals)),
      rsi: idx === count - 1 ? instrument.rsi14 : rsi,
    };
  });
}

export function buildOrderBook(instrument: MarketInstrument): {
  asks: OrderBookRow[];
  bids: OrderBookRow[];
} {
  const step = instrument.spread > 0 ? instrument.spread * 0.67 : Math.pow(10, -instrument.decimals);
  const roundedStep = Math.max(step, Math.pow(10, -instrument.decimals));
  const askSizes = [850, 1600, 920, 1450];
  const bidSizes = [1120, 1980, 2400, 3150];

  const asksRaw: OrderBookRow[] = [];
  let askTotal = 0;
  for (let i = 0; i < 4; i++) {
    const price = Number((instrument.ask + i * roundedStep).toFixed(instrument.decimals));
    const size = Math.round(askSizes[i] * (instrument.symbol === 'BTC/USD' ? 0.002 : 1));
    const displaySize = instrument.symbol === 'BTC/USD' ? Number((askSizes[i] / 520).toFixed(2)) : size;
    askTotal += displaySize;
    asksRaw.push({
      price,
      size: displaySize,
      total: Number(askTotal.toFixed(instrument.symbol === 'BTC/USD' ? 2 : 0)),
    });
  }

  const bidsRaw: OrderBookRow[] = [];
  let bidTotal = 0;
  for (let i = 0; i < 4; i++) {
    const price = Number((instrument.bid - i * roundedStep).toFixed(instrument.decimals));
    const size = Math.round(bidSizes[i] * (instrument.symbol === 'BTC/USD' ? 0.002 : 1));
    const displaySize = instrument.symbol === 'BTC/USD' ? Number((bidSizes[i] / 520).toFixed(2)) : size;
    bidTotal += displaySize;
    bidsRaw.push({
      price,
      size: displaySize,
      total: Number(bidTotal.toFixed(instrument.symbol === 'BTC/USD' ? 2 : 0)),
    });
  }

  // Asks displayed high-to-low above mid spread
  return { asks: asksRaw.reverse(), bids: bidsRaw };
}

export function buildInitialTape(instrument: MarketInstrument): TradeTapeRow[] {
  const step = Math.max(instrument.spread * 0.5, Math.pow(10, -instrument.decimals));
  return [
    {
      id: `${instrument.symbol}-1`,
      time: '14:32:08',
      price: instrument.price,
      size: instrument.symbol === 'BTC/USD' ? 0.42 : 400,
      side: 'BUY',
    },
    {
      id: `${instrument.symbol}-2`,
      time: '14:32:06',
      price: Number((instrument.price - step).toFixed(instrument.decimals)),
      size: instrument.symbol === 'BTC/USD' ? 0.18 : 250,
      side: 'BUY',
    },
    {
      id: `${instrument.symbol}-3`,
      time: '14:32:04',
      price: Number((instrument.price - step * 2).toFixed(instrument.decimals)),
      size: instrument.symbol === 'BTC/USD' ? 0.65 : 180,
      side: 'SELL',
    },
    {
      id: `${instrument.symbol}-4`,
      time: '14:32:01',
      price: Number((instrument.price - step).toFixed(instrument.decimals)),
      size: instrument.symbol === 'BTC/USD' ? 0.31 : 520,
      side: 'BUY',
    },
  ];
}

export function formatPrice(value: number, decimals: number): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatCurrency(value: number, showSign = false): string {
  const abs = Math.abs(value);
  const formatted = abs.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (showSign) {
    return `${value >= 0 ? '+' : '-'}$${formatted}`;
  }
  return `${value < 0 ? '-' : ''}$${formatted}`;
}
