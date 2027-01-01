import { useState } from 'react';
import type { CandlePoint } from '../types/trading';
import { formatPrice } from '../data/marketData';

interface CandlestickChartProps {
  candles: CandlePoint[];
  decimals: number;
  heightClass?: string;
  showVolume?: boolean;
  showEma20?: boolean;
  showEma50?: boolean;
  showVwap?: boolean;
  onHoverCandle?: (candle: CandlePoint | null) => void;
  ariaLabel: string;
}

export function CandlestickChart({
  candles,
  decimals,
  heightClass = 'h-52',
  showVolume = false,
  showEma20 = true,
  showEma50 = true,
  showVwap = false,
  onHoverCandle,
  ariaLabel,
}: CandlestickChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (candles.length === 0) return null;

  const width = 760;
  const height = showVolume ? 280 : 220;
  const padLeft = 18;
  const padRight = 64;
  const padTop = 18;
  const priceHeight = showVolume ? 196 : 186;
  const volTop = 222;
  const volHeight = 48;

  const lows = candles.map((c) => Math.min(c.low, showEma50 ? c.ema50 : c.low, showVwap ? c.vwap : c.low));
  const highs = candles.map((c) => Math.max(c.high, showEma20 ? c.ema20 : c.high, showVwap ? c.vwap : c.high));
  const minP = Math.min(...lows);
  const maxP = Math.max(...highs);
  const rangeP = maxP - minP || 1;
  const padP = rangeP * 0.08;
  const lo = minP - padP;
  const hi = maxP + padP;

  const yOf = (price: number) => padTop + ((hi - price) / (hi - lo)) * priceHeight;
  const plotWidth = width - padLeft - padRight;
  const stepX = plotWidth / candles.length;
  const candleWidth = Math.max(6, Math.min(14, stepX * 0.48));
  const xCenter = (idx: number) => padLeft + stepX * idx + stepX / 2;

  const maxVol = Math.max(...candles.map((c) => c.volume), 1);
  const linePath = (getter: (c: CandlePoint) => number) =>
    candles.map((c, i) => `${i === 0 ? 'M' : 'L'}${xCenter(i).toFixed(1)} ${yOf(getter(c)).toFixed(1)}`).join(' ');

  const lastCandle = candles[candles.length - 1];
  const lastY = yOf(lastCandle.close);

  const activeHover = hoverIdx !== null ? candles[hoverIdx] : null;
  const gridLevels = [0.2, 0.5, 0.8];

  return (
    <div className="relative w-full">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className={`w-full ${heightClass} select-none`}
        role="img"
        aria-label={ariaLabel}
        onMouseLeave={() => {
          setHoverIdx(null);
          onHoverCandle?.(null);
        }}
      >
        {/* Horizontal Grid */}
        {gridLevels.map((frac) => {
          const y = padTop + priceHeight * frac;
          const levelPrice = hi - (hi - lo) * frac;
          return (
            <g key={frac}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#242A3A"
                strokeDasharray="3 3"
              />
              <text
                x={width - padRight + 6}
                y={y + 3.5}
                fill="#8D90A0"
                fontFamily="Fira Code, monospace"
                fontSize="10"
              >
                {formatPrice(levelPrice, decimals)}
              </text>
            </g>
          );
        })}

        {showVolume && (
          <line x1={padLeft} y1={volTop - 4} x2={width - padRight} y2={volTop - 4} stroke="#242A3A" />
        )}

        {/* VWAP Line */}
        {showVwap && (
          <path
            d={linePath((c) => c.vwap)}
            fill="none"
            stroke="#4CD7F6"
            strokeWidth="1.5"
            strokeDasharray="4 3"
            opacity="0.95"
          />
        )}

        {/* EMA 50 Line */}
        {showEma50 && (
          <path
            d={linePath((c) => c.ema50)}
            fill="none"
            stroke="#4CD7F6"
            strokeWidth="1.5"
            opacity="0.85"
          />
        )}

        {/* EMA 20 Line */}
        {showEma20 && (
          <path d={linePath((c) => c.ema20)} fill="none" stroke="#2563EB" strokeWidth="2" />
        )}

        {/* Candlesticks */}
        {candles.map((c, idx) => {
          const x = xCenter(idx);
          const isUp = c.close >= c.open;
          const color = isUp ? '#10B981' : '#F87171';
          const yTop = yOf(Math.max(c.open, c.close));
          const yBot = yOf(Math.min(c.open, c.close));
          const bodyH = Math.max(2, yBot - yTop);
          const isHovered = hoverIdx === idx;

          return (
            <g key={`${c.time}-${idx}`}>
              {isHovered && (
                <rect
                  x={x - stepX / 2}
                  y={padTop}
                  width={stepX}
                  height={showVolume ? volTop + volHeight - padTop : priceHeight}
                  fill="#242A3A"
                  opacity="0.45"
                />
              )}
              <line x1={x} y1={yOf(c.high)} x2={x} y2={yOf(c.low)} stroke={color} strokeWidth="1.5" />
              <rect
                x={x - candleWidth / 2}
                y={yTop}
                width={candleWidth}
                height={bodyH}
                fill={color}
                rx="0.5"
              />
              {showVolume && (
                <rect
                  x={x - candleWidth / 2}
                  y={volTop + volHeight - (c.volume / maxVol) * volHeight}
                  width={candleWidth}
                  height={(c.volume / maxVol) * volHeight}
                  fill={color}
                  opacity={isHovered ? 0.85 : 0.52}
                />
              )}
              {/* Hover capture zone */}
              <rect
                x={x - stepX / 2}
                y={0}
                width={stepX}
                height={height}
                fill="transparent"
                onMouseEnter={() => {
                  setHoverIdx(idx);
                  onHoverCandle?.(c);
                }}
              />
            </g>
          );
        })}

        {/* Active Hover Crosshair */}
        {activeHover && hoverIdx !== null && (
          <g pointerEvents="none">
            <line
              x1={padLeft}
              y1={yOf(activeHover.close)}
              x2={width - padRight}
              y2={yOf(activeHover.close)}
              stroke="#8D90A0"
              strokeWidth="1"
              strokeDasharray="2 3"
              opacity="0.7"
            />
            <line
              x1={xCenter(hoverIdx)}
              y1={padTop}
              x2={xCenter(hoverIdx)}
              y2={showVolume ? volTop + volHeight : padTop + priceHeight}
              stroke="#8D90A0"
              strokeWidth="1"
              strokeDasharray="2 3"
              opacity="0.7"
            />
          </g>
        )}

        {/* Last Price Pill on Right Axis */}
        <g pointerEvents="none">
          <line
            x1={xCenter(candles.length - 1) + candleWidth / 2}
            y1={lastY}
            x2={width - padRight}
            y2={lastY}
            stroke="#2563EB"
            strokeDasharray="2 2"
            opacity="0.7"
          />
          <rect
            x={width - padRight + 2}
            y={Math.min(Math.max(lastY - 9, 4), priceHeight + padTop - 18)}
            width={58}
            height={18}
            rx={3}
            fill="#2563EB"
          />
          <text
            x={width - padRight + 31}
            y={Math.min(Math.max(lastY + 3.5, 16.5), priceHeight + padTop - 5.5)}
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Fira Code, monospace"
            fontSize="9.5"
            fontWeight="600"
          >
            {formatPrice(lastCandle.close, decimals)}
          </text>
        </g>
      </svg>

      {activeHover && (
        <div className="absolute top-1 left-2 px-2 py-1 rounded bg-dark-surface-container-high/95 border border-dark-outline-variant font-mono text-[11px] text-dark-on-surface tabular-nums pointer-events-none">
          <span className="text-dark-outline mr-2">{activeHover.time}</span>
          <span>O {formatPrice(activeHover.open, decimals)}</span>
          <span className="mx-1.5 text-dark-outline">·</span>
          <span>H {formatPrice(activeHover.high, decimals)}</span>
          <span className="mx-1.5 text-dark-outline">·</span>
          <span>L {formatPrice(activeHover.low, decimals)}</span>
          <span className="mx-1.5 text-dark-outline">·</span>
          <span className={activeHover.close >= activeHover.open ? 'text-bullish' : 'text-bearish'}>
            C {formatPrice(activeHover.close, decimals)}
          </span>
        </div>
      )}
    </div>
  );
}

