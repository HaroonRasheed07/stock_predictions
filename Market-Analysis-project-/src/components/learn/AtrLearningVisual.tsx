type AtrLearningVisualProps = {
  kind: 'volatility' | 'stop-loss' | 'rvol';
};

const candles = [
  { open: 100, high: 102, low: 98, close: 101 },
  { open: 101, high: 103, low: 99, close: 102 },
  { open: 102, high: 103, low: 100, close: 101 },
  { open: 101, high: 104, low: 100, close: 103 },
  { open: 103, high: 107, low: 102, close: 106 },
  { open: 106, high: 109, low: 104, close: 105 },
  { open: 105, high: 108, low: 103, close: 107 },
  { open: 107, high: 109, low: 105, close: 106 },
  { open: 106, high: 108, low: 104, close: 105 },
  { open: 105, high: 107, low: 103, close: 104 },
  { open: 104, high: 106, low: 102, close: 105 },
  { open: 105, high: 107, low: 103, close: 106 },
];

const atrReadings = [1.3, 1.4, 1.35, 1.55, 2.3, 3.0, 2.7, 2.2, 1.9, 1.65, 1.5, 1.45];
const pricePoints = [100, 102, 101, 104, 106, 105, 109, 108, 111, 109];
const trailingStops = [96, 98, 98, 100, 102, 102, 105, 105, 107, 107];

function VolatilityFigure() {
  const x = (index: number) => 92 + index * 49;
  const priceY = (price: number) => 210 - ((price - 94) / 16) * 158;
  const atrY = (atr: number) => 334 - ((atr - 1) / 2.5) * 66;
  const atrPath = atrReadings.map((value, index) => `${index === 0 ? 'M' : 'L'} ${x(index)} ${atrY(value)}`).join(' ');

  return (
    <figure className="not-prose my-6 rounded-xl border border-border/60 bg-card p-3 sm:p-5">
      <svg
        viewBox="0 0 700 380"
        className="h-auto w-full"
        role="img"
        aria-labelledby="atr-volatility-title atr-volatility-description"
      >
        <title id="atr-volatility-title">Hypothetical candlestick prices and ATR readings</title>
        <desc id="atr-volatility-description">
          Twelve illustrative price candles appear above a separate ATR panel. Wider candles coincide with a
          temporary rise in ATR, which later declines. ATR shows volatility, not price direction.
        </desc>
        <text x="20" y="34" className="fill-foreground text-[13px] font-semibold">Price ($)</text>
        {[95, 100, 105, 110].map((value) => (
          <g key={value}>
            <line x1="70" x2="675" y1={priceY(value)} y2={priceY(value)} stroke="hsl(var(--border))" strokeDasharray="3 5" />
            <text x="62" y={priceY(value) + 4} textAnchor="end" className="fill-muted-foreground text-[11px]">{value}</text>
          </g>
        ))}
        <rect x={x(4) - 22} y="45" width={x(7) - x(4) + 44} height="166" fill="hsl(var(--warning) / 0.08)" />
        {candles.map((candle, index) => {
          const bodyTop = Math.min(priceY(candle.open), priceY(candle.close));
          const bodyHeight = Math.max(3, Math.abs(priceY(candle.open) - priceY(candle.close)));
          const color = candle.close >= candle.open ? '#16a34a' : '#dc2626';
          return (
            <g key={index} stroke={color} fill={color}>
              <line x1={x(index)} x2={x(index)} y1={priceY(candle.high)} y2={priceY(candle.low)} strokeWidth="2" />
              <rect x={x(index) - 7} y={bodyTop} width="14" height={bodyHeight} rx="1" />
            </g>
          );
        })}
        <text x="352" y="60" textAnchor="middle" className="fill-muted-foreground text-[11px]">Wider ranges</text>
        <line x1="70" x2="675" y1="236" y2="236" stroke="hsl(var(--border))" />
        <text x="20" y="267" className="fill-foreground text-[13px] font-semibold">ATR ($)</text>
        {[1, 2, 3].map((value) => (
          <g key={value}>
            <line x1="70" x2="675" y1={atrY(value)} y2={atrY(value)} stroke="hsl(var(--border))" strokeDasharray="3 5" />
            <text x="62" y={atrY(value) + 4} textAnchor="end" className="fill-muted-foreground text-[11px]">{value}</text>
          </g>
        ))}
        <path d={atrPath} fill="none" stroke="#2563eb" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        {atrReadings.map((value, index) => (
          <circle key={index} cx={x(index)} cy={atrY(value)} r="3.5" fill="#2563eb" />
        ))}
        <text x="370" y="370" textAnchor="middle" className="fill-muted-foreground text-[11px]">Trading sessions (hypothetical)</text>
      </svg>
      <figcaption className="mt-2 text-sm text-muted-foreground">
        Illustrative data only: as daily ranges widen, ATR rises; as ranges contract, ATR gradually falls. Neither
        movement indicates whether price will rise or fall.
      </figcaption>
    </figure>
  );
}

