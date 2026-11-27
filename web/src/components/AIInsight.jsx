import { useState } from 'react';
import { api } from '../lib/api.js';

function Grounding({ g }) {
  if (!g) return null;
  if (g.numbersChecked === 0) return <span className="grounding">No figures to check</span>;
  return g.passed ? (
    <span className="grounding pass">All {g.numbersChecked} figures traced to the report</span>
  ) : (
    <span className="grounding fail" title={g.ungrounded.join(', ')}>
      {g.numbersGrounded} of {g.numbersChecked} figures traced. Not in report: {g.ungrounded.join(', ')}
    </span>
  );
}

export default function AIInsight({ report, loading, error, onRetry, locked }) {
  const [question, setQuestion] = useState('');
  const [history, setHistory] = useState([]);
  const [asking, setAsking] = useState(false);
  const e = report.explanation;

  async function ask(ev) {
    ev.preventDefault();
    const qText = question.trim();
    if (!qText) return;
    setAsking(true);
    setQuestion('');
    const next = [...history, { role: 'user', content: qText }];
    setHistory(next);
    try {
      const res = await api.ask(report.id, qText, history, report);
      setHistory([...next, { role: 'assistant', content: res.answer, grounding: res.grounding }]);
    } catch (err) {
      setHistory([...next, { role: 'assistant', content: `Could not answer: ${err.message}`, error: true }]);
    } finally {
      setAsking(false);
    }
  }

  return (
    <section className="ai-panel" aria-labelledby="ai-h" aria-busy={loading}>
      <div className="panel-head">
        <h2 id="ai-h">In plain words</h2>
        {e && (
          <span className="provider">
            {e.provider === 'rule-based' ? 'Rule-based explainer' : `AI explainer: ${e.model}`}
          </span>
        )}
      </div>

      {loading && <p className="loading-line">The explainer is reading the report…</p>}
      {error && (
        <p className="error-line">
          {error} {!locked && <button className="link" onClick={onRetry}>Try again</button>}
        </p>
      )}

      {e && (
        <>
          {e.fallbackReason && <p className="hint">The AI call failed ({e.fallbackReason}), so the rule-based explainer wrote this instead.</p>}
          <p className="ai-headline">{e.content.headline}</p>
          <Grounding g={e.grounding} />

          <ul className="takeaways">
            {e.content.whyThisRating.slice(0, 3).map((t, i) => (
              <li key={i}><span className="tk-n" aria-hidden="true">{i + 1}</span><span>{t}</span></li>
            ))}
          </ul>

          <details className="read-more">
            <summary>Read the full explanation</summary>
          <h3>Indicators that matter</h3>
          <dl className="indicators">
            {e.content.keyIndicators.map((k, i) => (
              <div key={i}>
                <dt>{k.name} <strong>{k.value}</strong></dt>
                <dd>{k.meaning}</dd>
              </div>
            ))}
          </dl>

          <h3>Summary</h3>
          <p>{e.content.summary}</p>
          <h3>Across scenarios</h3>
          <p>{e.content.scenarioComparison}</p>

          <h3>What would change the outcome</h3>
          <ul>{e.content.whatChangesTheOutcome.map((t, i) => <li key={i}>{t}</li>)}</ul>

          <h3>Limits of this estimate</h3>
          <ul className="caveats">{e.content.caveats.map((t, i) => <li key={i}>{t}</li>)}</ul>
          </details>

          <div className="qa">
            <h3>Ask us anything about this report</h3>
            {history.length > 0 && (
              <ol className="qa-log">
                {history.map((h, i) => (
                  <li key={i} className={`qa-${h.role} ${h.error ? 'qa-error' : ''}`}>
                    <p>{h.content}</p>
                    {h.grounding && <Grounding g={h.grounding} />}
                  </li>
                ))}
              </ol>
            )}
            <form onSubmit={ask} className="qa-form">
              <input
                value={question}
                onChange={(ev) => setQuestion(ev.target.value)}
                placeholder="Why is the stressed exit so much worse?"
                aria-label="Question about this report"
                maxLength={1000}
              />
              <button type="submit" disabled={asking || !question.trim()}>{asking ? 'Answering…' : 'Ask'}</button>
            </form>
            <small>Answers use only the numbers in this report. Asking does not change the report or its fingerprint.</small>
          </div>
        </>
      )}
    </section>
  );
}