export function RsiChart({ candles }: { candles: CandlePoint[] }) {
  if (candles.length === 0) return null;
  const width = 760;
  const height = 56;
  const padLeft = 18;
  const padRight = 64;
  const stepX = (width - padLeft - padRight) / Math.max(candles.length - 1, 1);

  const yOf = (rsi: number) => 6 + ((100 - rsi) / 100) * 44;
  const path = candles
    .map((c, i) => `${i === 0 ? 'M' : 'L'}${(padLeft + i * stepX).toFixed(1)} ${yOf(c.rsi).toFixed(1)}`)
    .join(' ');

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-14" role="img" aria-label="RSI 14 oscillator chart">
      <line x1={padLeft} y1={yOf(70)} x2={width - padRight} y2={yOf(70)} stroke="#434655" strokeDasharray="2 2" />
      <text x={width - padRight + 6} y={yOf(70) + 3} fill="#8D90A0" fontFamily="Fira Code, monospace" fontSize="9">70</text>
      <line x1={padLeft} y1={yOf(30)} x2={width - padRight} y2={yOf(30)} stroke="#434655" strokeDasharray="2 2" />
      <text x={width - padRight + 6} y={yOf(30) + 3} fill="#8D90A0" fontFamily="Fira Code, monospace" fontSize="9">30</text>
      <path d={path} fill="none" stroke="#4CD7F6" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}
