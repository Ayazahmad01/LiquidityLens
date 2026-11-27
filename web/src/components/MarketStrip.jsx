import { money, pct, price } from '../lib/format.js';

function Sparkline({ points, up }) {
  if (!points || points.length < 2) return null;
  const W = 120; const H = 34;
  const lo = Math.min(...points); const hi = Math.max(...points); const span = hi - lo || 1;
  const pts = points.map((p, i) => `${((i / (points.length - 1)) * W).toFixed(1)},${(H - 3 - ((p - lo) / span) * (H - 6)).toFixed(1)}`).join(' ');
  return (
    <svg className={`spark ${up ? 'up' : 'down'}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
      <polygon points={`0,${H} ${pts} ${W},${H}`} className="spark-area" />
      <polyline points={pts} className="spark-line" />
    </svg>
  );
}

export default function MarketStrip({ report }) {
  const { market: m, asset } = report;
  const q = asset.quote;
  const isStock = asset.assetClass === 'stock' || asset.assetClass === 'commodity';
  const unitLabel = asset.assetClass === 'stock' ? 'shares' : asset.assetClass === 'commodity' ? asset.unit : asset.base;
  const dm = asset.depthModel || {};
  const items = [
    ['Last price', price(m.lastPrice, q), `${m.priceChangePct24h >= 0 ? '+' : ''}${pct(m.priceChangePct24h)} ${isStock ? 'vs previous close' : 'in 24h'}`],
    [isStock ? 'Avg daily volume' : '24h volume', money(m.volume24hQuote, q, { compact: true }), `${Number(m.volume24hBase).toLocaleString('en-US', { maximumFractionDigits: 0 })} ${unitLabel}`],
    ['Bid–ask spread', `${Number(m.spreadBps).toFixed(2)} bps`, isStock && dm.spreadSource ? (dm.spreadSource.startsWith('live') ? `${price(m.bestBid, q)} / ${price(m.bestAsk, q)}, live` : 'Estimated') : `${price(m.bestBid, q)} / ${price(m.bestAsk, q)}`],
    ['Daily volatility', pct(m.volatility.dailyPct), `From ${m.volatility.sampleReturns ?? m.volatility.sampleHours} ${m.volatility.returnInterval || 'hourly'} returns`],
    ['Bids within 2%', money(m.depth.within2Pct, q, { compact: true }), isStock ? 'Modeled' : `Within 0.5%: ${money(m.depth.within0_5Pct, q, { compact: true })}`],
    isStock
      ? ['Market', dm.marketLikelyClosed ? 'Closed' : 'Open', dm.marketLikelyClosed ? 'Using last available quote' : 'Live quote']
      : ['Visible bid book', money(m.depth.visibleTotal, q, { compact: true }), `${m.depth.levels} levels, ${pct(m.depth.visibleRangePct, 1)} deep`],
  ];
  const sp = m.sparkline?.points;
  const spUp = sp && sp.length > 1 ? sp[sp.length - 1] >= sp[0] : true;
  return (
    <section className="market-strip" aria-label="Asset overview">
      {sp && (
        <div className="metric metric-spark">
          <span className="metric-label">Price, last {m.sparkline.interval === 'daily' ? `${m.sparkline.span}` : '7 days'}</span>
          <Sparkline points={sp} up={spUp} />
          <span className={`metric-sub ${spUp ? 'tone-keep' : 'tone-stress'}`}>{spUp ? 'Up' : 'Down'} {pct(Math.abs((sp[sp.length - 1] / sp[0] - 1) * 100), 1)}</span>
        </div>
      )}
      {items.map(([label, value, sub]) => (
        <div key={label} className="metric">
          <span className="metric-label">{label}</span>
          <span className="metric-value">{value}</span>
          <span className="metric-sub">{sub}</span>
        </div>
      ))}
      <p className="strip-source">
        {asset.name ? `${asset.name} (${asset.symbol})` : asset.symbol} from {asset.sourceLabel}. Snapshot {new Date(asset.dataTimestamp).toLocaleString()}.
      </p>
    </section>
  );
}