function StopLossFigure() {
  const x = (index: number) => 105 + index * 58;
  const y = (price: number) => 272 - ((price - 94) / 18) * 215;
  const pricePath = pricePoints.map((value, index) => `${index === 0 ? 'M' : 'L'} ${x(index)} ${y(value)}`).join(' ');
  const trailingPath = trailingStops
    .map((value, index) => `${index === 0 ? 'M' : 'L'} ${x(index)} ${y(value)}`)
    .join(' ');
  const entryY = y(100);
  const initialStopY = y(96.25);

  return (
    <figure className="not-prose my-6 rounded-xl border border-border/60 bg-card p-3 sm:p-5">
      <svg
        viewBox="0 0 700 365"
        className="h-auto w-full"
        role="img"
        aria-labelledby="atr-stop-title atr-stop-description"
      >
        <title id="atr-stop-title">Hypothetical entry, initial ATR stop, and trailing stop</title>
        <desc id="atr-stop-description">
          A hypothetical rising price path starts at an entry of one hundred dollars. A dashed line marks an
          initial stop at ninety-six dollars and twenty-five cents. A separate step line shows an illustrative
          trailing stop ratcheting upward as the price makes new highs.
        </desc>
        <text x="22" y="34" className="fill-foreground text-[13px] font-semibold">Price ($)</text>
        {[95, 100, 105, 110].map((value) => (
          <g key={value}>
            <line x1="80" x2="672" y1={y(value)} y2={y(value)} stroke="hsl(var(--border))" strokeDasharray="3 5" />
            <text x="70" y={y(value) + 4} textAnchor="end" className="fill-muted-foreground text-[11px]">{value}</text>
          </g>
        ))}
        <line x1="80" x2="672" y1={entryY} y2={entryY} stroke="#2563eb" strokeDasharray="6 5" strokeWidth="2" />
        <line x1="80" x2="672" y1={initialStopY} y2={initialStopY} stroke="#d97706" strokeDasharray="6 5" strokeWidth="2" />
        <path d={trailingPath} fill="none" stroke="#16a34a" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        <path d={pricePath} fill="none" stroke="#334155" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" className="dark:stroke-slate-200" />
        {pricePoints.map((value, index) => (
          <circle key={index} cx={x(index)} cy={y(value)} r="4" fill="#334155" className="dark:fill-slate-200" />
        ))}
        <line x1="100" x2="100" y1={entryY + 3} y2={initialStopY - 3} stroke="#d97706" strokeWidth="2" />
        <line x1="95" x2="105" y1={entryY + 3} y2={entryY + 3} stroke="#d97706" strokeWidth="2" />
        <line x1="95" x2="105" y1={initialStopY - 3} y2={initialStopY - 3} stroke="#d97706" strokeWidth="2" />
        <text x="114" y={entryY + 5} className="fill-foreground text-[11px]">Entry $100</text>
        <text x="114" y={initialStopY + 15} className="fill-foreground text-[11px]">Initial stop $96.25</text>
        <text x="114" y={(entryY + initialStopY) / 2} className="fill-muted-foreground text-[11px]">ATR distance</text>
        <text x="380" y="350" textAnchor="middle" className="fill-muted-foreground text-[11px]">Trading sessions (hypothetical)</text>
      </svg>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground" aria-hidden="true">
        <span className="inline-flex items-center gap-2"><span className="h-0.5 w-5 bg-blue-600" />Entry</span>
        <span className="inline-flex items-center gap-2"><span className="h-0.5 w-5 border-t-2 border-dashed border-amber-600" />Initial stop</span>
        <span className="inline-flex items-center gap-2"><span className="h-0.5 w-5 bg-green-600" />Illustrative trailing stop</span>
        <span className="inline-flex items-center gap-2"><span className="h-0.5 w-5 bg-slate-700 dark:bg-slate-200" />Price</span>
      </div>
      <figcaption className="mt-2 text-sm text-muted-foreground">
        Hypothetical illustration, not a trading signal. A trailing stop can ratchet upward for a long position;
        the example uses an ATR-based distance and does not guarantee an execution price.
      </figcaption>
    </figure>
  );
}

