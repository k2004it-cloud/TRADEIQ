import { useState } from 'react';
import { Send, Sparkles, AlertCircle, RotateCcw } from 'lucide-react';
import type { MarketInstrument } from '../types/trading';
import { formatPrice } from '../data/marketData';

interface AIMarketAnalystProps {
  instruments: MarketInstrument[];
  selectedSymbol: string;
  onSelectSymbol: (symbol: string) => void;
}

interface AnalystMessage {
  id: string;
  role: 'user' | 'assistant' | 'error';
  text: string;
  symbol?: string;
  timestamp: string;
}

const SUGGESTED_PROMPTS = [
  'Summarize the current momentum regime and key invalidation levels.',
  'Compare bullish conviction in NVDA vs. mean-reversion risk in BTC/USD.',
  'Outline event-risk hedging considerations ahead of US CPI.',
  'What does dealer gamma positioning imply for intraday volatility?',
];

export function AIMarketAnalyst({
  instruments,
  selectedSymbol,
  onSelectSymbol,
}: AIMarketAnalystProps) {
  const [messages, setMessages] = useState<AnalystMessage[]>([]);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  const instrument = instruments.find((i) => i.symbol === selectedSymbol) ?? instruments[0];

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    const now = new Date();
    const ts = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const userMsg: AnalystMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      symbol: instrument.symbol,
      timestamp: ts,
    };
    setMessages((prev) => [...prev, userMsg]);
    setPrompt('');
    setLoading(true);

    try {
      const response = await fetch('/api/analyst', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          symbol: instrument.symbol,
          marketSnapshot: instruments.map((i) => ({
            symbol: i.symbol,
            price: i.price,
            changePct: i.changePct,
            aiBias: i.aiBias,
            bullProb: i.bullProb,
            confidence: i.confidence,
            regime: i.regime,
            rsi14: i.rsi14,
          })),
        }),
      });
      const data = (await response.json()) as { answer?: string; error?: string };
      if (!response.ok || !data.answer) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'error',
            text: data.error || `Request failed with status ${response.status}.`,
            timestamp: ts,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: data.answer!,
            symbol: instrument.symbol,
            timestamp: ts,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'error',
          text: 'Network error while reaching the AI Market Analyst server endpoint.',
          timestamp: ts,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-section">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg font-semibold text-dark-on-surface">
            AI Market Analyst
          </h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            On-demand macro, regime, and cross-asset synthesis grounded in the current desk snapshot
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <select
            aria-label="Focus instrument"
            value={instrument.symbol}
            onChange={(e) => onSelectSymbol(e.target.value)}
            className="px-gutter-sm py-2 rounded bg-dark-surface-container border border-dark-outline-variant font-mono text-mono-sm text-dark-on-surface focus:outline-none focus-visible:ring-2 focus-visible:ring-dark-secondary"
          >
            {instruments.map((inst) => (
              <option key={inst.symbol} value={inst.symbol}>
                Focus: {inst.symbol} ({formatPrice(inst.price, inst.decimals)})
              </option>
            ))}
          </select>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => setMessages([])}
              className="inline-flex items-center gap-1.5 px-gutter-sm py-2 rounded bg-dark-surface-container border border-dark-outline-variant text-dark-on-surface-variant hover:text-dark-on-surface font-label text-label-sm font-semibold"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-md items-stretch">
        {/* Conversation Panel */}
        <section className="xl:col-span-8 p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant flex flex-col justify-between gap-gutter-md min-h-[480px]">
          <div className="flex flex-col gap-gutter-md overflow-y-auto max-h-[520px] pr-1">
            {messages.length === 0 ? (
              <div className="flex flex-col gap-gutter-md py-6">
                <div className="flex items-center gap-gutter-sm text-dark-secondary">
                  <Sparkles className="w-5 h-5" />
                  <h2 className="font-headline text-headline-md font-semibold text-dark-on-surface">
                    Ask TradeIQ about {instrument.symbol} or cross-asset risk
                  </h2>
                </div>
                <p className="font-body text-body-md text-dark-on-surface-variant max-w-2xl">
                  Submit a question below to generate structured regime commentary, key risk drivers, and invalidation levels using the live desk snapshot.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-sm">
                  {SUGGESTED_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => void sendQuestion(q)}
                      className="p-gutter-sm rounded bg-dark-surface-container-low border border-dark-outline-variant hover:bg-dark-surface-container-high hover:border-dark-secondary/60 text-left font-body text-body-sm text-dark-on-surface transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`p-gutter-md rounded-md border ${
                    msg.role === 'user'
                      ? 'bg-dark-surface-container-high border-dark-outline-variant ml-auto max-w-[85%]'
                      : msg.role === 'error'
                      ? 'bg-bearish-container/70 border-bearish/40 text-on-bearish-container'
                      : 'bg-dark-surface-container-low border-dark-outline-variant'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 mb-1.5">
                    <span
                      className={`font-label text-label-sm font-semibold flex items-center gap-1.5 ${
                        msg.role === 'error'
                          ? 'text-on-bearish-container'
                          : msg.role === 'assistant'
                          ? 'text-dark-secondary'
                          : 'text-dark-on-surface-variant'
                      }`}
                    >
                      {msg.role === 'error' && <AlertCircle className="w-3.5 h-3.5" />}
                      {msg.role === 'assistant'
                        ? `TradeIQ Analyst · ${msg.symbol ?? 'Desk'}`
                        : msg.role === 'error'
                        ? 'Analyst Unavailable'
                        : 'A. Vance · Quant PM'}
                    </span>
                    <span className="font-mono text-[11px] text-dark-outline">{msg.timestamp}</span>
                  </div>
                  <p className="font-body text-body-md whitespace-pre-wrap leading-relaxed">
                    {msg.text}
                  </p>
                </div>
              ))
            )}
            {loading && (
              <div className="p-gutter-md rounded-md bg-dark-surface-container-low border border-dark-outline-variant text-body-sm text-dark-secondary font-mono">
                Analyzing desk snapshot for {instrument.symbol}...
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendQuestion(prompt);
            }}
            className="flex items-center gap-gutter-sm pt-gutter-sm border-t border-dark-outline-variant"
          >
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={`Ask about ${instrument.symbol}, correlations, or event hedges...`}
              className="flex-1 h-10 px-3 rounded bg-dark-surface-container-lowest border border-dark-outline-variant text-body-sm text-dark-on-surface placeholder:text-dark-outline focus:outline-none focus-visible:ring-2 focus-visible:ring-dark-secondary"
            />
            <button
              type="submit"
              disabled={loading || !prompt.trim()}
              className="inline-flex items-center gap-2 h-10 px-gutter-md rounded bg-electric-blue text-on-electric-blue hover:bg-electric-blue/90 disabled:opacity-50 font-label text-label-lg font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4" />
              Analyze
            </button>
          </form>
        </section>

        {/* Right Desk Context */}
        <aside className="xl:col-span-4 p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-headline-md font-semibold text-dark-on-surface">
              Attached Context
            </h2>
            <span className="font-mono text-mono-sm text-dark-secondary">{instrument.symbol}</span>
          </div>

          <div className="p-gutter-sm rounded bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-2 font-mono text-mono-sm tabular-nums">
            <div className="flex justify-between">
              <span className="text-dark-on-surface-variant">Last Price</span>
              <span className="text-dark-on-surface">{formatPrice(instrument.price, instrument.decimals)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-on-surface-variant">24h Change</span>
              <span className={instrument.changePct >= 0 ? 'text-bullish' : 'text-bearish'}>
                {instrument.changePct >= 0 ? '+' : ''}
                {instrument.changePct.toFixed(2)}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-on-surface-variant">AI Bias</span>
              <span className={instrument.aiBias === 'BULLISH' ? 'text-bullish' : 'text-bearish'}>
                {instrument.aiBias} ({instrument.aiBias === 'BULLISH' ? instrument.bullProb : instrument.bearProb}%)
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-on-surface-variant">RSI (14)</span>
              <span className="text-dark-on-surface">{instrument.rsi14.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-dark-on-surface-variant">Regime</span>
              <span className="text-dark-secondary font-label">{instrument.regime}</span>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <h3 className="font-label text-[11px] font-semibold text-dark-outline uppercase tracking-wider">
              Quick Switch
            </h3>
            <div className="grid grid-cols-2 gap-gutter-xs">
              {instruments.map((inst) => (
                <button
                  key={inst.symbol}
                  type="button"
                  onClick={() => onSelectSymbol(inst.symbol)}
                  className={`px-gutter-sm py-2 rounded border text-left transition-colors ${
                    inst.symbol === instrument.symbol
                      ? 'bg-dark-surface-container-high border-dark-secondary text-dark-secondary'
                      : 'bg-dark-surface-container-low border-dark-outline-variant text-dark-on-surface hover:bg-dark-surface-container-high'
                  }`}
                >
                  <div className="font-label text-label-sm font-semibold">{inst.symbol}</div>
                  <div className="font-mono text-[11px] tabular-nums text-dark-on-surface-variant">
                    {formatPrice(inst.price, inst.decimals)}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <p className="mt-auto font-body text-[11px] text-dark-outline leading-relaxed">
            Responses are generated on the server for research simulation only and do not constitute investment advice.
          </p>
        </aside>
      </div>
    </div>
  );
}
