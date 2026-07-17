'use client';

import React, { useEffect, useState } from 'react';
import { 
  Globe, 
  Activity, 
  Award, 
  AlertTriangle, 
  CheckCircle2, 
  Terminal, 
  Settings, 
  ArrowRight,
  ShieldCheck,
  Zap,
  BookOpen,
  CheckCircle,
  HelpCircle
} from 'lucide-react';

interface ToolRendererProps {
  toolInvocation: {
    toolCallId: string;
    toolName: string;
    state: 'call' | 'result';
    args: any;
    result?: any;
  };
  isStreaming: boolean;
}

export default function ToolRenderer({ toolInvocation, isStreaming }: ToolRendererProps) {
  const { toolName, state, args, result } = toolInvocation;

  // Decide if we are in the "Input Streaming" or "Executing" state when state === 'call'
  // If the parent message is streaming, it means the model is typing arguments.
  const isInputStreaming = state === 'call' && isStreaming;
  const isExecuting = state === 'call' && !isStreaming;
  const isResultAvailable = state === 'result';
  const isError = isResultAvailable && result && result.success === false;

  // Render content based on states
  if (isInputStreaming) {
    return <InputStreamingState toolName={toolName} args={args} />;
  }

  if (isExecuting) {
    return <ExecutingState toolName={toolName} args={args} />;
  }

  if (isError) {
    return <ErrorState toolName={toolName} errorPayload={result} />;
  }

  if (isResultAvailable) {
    return <SuccessState toolName={toolName} result={result} />;
  }

  return null;
}

/* ==========================================================================
   State 1: Input Streaming Component
   ========================================================================== */
function InputStreamingState({ toolName, args }: { toolName: string; args: any }) {
  const prettyArgs = JSON.stringify(args, null, 2);
  const toolTitle = toolName === 'auditPortfolioUrl' ? 'Website Audit' : 'Assessment Report';
  const toolIcon = toolName === 'auditPortfolioUrl' ? <Globe className="animate-spin-slow" size={16} /> : <Award className="animate-pulse" size={16} />;

  return (
    <div className="tool-card streaming-state">
      <div className="tool-header">
        <div className="tool-badge-selecting">
          <Settings size={12} className="animate-spin" style={{ marginRight: '6px' }} />
          Choosing Tool...
        </div>
      </div>
      <div className="tool-title-row">
        <span className="tool-icon-wrapper select-mode">{toolIcon}</span>
        <div>
          <h4 className="tool-card-title">{toolTitle} Analyzer</h4>
          <p className="tool-card-subtitle">AeroQual AI is compiling request parameters...</p>
        </div>
      </div>
      <div className="terminal-preview">
        <div className="terminal-header">
          <Terminal size={12} />
          <span>ARGS_STREAM.json</span>
          <span className="terminal-dot red" />
          <span className="terminal-dot yellow" />
          <span className="terminal-dot green" />
        </div>
        <pre className="terminal-content">
          <code>{prettyArgs}</code>
          <span className="stream-cursor" />
        </pre>
      </div>
    </div>
  );
}

/* ==========================================================================
   State 2: Input Available / Executing Component
   ========================================================================== */
