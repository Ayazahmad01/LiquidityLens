import { money, pct, price } from '../lib/format.js';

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
  return (
    <section className="market-strip" aria-label="Asset overview">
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
