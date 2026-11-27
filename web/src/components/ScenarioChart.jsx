import { money, pct } from '../lib/format.js';

const NAMES = { normal: 'Normal day', volatile: 'Volatile day', stressed: 'Rough day' };

// One row per market condition: the bar is what selling costs; tap a row to redraw the order-book chart.
export default function ScenarioChart({ report, selected, onSelect }) {
  const q = report.asset.quote;
  const maxCost = Math.max(...report.scenarios.map((s) => s.headline.costAbs), 1e-9);
  return (
    <section className="scenario-chart" aria-labelledby="sc-h">
      <div className="panel-head">
        <h2 id="sc-h">If markets turn rough</h2>
        <span className="provider">Tap a row to redraw the order book</span>
      </div>
      <div className="sc-rows" role="radiogroup" aria-label="Market condition">
        {report.scenarios.map((s) => {
          const w = Math.max(2, (s.headline.costAbs / maxCost) * 100);
          const p = report.pnl?.byScenario?.[s.key];
          return (
            <button key={s.key} type="button" role="radio" aria-checked={selected === s.key}
              className={`sc-row sc-${s.key} ${selected === s.key ? 'on' : ''}`} onClick={() => onSelect(s.key)}>
              <span className="sc-name">{NAMES[s.key]}</span>
              <span className="sc-track"><span className="sc-bar" style={{ width: `${w}%` }} /></span>
              <span className="sc-cost">−{money(s.headline.costAbs, q)} <em>{pct(s.headline.costPct)}</em></span>
              <span className="sc-get">
                You get <strong>{money(s.headline.netProceeds, q)}</strong>
                {p && <span className={`sc-pnl ${p.pnlAbs >= 0 ? 'gain' : 'loss'}`}>{p.pnlAbs >= 0 ? '+' : '−'}{money(Math.abs(p.pnlAbs), q)}</span>}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
