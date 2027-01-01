import { useState } from 'react';
import { AlertCircle, AlertTriangle, Info, RefreshCw } from 'lucide-react';
import type { FeatureAttribution, MarketInstrument, RiskWarningItem } from '../types/trading';
import { INITIAL_SUPPORTING_EVIDENCE } from '../data/marketData';

interface AIIntelligenceDashboardProps {
  instruments: MarketInstrument[];
  features: FeatureAttribution[];
  warnings: RiskWarningItem[];
  onRecalibrate: () => void;
  onOpenInTerminal: (symbol: string) => void;
}

export function AIIntelligenceDashboard({
  instruments,
  features,
  warnings,
  onRecalibrate,
  onOpenInTerminal,
}: AIIntelligenceDashboardProps) {
  const [recalibrating, setRecalibrating] = useState(false);
  const [lastUpdated, setLastUpdated] = useState('14:30:12 EST');
  const [selectedSymbol, setSelectedSymbol] = useState<string | null>(null);

  const matrixItems = instruments.slice(0, 5);
  const avgBull = Math.round(matrixItems.reduce((sum, i) => sum + i.bullProb, 0) / matrixItems.length);
  const avgBear = 100 - avgBull;
  const avgConf = (matrixItems.reduce((sum, i) => sum + i.confidence, 0) / matrixItems.length).toFixed(1);

  const displayedEvidence = selectedSymbol
    ? INITIAL_SUPPORTING_EVIDENCE.filter((e) => e.symbol === selectedSymbol)
    : INITIAL_SUPPORTING_EVIDENCE.slice(0, 3);

  const handleRecalibrate = () => {
    setRecalibrating(true);
    window.setTimeout(() => {
      onRecalibrate();
      const now = new Date();
      setLastUpdated(
        `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(
          now.getSeconds()
        ).padStart(2, '0')} EST`
      );
      setRecalibrating(false);
    }, 550);
  };

  return (
    <div className="flex flex-col gap-section">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg font-semibold text-dark-on-surface">
            AI Intelligence Dashboard
          </h1>
          <p className="font-body text-body-sm text-dark-on-surface-variant">
            Ensemble directional probabilities, market regime classification, supporting factor evidence &amp; tail-risk warnings
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="px-gutter-sm py-1.5 rounded-sm bg-dark-surface-container border border-dark-outline-variant font-mono text-mono-sm text-dark-on-surface-variant">
            MODEL: TRADEIQ-V4.2 ENSEMBLE · {lastUpdated}
          </span>
          <button
            type="button"
            disabled={recalibrating}
            onClick={handleRecalibrate}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-2 rounded bg-electric-blue text-on-electric-blue hover:bg-electric-blue/90 disabled:opacity-70 transition-colors duration-100 whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${recalibrating ? 'animate-spin' : ''}`} />
            <span className="font-label text-label-lg font-semibold">
              {recalibrating ? 'Recalibrating...' : 'Recalibrate Models'}
            </span>
          </button>
        </div>
      </div>

      {/* Top 4 AI Intelligence KPI Cards */}
      <section
        aria-label="AI model overview metrics"
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch"
      >
        <article className="h-full flex flex-col justify-between gap-gutter-sm p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-lg font-semibold text-dark-on-surface-variant">
              Directional Skew
            </h2>
            <span
              className={`font-label text-label-sm font-semibold tabular-nums ${
                avgBull >= 50 ? 'text-bullish' : 'text-bearish'
              }`}
            >
              {avgBull >= 50 ? 'NET LONG' : 'NET SHORT'}
            </span>
          </header>
          <div className="flex flex-col gap-gutter-xs">
            <p className="font-mono text-mono-lg font-semibold text-dark-on-surface tabular-nums">
              {avgBull}% Bull / {avgBear}% Bear
            </p>
            <div className="w-full h-2 rounded-full bg-bearish-container overflow-hidden flex">
              <div
                className="h-full bg-bullish transition-all duration-300"
                style={{ width: `${avgBull}%` }}
              />
            </div>
          </div>
        </article>

        <article className="h-full flex flex-col justify-between gap-gutter-sm p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-lg font-semibold text-dark-on-surface-variant">
              Prediction Confidence
            </h2>
            <span className="font-label text-label-sm font-semibold text-dark-secondary tabular-nums">
              +3.2% 7D
            </span>
          </header>
          <div className="flex flex-col gap-gutter-xs">
            <p className="font-mono text-mono-lg font-semibold text-dark-on-surface tabular-nums">
              {avgConf}%
            </p>
            <p className="font-body text-body-sm text-dark-on-surface-variant">
              High agreement across 6 sub-models
            </p>
          </div>
        </article>

        <article className="h-full flex flex-col justify-between gap-gutter-sm p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-lg font-semibold text-dark-on-surface-variant">
              Market Regime
            </h2>
            <span className="font-label text-label-sm font-semibold text-bullish tabular-nums">
              STABLE
            </span>
          </header>
          <div className="flex flex-col gap-gutter-xs">
            <p className="font-title text-title-md font-semibold text-dark-on-surface">
              Risk-On Trending
            </p>
            <p className="font-body text-body-sm text-dark-on-surface-variant tabular-nums">
              14.2% shift probability (5D)
            </p>
          </div>
        </article>

        <article className="h-full flex flex-col justify-between gap-gutter-sm p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant">
          <header className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-label text-label-lg font-semibold text-dark-on-surface-variant">
              Active Risk Warnings
            </h2>
            <span className="font-label text-label-sm font-semibold text-warning tabular-nums">
              {warnings.length} ELEVATED
            </span>
          </header>
          <div className="flex flex-col gap-gutter-xs">
            <p className="font-mono text-mono-lg font-semibold text-warning tabular-nums">
              2 High · 1 Mod
            </p>
            <p className="font-body text-body-sm text-dark-on-surface-variant">
              Crypto funding &amp; US CPI event risk
            </p>
          </div>
        </article>
      </section>

      {/* Main Grid: Left 7 cols (Probabilities + Factor Attribution), Right 5 cols (Evidence + Risk Warnings) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-md items-stretch">
        {/* Left 7 Cols */}
        <div className="xl:col-span-7 flex flex-col gap-gutter-md min-w-0">
          {/* Multi-Asset Bullish / Bearish Probability Matrix */}
          <div className="p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <h2 className="font-headline text-headline-md font-semibold text-dark-on-surface">
                  Multi-Asset Probability &amp; Regime Matrix
                </h2>
                {selectedSymbol && (
                  <button
                    type="button"
                    onClick={() => setSelectedSymbol(null)}
                    className="text-label-sm font-label font-semibold text-dark-secondary hover:underline"
                  >
                    Clear filter
                  </button>
                )}
              </div>
              <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                HORIZON: 24H – 5D
              </span>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {matrixItems.map((item) => {
                const isSelected = selectedSymbol === item.symbol;
                return (
                  <div
                    key={item.symbol}
                    onClick={() => setSelectedSymbol(isSelected ? null : item.symbol)}
                    onDoubleClick={() => onOpenInTerminal(item.symbol)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedSymbol(isSelected ? null : item.symbol);
                      }
                    }}
                    className={`p-gutter-sm rounded border transition-colors flex flex-col gap-gutter-xs ${
                      isSelected
                        ? 'bg-dark-surface-container-high border-dark-secondary'
                        : 'bg-dark-surface-container-low border-dark-outline-variant hover:bg-dark-surface-container-high'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                      <div className="flex items-center gap-gutter-sm">
                        <span className="font-label text-label-lg font-semibold text-dark-on-surface">
                          {item.symbol}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded-sm font-label text-label-sm font-semibold ${
                            item.regimeTone === 'warning'
                              ? 'bg-warning-container text-on-warning-container'
                              : 'bg-dark-surface-container-high text-dark-secondary'
                          }`}
                        >
                          {item.regime}
                        </span>
                      </div>
                      <div className="flex items-center gap-gutter-md font-mono text-mono-sm tabular-nums">
                        <span className="text-bullish">{item.bullProb}% Bullish</span>
                        <span className="text-bearish">{item.bearProb}% Bearish</span>
                        <span className="text-dark-on-surface">Conf {item.confidence}%</span>
                      </div>
                    </div>
                    <div className="w-full h-2 rounded-full bg-bearish-container overflow-hidden flex">
                      <div
                        className="h-full bg-bullish transition-all duration-300"
                        style={{ width: `${item.bullProb}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Feature Attribution */}
          <div className="p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md font-semibold text-dark-on-surface">
                Model Feature Attribution
              </h2>
              <span className="font-mono text-mono-sm text-dark-on-surface-variant">
                SHAP CONTRIBUTION
              </span>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              {features.map((feat) => (
                <div key={feat.label} className="flex items-center gap-gutter-md">
                  <span className="w-40 sm:w-44 font-body text-body-sm text-dark-on-surface-variant shrink-0">
                    {feat.label}
                  </span>
                  <div className="flex-1 h-2.5 rounded-full bg-dark-surface-container-lowest overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        feat.color === 'blue' ? 'bg-electric-blue' : 'bg-cyan-accent'
                      }`}
                      style={{ width: `${feat.barWidth}%` }}
                    />
                  </div>
                  <span className="w-14 text-right font-mono text-mono-sm text-dark-secondary tabular-nums shrink-0">
                    +{feat.pct.toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Supporting Evidence & Risk Warnings */}
        <div className="xl:col-span-5 flex flex-col gap-gutter-md min-w-0">
          {/* Supporting Evidence */}
          <div className="p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-headline-md font-semibold text-dark-on-surface">
                Supporting Evidence
              </h2>
              <span className="font-mono text-mono-sm text-dark-secondary shrink-0">
                {displayedEvidence.length} VERIFIED SIGNALS
              </span>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              {displayedEvidence.length === 0 ? (
                <p className="p-gutter-sm rounded bg-dark-surface-container-low border border-dark-outline-variant font-body text-body-sm text-dark-on-surface-variant">
                  No isolated macro signal card for {selectedSymbol}. Click &quot;Clear filter&quot; to inspect cross-asset evidence.
                </p>
              ) : (
                displayedEvidence.map((ev) => (
                  <article
                    key={ev.id}
                    className="p-gutter-sm rounded bg-dark-surface-container-low border border-dark-outline-variant flex flex-col gap-gutter-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-sm font-semibold text-dark-secondary">
                        {ev.category}
                      </span>
                      <span className="font-mono text-mono-sm text-bullish tabular-nums shrink-0">
                        WEIGHT {ev.weight}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-dark-on-surface">{ev.text}</p>
                  </article>
                ))
              )}
            </div>
          </div>

          {/* Risk Warnings */}
          <div className="p-gutter-md rounded-md bg-dark-surface-container border border-dark-outline-variant flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-md font-semibold text-dark-on-surface">
                Risk Warnings
              </h2>
              <span
                role="status"
                className="px-gutter-sm py-1 rounded-sm bg-warning-container text-on-warning-container font-label text-label-sm font-semibold"
              >
                {warnings.length} ACTIVE
              </span>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {warnings.map((w) => {
                if (w.severity === 'HIGH') {
                  return (
                    <div
                      key={w.id}
                      className="p-gutter-sm rounded bg-bearish-container text-on-bearish-container flex items-start gap-gutter-sm"
                    >
                      <AlertCircle className="w-[18px] h-[18px] shrink-0 mt-0.5" />
                      <div className="flex flex-col gap-gutter-xs">
                        <span className="font-label text-label-sm font-semibold">{w.title}</span>
                        <span className="font-body text-body-sm">{w.detail}</span>
                      </div>
                    </div>
                  );
                }
                if (w.severity === 'MODERATE') {
                  return (
                    <div
                      key={w.id}
                      className="p-gutter-sm rounded bg-warning-container text-on-warning-container flex items-start gap-gutter-sm"
                    >
                      <AlertTriangle className="w-[18px] h-[18px] shrink-0 mt-0.5" />
                      <div className="flex flex-col gap-gutter-xs">
                        <span className="font-label text-label-sm font-semibold">{w.title}</span>
                        <span className="font-body text-body-sm">{w.detail}</span>
                      </div>
                    </div>
                  );
                }
                return (
                  <div
                    key={w.id}
                    className="p-gutter-sm rounded bg-dark-surface-container-low border border-dark-outline-variant flex items-start gap-gutter-sm"
                  >
                    <Info className="w-[18px] h-[18px] text-warning shrink-0 mt-0.5" />
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-sm font-semibold text-dark-on-surface">
                        {w.title}
                      </span>
                      <span className="font-body text-body-sm text-dark-on-surface-variant">
                        {w.detail}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
