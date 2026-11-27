import { RISK_COPY } from '../lib/format.js';

const BANDS = [
  ['SEVERE', 0, 25], ['HIGH', 25, 50], ['MODERATE', 50, 75], ['LOW', 75, 100],
];

function fmt(c) {
  const v = Number(c.value);
  if (!Number.isFinite(v)) return '—';
  if (c.unit === 'bps') return `${v.toFixed(2)} bps`;
  if (c.unit === '× depth') return `${v.toFixed(2)}× depth`;
  if (c.unit === '% of volume') return `${v.toFixed(2)}% of volume`;
  if (c.unit === '% cost') return `${v.toFixed(2)}% cost`;
  return `${v.toFixed(2)}%`;
}

export default function ScorePanel({ report }) {
  const { score, flags } = report;
  return (
    <section className="score-panel" aria-labelledby="score-h">
      <h2 id="score-h">Our assessment</h2>
      <div className="gauge" role="img" aria-label={`Score ${score.value.toFixed(0)} out of 100, ${RISK_COPY[score.class].label}`}>
        {BANDS.map(([k, a, b]) => (
          <span key={k} className={`band band-${k} ${score.class === k ? 'on' : ''}`} style={{ left: `${a}%`, width: `${b - a}%` }}>
            {RISK_COPY[k].label.replace(' exit risk', '')}
          </span>
        ))}
        <span className="needle" style={{ left: `${Math.max(0.5, Math.min(99.5, score.value))}%` }} />
      </div>
      <p className="score-explainer">
        {score.value.toFixed(1)} out of 100. Six measures, weighted, each scored on a log scale between a “good” and a “bad” threshold.
      </p>
      <table className="components">
        <thead>
          <tr><th scope="col">Measure</th><th scope="col">Value</th><th scope="col">Weight</th><th scope="col">Sub-score</th></tr>
        </thead>
        <tbody>
          {score.components.map((c) => (
            <tr key={c.key}>
              <th scope="row">{c.label}</th>
              <td>{fmt(c)}</td>
              <td>{c.weight}%</td>
              <td>
                <span className="sub-bar"><span style={{ width: `${c.score}%` }} /></span>
                <span className="sub-num">{Math.round(c.score)}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h3>Things to watch</h3>
      {flags.length === 0 ? (
        <p className="ok-text">Nothing worrying for a holding of this size.</p>
      ) : (
        <ul className="flags">
          {flags.map((f) => (
            <li key={f.code} className={`flag flag-${f.severity}`}>
              <span className="flag-sev">{f.severity === 'critical' ? 'Critical' : 'Warning'}</span>
              <span>{f.message} <small>Threshold {f.threshold}.</small></span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
