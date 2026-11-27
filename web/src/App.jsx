import { useEffect, useState } from 'react';
import { api } from './lib/api.js';
import { CHAIN } from './lib/chain.js';
import PositionForm from './components/PositionForm.jsx';
import ResultHero from './components/ResultHero.jsx';
import MarketStrip from './components/MarketStrip.jsx';
import ExitLadder from './components/ExitLadder.jsx';
import Scenarios from './components/Scenarios.jsx';
import ScorePanel from './components/ScorePanel.jsx';
import AIInsight from './components/AIInsight.jsx';
import ReportPanel from './components/ReportPanel.jsx';
import CompareForm from './components/CompareForm.jsx';
import CompareResults from './components/CompareResults.jsx';
import CandleBackdrop from './components/CandleBackdrop.jsx';
import Splash from './components/Splash.jsx';
import PnlCard from './components/PnlCard.jsx';
import ScenarioChart from './components/ScenarioChart.jsx';
import BestTimeChart from './components/BestTimeChart.jsx';

const STEPS = [
  'Choose an asset',
  'Enter position and horizon',
  'Load market indicators',
  'Calculate liquidity metrics',
  'Run stress scenarios',
  'Explain in plain language',
  'Register fingerprint on Avalanche',
];

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.getAttribute('data-theme') || 'dark');
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('ll-theme', theme); } catch { /* storage unavailable: still switches for this visit */ }
  }, [theme]);
  return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))];
}

function ThemeToggle({ theme, onToggle }) {
  const toLight = theme === 'dark';
  return (
    <button type="button" className="theme-toggle" onClick={onToggle} aria-label={`Switch to ${toLight ? 'light' : 'dark'} mode`}>
      {toLight ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6" /></svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" /></svg>
      )}
      <span className="theme-label">{toLight ? 'Light' : 'Dark'}</span>
    </button>
  );
}

function Rail({ done }) {
  return (
    <ol className="rail" aria-label="Analysis progress">
      {STEPS.map((s, i) => (
        <li key={s} className={i < done ? 'done' : i === done ? 'current' : ''} aria-current={i === done ? 'step' : undefined}>
          <span className="rail-n">{i + 1}</span>
          <span className="rail-t">{s}</span>
        </li>
      ))}
    </ol>
  );
}

