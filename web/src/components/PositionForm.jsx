import { useEffect, useState } from 'react';
import AssetPicker from './AssetPicker.jsx';

export default function PositionForm({ config, onAnalyze, busy, preset }) {
  const assets = config?.assets || [];
  const [asset, setAsset] = useState({ symbol: 'ABC-DEMO', assetClass: 'demo', custom: false });
  const [amount, setAmount] = useState('1000');
  const [unit, setUnit] = useState('units'); // 'units' | 'usd'
  const [horizon, setHorizon] = useState('now');
  const [feeBps, setFeeBps] = useState('0');
  const [buyPrice, setBuyPrice] = useState('');

  useEffect(() => {
    if (!preset) return;
    const known = assets.some((a) => a.symbol === preset.symbol);
    setAsset({ symbol: preset.symbol, assetClass: preset.assetClass, custom: !known });
    setUnit('usd');
    setAmount(String(preset.valueUsd));
    setHorizon(preset.horizon);
  }, [preset, assets]);

  const selected = assets.find((a) => a.symbol === asset.symbol);
  const unitWord =
    asset.assetClass === 'stock' ? 'Shares' : asset.assetClass === 'commodity' ? (selected?.unit || 'Units').replace(/^./, (c) => c.toUpperCase()) : 'Tokens';

  function submit(e) {
    e.preventDefault();
    const n = Number(amount);
    onAnalyze({
      symbol: asset.symbol,
      assetClass: asset.assetClass,
      ...(unit === 'usd' ? { valueUsd: n } : { quantity: n }),
      horizon,
      feeBps: Number(feeBps) || 0,
      ...(Number(buyPrice) > 0 ? { buyPrice: Number(buyPrice) } : {}),
    });
  }

  const note =
    selected?.note ||
    (asset.assetClass === 'crypto' ? 'Live order book from Binance.' : asset.assetClass === 'stock' ? 'Live price and spread with real volume and volatility. Order book depth is modeled, since US order book data is not free.' : null);

  return (
    <form className="position-form" onSubmit={submit}>
      <h2>What would you like to check?</h2>
      <AssetPicker assets={assets} value={asset} onChange={setAsset} />
      {note && <p className="hint">{note}</p>}

      <div className="field">
        <span>How much do you hold?</span>
        <div className="amount-row">
          <input
            type="number" min="0" step="any" inputMode="decimal" value={amount}
            onChange={(e) => setAmount(e.target.value)} required aria-label={unit === 'usd' ? 'Amount in US dollars' : `${unitWord} held`}
          />
          <div className="seg" role="radiogroup" aria-label="Amount unit">
            <button type="button" role="radio" aria-checked={unit === 'units'} className={unit === 'units' ? 'on' : ''} onClick={() => setUnit('units')}>{unitWord}</button>
            <button type="button" role="radio" aria-checked={unit === 'usd'} className={unit === 'usd' ? 'on' : ''} onClick={() => setUnit('usd')}>USD</button>
          </div>
        </div>
        {unit === 'usd' && <small>We convert this at today’s price.</small>}
      </div>

      <label className="field">
        <span>What did you pay per {unitWord === 'Shares' ? 'share' : unitWord === 'Tokens' ? 'token' : unitWord.toLowerCase().replace(/s$/, '')}? <em className="optional">optional</em></span>
        <div className="prefix-input">
          <span aria-hidden="true">$</span>
          <input type="number" min="0" step="any" inputMode="decimal" value={buyPrice} onChange={(e) => setBuyPrice(e.target.value)} placeholder="e.g. 9.50" />
        </div>
        <small>Add it to see your real profit or loss after selling.</small>
      </label>

      <fieldset className="field">
        <legend>When would you need the money?</legend>
        <div className="horizons">
          {(config?.horizons || []).map((h) => (
            <label key={h.key} className={`chip ${horizon === h.key ? 'on' : ''}`}>
              <input type="radio" name="horizon" value={h.key} checked={horizon === h.key} onChange={() => setHorizon(h.key)} />
              {h.key === 'now' ? 'Right now' : h.label.replace('Within ', '')}
            </label>
          ))}
        </div>
      </fieldset>

      <details className="more-options">
        <summary>Trading fee</summary>
        <label className="field">
          <span>Fee in basis points</span>
          <input type="number" min="0" max="500" step="1" value={feeBps} onChange={(e) => setFeeBps(e.target.value)} />
          <small>Leave at 0 to match our proposal, which excludes fees. 10 bps is 0.1%.</small>
        </label>
      </details>

      <button className="primary" type="submit" disabled={busy || !(Number(amount) > 0) || !asset.symbol}>
        {busy ? 'Checking the market…' : 'Show me my exit'}
      </button>
    </form>
  );
}