function RvolFigure() {
  const bars = [
    { x: 82, height: 82, label: 'Normal' },
    { x: 190, height: 74, label: 'Normal' },
    { x: 298, height: 88, label: 'Normal' },
    { x: 406, height: 164, label: 'High RVOL' },
    { x: 514, height: 116, label: 'Above avg.' },
  ];

  return (
    <figure className="not-prose my-6 rounded-xl border border-border/60 bg-card p-3 sm:p-5">
      <svg
        viewBox="0 0 620 330"
        className="h-auto w-full"
        role="img"
        aria-labelledby="rvol-title rvol-description"
      >
        <title id="rvol-title">Relative volume and price direction are separate</title>
        <desc id="rvol-description">
          Five illustrative trading-volume bars compare normal and unusually high activity. A separate
          upward price line and downward price line show that high volume can accompany either direction.
        </desc>
        <text x="24" y="30" className="fill-foreground text-[13px] font-semibold">Trading volume</text>
        <line x1="62" x2="582" y1="238" y2="238" stroke="hsl(var(--border))" />
        {[1, 2, 3].map((value) => (
          <g key={value}>
            <line x1="62" x2="582" y1={238 - value * 62} y2={238 - value * 62} stroke="hsl(var(--border))" strokeDasharray="3 5" />
            <text x="54" y={242 - value * 62} textAnchor="end" className="fill-muted-foreground text-[11px]">{value}x</text>
          </g>
        ))}
        {bars.map((bar) => {
          const high = bar.label === 'High RVOL';
          return (
            <g key={bar.x}>
              <rect x={bar.x} y={238 - bar.height} width="62" height={bar.height} rx="5" fill={high ? '#2563eb' : 'hsl(var(--muted-foreground) / 0.55)' } />
              <text x={bar.x + 31} y="258" textAnchor="middle" className="fill-muted-foreground text-[10px]">{bar.label}</text>
            </g>
          );
        })}
        <line x1="62" x2="582" y1="285" y2="285" stroke="hsl(var(--border))" />
        <text x="24" y="310" className="fill-foreground text-[13px] font-semibold">Price direction</text>
        <path d="M 88 310 L 120 303 L 152 306 L 184 294 L 216 298 L 248 286 L 280 289 L 312 278 L 344 281 L 376 267 L 408 271 L 440 254 L 472 258 L 504 246 L 536 250" fill="none" stroke="#16a34a" strokeWidth="3" transform="translate(0 -8)" />
        <path d="M 88 310 L 120 316 L 152 309 L 184 322 L 216 318 L 248 330 L 280 326 L 312 338 L 344 334 L 376 348 L 408 344 L 440 356 L 472 352 L 504 364 L 536 360" fill="none" stroke="#dc2626" strokeWidth="3" transform="translate(0 -8)" />
        <g transform="translate(330 312)">
          <text x="0" y="0" className="fill-muted-foreground text-[11px]">High RVOL: up or down</text>
        </g>
      </svg>
      <figcaption className="mt-2 text-sm text-muted-foreground">
        Illustrative only: the volume bars show unusually active trading, while two different price paths
        demonstrate that high RVOL measures participation, not direction.
      </figcaption>
    </figure>
  );
}

export function AtrLearningVisual({ kind }: AtrLearningVisualProps) {
  if (kind === 'rvol') return <RvolFigure />;
  return kind === 'volatility' ? <VolatilityFigure /> : <StopLossFigure />;
}