export default function App() {
  const [config, setConfig] = useState(null);
  const [bootError, setBootError] = useState('');
  const [data, setData] = useState(null); // { report, fingerprint }
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [explaining, setExplaining] = useState(false);
  const [explainError, setExplainError] = useState('');
  const [scenario, setScenario] = useState('normal');
  const [mode, setMode] = useState('single'); // 'single' | 'compare'
  const [compare, setCompare] = useState(null);
  const [comparing, setComparing] = useState(false);
  const [preset, setPreset] = useState(null);
  const [theme, toggleTheme] = useTheme();
  const [lastInput, setLastInput] = useState(null);

  useEffect(() => {
    api.config().then(setConfig).catch((e) => setBootError(e.message));
  }, []);

  async function explain(report) {
    setExplaining(true);
    setExplainError('');
    try {
      setData(await api.explain(report.id, report));
    } catch (e) {
      setExplainError(e.message);
    } finally {
      setExplaining(false);
    }
  }

  async function analyze(input) {
    setLastInput(input);
    setBusy(true);
    setError('');
    try {
      const res = await api.analyze(input);
      setData(res);
      setScenario('normal');
      if (window.matchMedia('(max-width: 880px)').matches) {
        requestAnimationFrame(() => document.querySelector('.main')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      }
      explain(res.report);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function runCompare(input) {
    setComparing(true);
    setError('');
    try {
      setCompare(await api.compare(input));
      if (window.matchMedia('(max-width: 880px)').matches) {
        requestAnimationFrame(() => document.querySelector('.main')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setComparing(false);
    }
  }

  function openFromCompare(row) {
    const p = { symbol: row.symbol, assetClass: row.assetClass, valueUsd: compare.valueUsd, horizon: compare.horizon.key };
    setPreset(p);
    setMode('single');
    analyze({ symbol: p.symbol, assetClass: p.assetClass, valueUsd: p.valueUsd, horizon: p.horizon, feeBps: 0 });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const report = data?.report;
  const done = !report ? 1 : report.registration ? 7 : report.explanation ? 6 : 5;

  return (
    <>
    <Splash />
    <CandleBackdrop />
    <div className="app">
      <header className="top">
        <div className="brand">
          <img src="/logo-mark.svg" width="36" height="36" alt="" />
          <span className="wordmark">Liquidity<span className="wordmark-accent">Lens</span></span>
          <span className="tagline">Exit risk analyzer</span>
        </div>
        <div className="status">
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
          {config && <span className={`pill ${config.ai.live ? 'pill-on' : ''}`}>{config.ai.live ? `AI explainer: ${config.ai.provider}` : 'Explainer: rule-based'}</span>}
          <span className={`pill ${CHAIN.registry ? 'pill-on' : 'pill-warn'}`}>{CHAIN.registry ? CHAIN.name.replace(' (testnet)', ' testnet') : 'Registry not configured'}</span>
        </div>
      </header>

      <div className="layout">
        <aside className="side">
          <div className="seg mode-switch" role="tablist" aria-label="Mode">
            <button type="button" role="tab" aria-selected={mode === 'single'} className={mode === 'single' ? 'on' : ''} onClick={() => { setMode('single'); window.scrollTo({ top: 0 }); }}>One holding</button>
            <button type="button" role="tab" aria-selected={mode === 'compare'} className={mode === 'compare' ? 'on' : ''} onClick={() => { setMode('compare'); window.scrollTo({ top: 0 }); }}>Compare holdings</button>
          </div>
          {bootError ? (
            <p className="error-line" role="alert">Cannot reach the LiquidityLens API: {bootError}. Start it with <code>npm run dev</code> in the project folder.</p>
          ) : mode === 'single' ? (
            <PositionForm config={config} onAnalyze={analyze} busy={busy} preset={preset} />
          ) : (
            <CompareForm config={config} onCompare={runCompare} busy={comparing} />
          )}
          {error && <p className="error-line" role="alert">{error}</p>}
          {mode === 'single' && <Rail done={done} />}
        </aside>

        <main className="main">
          {mode === 'compare' ? (
            compare ? (
              <CompareResults data={compare} onOpen={openFromCompare} />
            ) : (
              <section className="empty">
                <p className="greeting"><span className="live-dot" />{greeting()}.</p>
                <h1 className="hero-line">Same money, <span className="grad">different exits.</span> Which holding could you sell most cheaply?</h1>
                <p>Choose stocks, crypto and commodities on the left, and an amount in dollars. We sell that amount of each through its market and rank them from easiest to hardest exit.</p>
                {comparing && <p className="loading-line">Loading live market data</p>}
              </section>
            )
          ) : !report ? (
            <section className="empty">
              <p className="greeting"><span className="live-dot" />{greeting()}. Markets are one click away.</p>
              <h1 className="hero-line">The price on your screen is <span className="grad">not what you get</span> when you sell.</h1>
              <p>
                Tell us what you hold, whether shares, crypto, gold or oil, and when you might need the money. We walk your sale through the market,
                test it against a rough day, explain the result in plain words, and keep a tamper-proof record on Avalanche.
              </p>
              <ul className="features">
                <li><strong>Live order books</strong><span>Binance crypto, US stocks, gold and oil futures</span></li>
                <li><strong>Stress-tested</strong><span>Normal, volatile and rough-market exits</span></li>
                <li><strong>Verified on Avalanche</strong><span>Every report gets an on-chain fingerprint</span></li>
              </ul>
              <p className="hint">New here? Try the ABC demo token: 1,000 tokens shown at $10 each.</p>
            </section>
          ) : (
            <>
              <ResultHero report={report} />
              <PnlCard report={report} />
              <MarketStrip report={report} />

              <div className="two-col charts-row">
                <BestTimeChart
                  report={report}
                  onPick={(h) => lastInput && h !== report.position.horizon.key && !busy && analyze({ ...lastInput, horizon: h })}
                />
                <ScenarioChart report={report} selected={scenario} onSelect={setScenario} />
              </div>

              <section className="ladder-wrap" aria-labelledby="ladder-h">
                <div className="panel-head">
                  <h2 id="ladder-h">How your sale would fill</h2>
                  <span className="provider">Each step is a buyer at a lower price. Choose a market below to redraw it.</span>
                </div>
                <ExitLadder report={report} scenarioKey={scenario} />
              </section>

              <details className="method scenario-details">
                <summary>Scenario details and assumptions</summary>
                <Scenarios report={report} selected={scenario} onSelect={setScenario} />
              </details>

              <div className="two-col">
                <ScorePanel report={report} />
                <AIInsight report={report} loading={explaining} error={explainError} onRetry={() => explain(report)} locked={!!report.registration} />
              </div>

              <ReportPanel
                report={report}
                fingerprint={data.fingerprint}
                explanationReady={!!report.explanation && !explaining}
                onRegistered={setData}
              />

              <details className="method">
                <summary>How we calculated this</summary>
                <ul>{report.methodology.notes.map((n) => <li key={n}>{n}</li>)}</ul>
                <p className="hint">Methodology v{report.methodology.version}. {report.disclaimer}</p>
              </details>
            </>
          )}
        </main>
      </div>
      <footer className="foot">
        Know what your holding is worth, and what it may cost to leave. Educational estimates only, not investment advice.
      </footer>
    </div>
    </>
  );
}
