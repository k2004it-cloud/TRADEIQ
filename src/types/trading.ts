export type RouteId =
  | 'main-dashboard'
  | 'market-overview'
  | 'advanced-trading-terminal'
  | 'ai-intelligence-dashboard'
  | 'ai-market-analyst'
  | 'predictions-market-behaviour'
  | 'strategy-builder'
  | 'paper-trading'
  | 'portfolio-management'
  | 'risk-management'
  | 'broker-connections'
  | 'admin-dashboard';

export type AssetClass = 'all' | 'fx' | 'stocks' | 'indices' | 'commodities' | 'crypto';

export type Timeframe = '5m' | '15m' | '1H' | '4H' | '1D';

export type OrderSide = 'BUY' | 'SELL';

export type OrderType = 'LIMIT' | 'MARKET' | 'TWAP';

export interface MarketInstrument {
  symbol: string;
  name: string;
  exchange: string;
  venue: string;
  assetClass: Exclude<AssetClass, 'all'>;
  categoryLabel: string;
  price: number;
  prevClose: number;
  change: number;
  changePct: number;
  bid: number;
  ask: number;
  spread: number;
  decimals: number;
  volumeLabel: string;
  atr14: number;
  rsi14: number;
  aiBias: 'BULLISH' | 'BEARISH';
  bullProb: number;
  bearProb: number;
  confidence: number;
  regime: string;
  regimeTone: 'secondary' | 'warning';
  defaultQty: number;
  qtyUnit: string;
  defaultStop: number;
  defaultTakeProfit: number;
  lotMultiplier: number;
  vwapOffset: number;
  evidence: {
    category: string;
    weight: string;
    summary: string;
    icon: 'trend' | 'analytics' | 'flow';
  }[];
  warning: {
    title: string;
    detail: string;
  };
}

export interface CandlePoint {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  ema20: number;
  ema50: number;
  vwap: number;
  rsi: number;
}

export interface OrderBookRow {
  price: number;
  size: number;
  total: number;
}

export interface TradeTapeRow {
  id: string;
  time: string;
  price: number;
  size: number;
  side: OrderSide;
}

export interface ActivePosition {
  id: string;
  symbol: string;
  side: 'LONG' | 'SHORT';
  qtyLabel: string;
  qtyNumeric: number;
  entry: number;
  multiplier: number;
  stopLoss?: number;
  takeProfit?: number;
}

export interface PlacedOrder {
  id: string;
  symbol: string;
  side: OrderSide;
  type: OrderType;
  qty: number;
  price: number;
  stopLoss: number;
  takeProfit: number;
  status: 'WORKING' | 'FILLED' | 'CANCELLED';
  timestamp: string;
  notional: number;
}

export interface FeatureAttribution {
  label: string;
  pct: number;
  barWidth: number;
  color: 'blue' | 'cyan';
}

export interface RiskWarningItem {
  id: string;
  severity: 'HIGH' | 'MODERATE' | 'WATCH';
  title: string;
  detail: string;
  relatedSymbol?: string;
}

export interface AlertItem {
  id: string;
  time: string;
  title: string;
  detail: string;
  severity: 'info' | 'warning' | 'bullish';
  read: boolean;
}