function ExecutingState({ toolName, args }: { toolName: string; args: any }) {
  const toolTitle = toolName === 'auditPortfolioUrl' ? 'Website Audit' : 'Assessment Report';
  const targetInfo = toolName === 'auditPortfolioUrl' ? args.url : `Candidate: ${args.candidateName}`;
  const actionText = toolName === 'auditPortfolioUrl' 
    ? 'Auditing Core Web Vitals, performance indexing, and semantic HTML tags...' 
    : 'Consolidating skill score evaluations and compiling candidate dashboard...';

  return (
    <div className="tool-card executing-state">
      <div className="tool-header">
        <div className="tool-badge-executing">
          <div className="executing-spinner" />
          Analyzing Cloud Request
        </div>
      </div>
      <div className="executing-body">
        <h4 className="tool-card-title">{toolTitle} Tool In Progress</h4>
        <div className="executing-target">
          <span className="target-label">Target:</span>
          <span className="target-value">{targetInfo}</span>
        </div>
        <p className="executing-action-desc">{actionText}</p>
        <div className="execution-bar">
          <div className="execution-bar-progress" />
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   State 4: Output Error / Designed Failure Component
   ========================================================================== */
function ErrorState({ toolName, errorPayload }: { toolName: string; errorPayload: any }) {
  const toolTitle = toolName === 'auditPortfolioUrl' ? 'Website Audit' : 'Assessment Report';
  const errorMessage = errorPayload?.error || 'A network error occurred during execution.';
  const failedUrl = errorPayload?.url || 'https://domain.com';

  return (
    <div className="tool-card error-state">
      <div className="error-border-glow" />
      <div className="tool-header">
        <div className="tool-badge-error">
          <AlertTriangle size={12} style={{ marginRight: '4px' }} />
          Execution Failed
        </div>
      </div>
      <div className="error-body">
        <div className="error-title-row">
          <span className="error-icon-box">
            <AlertTriangle size={24} />
          </span>
          <div>
            <h4 className="error-title">{toolTitle} Failure</h4>
            <p className="error-timestamp">Code: {errorPayload?.code || 'UNKNOWN_ERROR'} • {new Date(errorPayload?.timestamp || Date.now()).toLocaleTimeString()}</p>
          </div>
        </div>
        
        <div className="error-alert-box">
          <p className="error-message-text">{errorMessage}</p>
        </div>

        <div className="error-suggestions">
          <h5>Troubleshooting Recommendations:</h5>
          <ul>
            <li>Ensure the target hostname resolves correctly.</li>
            <li>Do not request audits on sites containing keyword <code className="error-code">fail</code> or <code className="error-code">error</code> (which triggers mock timeouts).</li>
            <li>Double-check network endpoints or test with a valid address (e.g., <code className="error-code">google.com</code> or <code className="error-code">aeroqual.dev</code>).</li>
          </ul>
        </div>

        <div className="error-footer">
          <span className="error-hint">To test again, type a new valid URL in the chat below.</span>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   State 3: Success State Switcher
   ========================================================================== */
function SuccessState({ toolName, result }: { toolName: string; result: any }) {
  if (toolName === 'auditPortfolioUrl') {
    return <PortfolioAuditResult result={result} />;
  }

  if (toolName === 'generateAssessmentReport') {
    return <AssessmentReportResult result={result} />;
  }

  return <pre>{JSON.stringify(result, null, 2)}</pre>;
}

/* ==========================================================================
   State 3A: Portfolio Audit Visual Component
   ========================================================================== */
function PortfolioAuditResult({ result }: { result: any }) {
  const {
    url,
    performanceScore,
    accessibilityScore,
    seoScore,
    bestPracticesScore,
    coreWebVitals,
    findings,
    recommendations,
    timestamp
  } = result;

  return (
    <div className="tool-card success-state-portfolio animate-scale-in">
      <div className="tool-header">
        <div className="tool-badge-success">
          <Globe size={12} style={{ marginRight: '4px' }} />
          Portfolio Audit Complete
        </div>
        <span className="audit-timestamp">{timestamp}</span>
      </div>

      <div className="audit-url-banner">
        <span className="label">Audited Host:</span>
        <a href={url} target="_blank" rel="noreferrer" className="value-link">
          {url}
        </a>
      </div>

      {/* Metrics Row (Circular Dials) */}
      <div className="metrics-grid">
        <CircularDial label="Performance" score={performanceScore} colorVar="--accent-cyan" />
        <CircularDial label="Accessibility" score={accessibilityScore} colorVar="--accent-purple" />
        <CircularDial label="SEO" score={seoScore} colorVar="--accent-blue" />
        <CircularDial label="Best Practices" score={bestPracticesScore} colorVar="#34d399" />
      </div>

      {/* Core Web Vitals HUD */}
      <div className="cwv-hud">
        <h5 className="hud-title">Core Web Vitals Performance Indicator</h5>
        <div className="hud-grid">
          <div className="hud-card">
            <span className="hud-label" title="Largest Contentful Paint">LCP</span>
            <span className="hud-value success">{coreWebVitals?.LCP}</span>
            <span className="hud-rating">Good (&lt; 2.5s)</span>
          </div>
          <div className="hud-card">
            <span className="hud-label" title="First Input Delay">FID</span>
            <span className="hud-value success">{coreWebVitals?.FID}</span>
            <span className="hud-rating">Good (&lt; 100ms)</span>
          </div>
          <div className="hud-card">
            <span className="hud-label" title="Cumulative Layout Shift">CLS</span>
            <span className="hud-value success">{coreWebVitals?.CLS}</span>
            <span className="hud-rating">Good (&lt; 0.1)</span>
          </div>
        </div>
      </div>

      {/* Audit Findings */}
      <div className="findings-section">
        <h5 className="section-title">Audit Findings Overview</h5>
        <div className="findings-list">
          {findings?.map((finding: any, idx: number) => {
            let badgeColor = '';
            let label = '';
            if (finding.type === 'success') {
              badgeColor = 'success-badge';
              label = 'PASS';
            } else if (finding.type === 'warning') {
              badgeColor = 'warning-badge';
              label = 'WARN';
            } else {
              badgeColor = 'error-badge';
              label = 'FAIL';
            }

            return (
              <div key={idx} className="finding-item">
                <span className={`finding-badge ${badgeColor}`}>{label}</span>
                <div className="finding-content">
                  <span className="finding-area">{finding.area}:</span>
                  <span className="finding-message">{finding.message}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recommendations */}
      <div className="recommendations-section">
        <h5 className="section-title">AeroQual Recommended Action Plan</h5>
        <ul className="rec-list">
          {recommendations?.map((rec: string, idx: number) => (
            <li key={idx} className="rec-item">
              <span className="rec-icon"><ArrowRight size={12} /></span>
              <span className="rec-text">{rec}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// Circular Dial component using SVG Dasharray
function CircularDial({ label, score, colorVar }: { label: string; score: number; colorVar: string }) {
  const radius = 30;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="circular-dial-wrapper">
      <div className="dial-svg-container">
        <svg width="72" height="72" viewBox="0 0 72 72">
          {/* Background track circle */}
          <circle
            cx="36"
            cy="36"
            r={radius}
            fill="transparent"
            stroke="rgba(255, 255, 255, 0.05)"
            strokeWidth="5"
          />
          {/* Animated score circle */}
          <circle
            cx="36"
            cy="36"
            r={radius}
            fill="transparent"
            stroke={`var(${colorVar}, ${colorVar})`}
            strokeWidth="5"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{
              transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1)',
              transform: 'rotate(-90deg)',
              transformOrigin: '50% 50%',
            }}
          />
        </svg>
        <span className="dial-score-text">{score}</span>
      </div>
      <span className="dial-label">{label}</span>
    </div>
  );
}

/* ==========================================================================
   State 3B: Assessment Report Dashboard (Success Component with Custom SVG Chart)
   ========================================================================== */
function AssessmentReportResult({ result }: { result: any }) {
  const {
    candidateName,
    overallScore,
    scores,
    decision,
    decisionCode,
    decisionColor,
    summary,
    strengths,
    growthAreas,
    timestamp,
    reportId
  } = result;

  const [animateChart, setAnimateChart] = useState(false);

  useEffect(() => {
    // Trigger animation shortly after mount
    const t = setTimeout(() => setAnimateChart(true), 300);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="tool-card success-state-report animate-scale-in">
      <div className="tool-header">
        <div className="tool-badge-report">
          <Award size={12} style={{ marginRight: '4px' }} />
          Official Assessment Report
        </div>
        <span className="report-id-text">{reportId} • {timestamp}</span>
      </div>

      <div className="report-dashboard-grid">
        {/* Overall Score Banner */}
        <div className="overall-score-section">
          <div className="candidate-meta">
            <h3 className="candidate-name">{candidateName}</h3>
            <span className="candidate-role-sub">Frontend Engineer Candidate</span>
          </div>
          
          <div className="score-orb-container">
            <div className="score-outer-glow" style={{ borderColor: decisionColor }} />
            <div className="score-numerical-box">
              <span className="score-number">{overallScore}</span>
              <span className="score-label">OVERALL SCORE</span>
            </div>
          </div>

          <div className="decision-badge" style={{ backgroundColor: `${decisionColor}15`, borderColor: `${decisionColor}40`, color: decisionColor }}>
            <ShieldCheck size={14} style={{ marginRight: '6px' }} />
            {decision}
          </div>
        </div>

        {/* Hand-Rolled SVG Bar Chart */}
        <div className="report-chart-section">
          <h5 className="chart-title">Subject Assessment Ratings</h5>
          <div className="custom-svg-chart-container">
            <svg viewBox="0 0 400 190" className="custom-svg-chart" width="100%" height="100%">
              {/* Gridlines */}
              <line x1="120" y1="20" x2="380" y2="20" stroke="rgba(255, 255, 255, 0.08)" strokeDasharray="3" />
              <line x1="120" y1="70" x2="380" y2="70" stroke="rgba(255, 255, 255, 0.08)" strokeDasharray="3" />
              <line x1="120" y1="120" x2="380" y2="120" stroke="rgba(255, 255, 255, 0.08)" strokeDasharray="3" />
              <line x1="120" y1="170" x2="380" y2="170" stroke="rgba(255, 255, 255, 0.08)" strokeDasharray="3" />

              {/* Grid Markers */}
              <text x="120" y="12" fill="var(--text-muted)" fontSize="8" textAnchor="middle">0</text>
              <text x="185" y="12" fill="var(--text-muted)" fontSize="8" textAnchor="middle">25</text>
              <text x="250" y="12" fill="var(--text-muted)" fontSize="8" textAnchor="middle">50</text>
              <text x="315" y="12" fill="var(--text-muted)" fontSize="8" textAnchor="middle">75</text>
              <text x="380" y="12" fill="var(--text-muted)" fontSize="8" textAnchor="middle">100</text>

              {/* Bar 1: CSS & Styling */}
              <text x="10" y="44" fill="var(--text-primary)" fontSize="11" fontWeight="600">CSS & Styling</text>
              <text x="10" y="58" fill="var(--text-secondary)" fontSize="9">Grid, Layouts, CSS-in-JS</text>
              <rect x="120" y="38" width="260" height="14" rx="7" fill="rgba(255, 255, 255, 0.03)" />
              <rect
                x="120"
                y="38"
                width={animateChart ? `${(scores?.cssStyling / 100) * 260}` : '0'}
                height="14"
                rx="7"
                fill="url(#grad-css)"
                style={{ transition: 'width 1.8s cubic-bezier(0.16, 1, 0.3, 1)' }}
              />
              <text x={animateChart ? `${120 + (scores?.cssStyling / 100) * 260 - 8}` : '130'} y="49" fill="#030712" fontSize="9" fontWeight="700" textAnchor="end">
                {scores?.cssStyling}%
              </text>

              {/* Bar 2: React & State */}
              <text x="10" y="94" fill="var(--text-primary)" fontSize="11" fontWeight="600">React & State</text>
              <text x="10" y="108" fill="var(--text-secondary)" fontSize="9">Hooks, Render, Context</text>
              <rect x="120" y="88" width="260" height="14" rx="7" fill="rgba(255, 255, 255, 0.03)" />
              <rect
                x="120"
                y="88"
                width={animateChart ? `${(scores?.reactState / 100) * 260}` : '0'}
                height="14"
                rx="7"
                fill="url(#grad-react)"
                style={{ transition: 'width 1.8s cubic-bezier(0.16, 1, 0.3, 1)' }}
              />
              <text x={animateChart ? `${120 + (scores?.reactState / 100) * 260 - 8}` : '130'} y="99" fill="#030712" fontSize="9" fontWeight="700" textAnchor="end">
                {scores?.reactState}%
              </text>

              {/* Bar 3: UX & Performance */}
              <text x="10" y="144" fill="var(--text-primary)" fontSize="11" fontWeight="600">UX & Performance</text>
              <text x="10" y="158" fill="var(--text-secondary)" fontSize="9">CWV, A11y, Splitting</text>
              <rect x="120" y="138" width="260" height="14" rx="7" fill="rgba(255, 255, 255, 0.03)" />
              <rect
                x="120"
                y="138"
                width={animateChart ? `${(scores?.uxPerformance / 100) * 260}` : '0'}
                height="14"
                rx="7"
                fill="url(#grad-ux)"
                style={{ transition: 'width 1.8s cubic-bezier(0.16, 1, 0.3, 1)' }}
              />
              <text x={animateChart ? `${120 + (scores?.uxPerformance / 100) * 260 - 8}` : '130'} y="149" fill="#030712" fontSize="9" fontWeight="700" textAnchor="end">
                {scores?.uxPerformance}%
              </text>

              {/* Define Gradients */}
              <defs>
                <linearGradient id="grad-css" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#a78bfa" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
                <linearGradient id="grad-react" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#00f2fe" />
                  <stop offset="100%" stopColor="#4facfe" />
                </linearGradient>
                <linearGradient id="grad-ux" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#34d399" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>
      </div>

      {/* Summary Recap */}
      <div className="report-summary-box">
        <h5 className="section-title">Officer Assessment Summary</h5>
        <p className="summary-text">{summary}</p>
      </div>

      {/* Strengths & Weaknesses Grids */}
      <div className="report-details-grid">
        <div className="detail-card strengths">
          <h5 className="detail-title text-success">
            <Zap size={14} style={{ marginRight: '6px' }} />
            Key Technical Strengths
          </h5>
          <ul className="detail-list">
            {strengths?.map((str: string, idx: number) => (
              <li key={idx} className="detail-item">
                <span className="item-bullet green"><CheckCircle size={12} /></span>
                <span className="item-text">{str}</span>
              </li>
            ))}
          </ul>
        </div>
        
        <div className="detail-card growth">
          <h5 className="detail-title text-warning">
            <BookOpen size={14} style={{ marginRight: '6px' }} />
            Identified Growth Areas
          </h5>
          <ul className="detail-list">
            {growthAreas?.map((gro: string, idx: number) => (
              <li key={idx} className="detail-item">
                <span className="item-bullet yellow"><HelpCircle size={12} /></span>
                <span className="item-text">{gro}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
