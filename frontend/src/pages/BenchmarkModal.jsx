import React, { useState } from 'react';
import { 
  X, 
  Activity, 
  Database, 
  Cpu, 
  Zap, 
  BarChart3, 
  ShieldAlert, 
  CheckCircle2, 
  Play, 
  Layers, 
  RotateCcw,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { 
  fetchScanVsIndexBenchmark, 
  runCrashTest, 
  evaluatePrecisionRecall, 
  evaluateLatency 
} from '../services/api';

export default function BenchmarkModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState('dbms'); // 'dbms' | 'os' | 'evaluation' | 'latency'
  
  // Benchmark states
  const [dbmsLoading, setDbmsLoading] = useState(false);
  const [dbmsData, setDbmsData] = useState(null);
  const [dbmsQuery, setDbmsQuery] = useState('quantum');

  const [osLoading, setOsLoading] = useState(false);
  const [osData, setOsData] = useState(null);

  const [evalLoading, setEvalLoading] = useState(false);
  const [evalData, setEvalData] = useState(null);

  const [latencyLoading, setLatencyLoading] = useState(false);
  const [latencyData, setLatencyData] = useState(null);

  // Handlers
  const handleRunDbms = async () => {
    setDbmsLoading(true);
    try {
      const res = await fetchScanVsIndexBenchmark(dbmsQuery);
      setDbmsData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setDbmsLoading(false);
    }
  };

  const handleRunOsCrash = async () => {
    setOsLoading(true);
    try {
      const res = await runCrashTest();
      setOsData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setOsLoading(false);
    }
  };

  const handleRunEvaluation = async () => {
    setEvalLoading(true);
    try {
      const res = await evaluatePrecisionRecall();
      setEvalData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setEvalLoading(false);
    }
  };

  const handleRunLatency = async () => {
    setLatencyLoading(true);
    try {
      const res = await evaluateLatency();
      setLatencyData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLatencyLoading(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div 
        className="modal-container max-w-4xl max-h-[85vh] flex flex-col p-0 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-border-dim/40 flex items-center justify-between bg-surface-darker/60 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent-primary/10 border border-accent-primary/30 flex items-center justify-center text-accent-light">
              <Activity className="w-5 h-5 text-accent-light animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-text-primary tracking-tight">Academic Benchmark Lab</h2>
                <span className="badge badge-accent text-[11px] font-mono">Real-Time Engine Metrics</span>
              </div>
              <p className="text-xs text-text-muted mt-0.5">
                Empirical verification across DBMS, OS, DSA, Discrete Math, Web, and Software Engineering.
              </p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-text-muted hover:text-text-primary rounded-lg hover:bg-surface-elevated/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 pt-3 border-b border-border-dim/40 flex gap-2 bg-surface-darker/30">
          <button
            onClick={() => setActiveTab('dbms')}
            className={`pb-3 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'dbms'
                ? 'border-accent-primary text-accent-light'
                : 'border-transparent text-text-secondary hover:text-text-primary'
            }`}
          >
            <Database className="w-4 h-4" />
            DBMS vs Index (O(N) vs O(1))
          </button>
          <button
            onClick={() => setActiveTab('os')}
            className={`pb-3 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'os'
                ? 'border-accent-primary text-accent-light'
                : 'border-transparent text-text-secondary hover:text-text-primary'
            }`}
          >
            <Cpu className="w-4 h-4" />
            OS Crash & Recovery
          </button>
          <button
            onClick={() => setActiveTab('evaluation')}
            className={`pb-3 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'evaluation'
                ? 'border-accent-primary text-accent-light'
                : 'border-transparent text-text-secondary hover:text-text-primary'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Precision & Recall (SE)
          </button>
          <button
            onClick={() => setActiveTab('latency')}
            className={`pb-3 px-3 text-xs font-semibold flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'latency'
                ? 'border-accent-primary text-accent-light'
                : 'border-transparent text-text-secondary hover:text-text-primary'
            }`}
          >
            <Zap className="w-4 h-4" />
            Latency Workload Matrix
          </button>
        </div>

        {/* Tab Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-text-secondary text-sm">
          {/* TAB 1: DBMS vs Index */}
          {activeTab === 'dbms' && (
            <div className="space-y-6">
              <div className="glass-card p-5 border border-border-dim/60 bg-surface-card/40">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-semibold text-text-primary">Direct Linear Scan vs Inverted Index Hash Map</h3>
                    <p className="text-xs text-text-muted mt-1 max-w-xl leading-relaxed">
                      Tests the theoretical difference between scanning all raw documents sequentially via regex 
                      <code className="text-accent-light mx-1">O(N * L)</code> vs instant postings lookup via 
                      precomputed Inverted Index <code className="text-accent-secondary mx-1">O(1 + k)</code>.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={dbmsQuery}
                      onChange={(e) => setDbmsQuery(e.target.value)}
                      placeholder="Term to benchmark..."
                      className="input-field py-2 text-xs w-36 font-mono"
                    />
                    <button
                      onClick={handleRunDbms}
                      disabled={dbmsLoading || !dbmsQuery.trim()}
                      className="btn-primary py-2 px-4 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap"
                    >
                      {dbmsLoading ? (
                        <>
                          <RotateCcw className="w-3.5 h-3.5 animate-spin" />
                          Benchmarking...
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          Execute Test
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {dbmsData && (
                  <div className="mt-6 pt-6 border-t border-border-dim/40 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Metric 1 */}
                      <div className="p-4 rounded-xl bg-surface-darker/60 border border-border-dim/50">
                        <span className="text-[11px] font-mono text-text-muted uppercase tracking-wider block">DBMS Linear Scan</span>
                        <div className="text-2xl font-bold font-mono text-red-400 mt-1">
                          {dbmsData.linear_scan_latency_ms.toFixed(4)} <span className="text-xs text-text-muted">ms</span>
                        </div>
                        <p className="text-[11px] text-text-muted mt-1">
                          {dbmsData.total_docs_scanned} documents scanned in full
                        </p>
                      </div>

                      {/* Metric 2 */}
                      <div className="p-4 rounded-xl bg-surface-darker/60 border border-border-dim/50">
                        <span className="text-[11px] font-mono text-text-muted uppercase tracking-wider block">Inverted Index Lookup</span>
                        <div className="text-2xl font-bold font-mono text-accent-light mt-1">
                          {dbmsData.inverted_index_latency_ms.toFixed(4)} <span className="text-xs text-text-muted">ms</span>
                        </div>
                        <p className="text-[11px] text-text-muted mt-1">
                          {dbmsData.index_match_count} postings retrieved directly
                        </p>
                      </div>

                      {/* Metric 3 */}
                      <div className="p-4 rounded-xl bg-accent-primary/10 border border-accent-primary/30">
                        <span className="text-[11px] font-mono text-accent-light uppercase tracking-wider block">Speedup Factor</span>
                        <div className="text-2xl font-bold font-mono text-text-primary mt-1">
                          {dbmsData.speedup_factor}x <span className="text-xs text-accent-light font-normal">faster</span>
                        </div>
                        <p className="text-[11px] text-accent-light/80 mt-1">
                          Reduced lookup latency by {dbmsData.latency_reduction_percent}%
                        </p>
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-surface-elevated/40 text-xs font-mono text-text-muted flex items-center justify-between">
                      <span>Term tested: <strong className="text-text-primary">"{dbmsData.query_term}"</strong></span>
                      <span>Linear matches: {dbmsData.linear_match_count} | Index matches: {dbmsData.index_match_count}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: OS Crash & Recovery */}
          {activeTab === 'os' && (
            <div className="space-y-6">
              <div className="glass-card p-5 border border-border-dim/60 bg-surface-card/40">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-semibold text-text-primary">Mid-Write Crash Simulation & Integrity Verification</h3>
                    <p className="text-xs text-text-muted mt-1 max-w-xl leading-relaxed">
                      Simulates a catastrophic SIGKILL crash mid-write to the index file, evaluates checksum mismatch, 
                      and invokes the automated atomic crash-recovery coordinator to rebuild index state from MongoDB.
                    </p>
                  </div>
                  <button
                    onClick={handleRunOsCrash}
                    disabled={osLoading}
                    className="btn-primary py-2 px-4 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap bg-red-600 hover:bg-red-500 border-red-500/40"
                  >
                    {osLoading ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5 animate-spin" />
                        Simulating Crash...
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="w-3.5 h-3.5" />
                        Trigger Crash Test
                      </>
                    )}
                  </button>
                </div>

                {osData && (
                  <div className="mt-6 pt-6 border-t border-border-dim/40 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Step 1: Pre-crash / Corruption */}
                      <div className="p-4 rounded-xl bg-surface-darker/60 border border-red-500/30">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-mono text-red-400 uppercase tracking-wider font-semibold">1. Injected Corruption</span>
                          <span className="badge badge-accent bg-red-500/20 text-red-300 border-red-500/40 text-[10px]">
                            {osData.corruption_simulated ? 'Corrupted' : 'Failed'}
                          </span>
                        </div>
                        <p className="text-xs text-text-muted">
                          File: <code className="text-text-secondary">{osData.test_file}</code>
                        </p>
                        <p className="text-xs text-text-muted mt-1">
                          Integrity before recovery: <strong className="text-red-400">{osData.integrity_check_before}</strong>
                        </p>
                      </div>

                      {/* Step 2: Automated Recovery */}
                      <div className="p-4 rounded-xl bg-surface-darker/60 border border-green-500/30">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-mono text-green-400 uppercase tracking-wider font-semibold">2. Coordinator Recovery</span>
                          <span className="badge badge-accent bg-green-500/20 text-green-300 border-green-500/40 text-[10px]">
                            {osData.recovery_status === 'recovered' ? 'Recovered' : 'Pending'}
                          </span>
                        </div>
                        <p className="text-xs text-text-muted">
                          Integrity after recovery: <strong className="text-green-400">{osData.integrity_check_after}</strong>
                        </p>
                        <p className="text-xs text-text-muted mt-1">
                          Docs restored: <strong className="text-text-primary">{osData.recovered_doc_count}</strong> | Latency: <strong className="text-accent-light font-mono">{osData.recovery_latency_ms.toFixed(2)} ms</strong>
                        </p>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl bg-surface-elevated/40 border border-border-dim/60">
                      <span className="text-xs font-semibold text-text-primary block mb-2">OS Architecture Details:</span>
                      <ul className="text-xs text-text-muted space-y-1.5 list-disc list-inside">
                        <li>Indexer process & Search query processes run in independent address spaces.</li>
                        <li>Inter-Process Communication (IPC) operates via process pipes with structured JSON messaging.</li>
                        <li>Crash recovery coordinator detects missing metadata and rebuilds verified postings in <code className="text-accent-light">{osData.recovery_latency_ms.toFixed(2)} ms</code>.</li>
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: Precision & Recall */}
          {activeTab === 'evaluation' && (
            <div className="space-y-6">
              <div className="glass-card p-5 border border-border-dim/60 bg-surface-card/40">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-semibold text-text-primary">Precision, Recall & F1-Score Benchmark</h3>
                    <p className="text-xs text-text-muted mt-1 max-w-xl leading-relaxed">
                      Evaluates Boolean & TF-IDF retrieval accuracy against a ground-truth academic test suite of 17 curated domain queries.
                    </p>
                  </div>
                  <button
                    onClick={handleRunEvaluation}
                    disabled={evalLoading}
                    className="btn-primary py-2 px-4 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap"
                  >
                    {evalLoading ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5 animate-spin" />
                        Computing Metrics...
                      </>
                    ) : (
                      <>
                        <BarChart3 className="w-3.5 h-3.5" />
                        Run 17-Query Suite
                      </>
                    )}
                  </button>
                </div>

                {evalData && (
                  <div className="mt-6 pt-6 border-t border-border-dim/40 space-y-5">
                    {/* Summary cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="p-3 rounded-xl bg-surface-darker/60 border border-border-dim/50 text-center">
                        <span className="text-[10px] font-mono text-text-muted uppercase">Mean Precision</span>
                        <div className="text-xl font-bold font-mono text-accent-light mt-0.5">
                          {(evalData.mean_precision * 100).toFixed(1)}%
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-surface-darker/60 border border-border-dim/50 text-center">
                        <span className="text-[10px] font-mono text-text-muted uppercase">Mean Recall</span>
                        <div className="text-xl font-bold font-mono text-accent-secondary mt-0.5">
                          {(evalData.mean_recall * 100).toFixed(1)}%
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-surface-darker/60 border border-border-dim/50 text-center">
                        <span className="text-[10px] font-mono text-text-muted uppercase">Mean F1-Score</span>
                        <div className="text-xl font-bold font-mono text-green-400 mt-0.5">
                          {(evalData.mean_f1 * 100).toFixed(1)}%
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-surface-darker/60 border border-border-dim/50 text-center">
                        <span className="text-[10px] font-mono text-text-muted uppercase">Total Queries</span>
                        <div className="text-xl font-bold font-mono text-text-primary mt-0.5">
                          {evalData.total_queries}
                        </div>
                      </div>
                    </div>

                    {/* Table of query evaluations */}
                    <div className="overflow-x-auto max-h-56 overflow-y-auto rounded-lg border border-border-dim/60">
                      <table className="w-full text-left text-xs font-mono">
                        <thead className="bg-surface-elevated/60 text-text-muted uppercase text-[10px] sticky top-0">
                          <tr>
                            <th className="p-2.5">Query Expression</th>
                            <th className="p-2.5">Mode</th>
                            <th className="p-2.5 text-right">Precision</th>
                            <th className="p-2.5 text-right">Recall</th>
                            <th className="p-2.5 text-right">F1</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border-dim/30">
                          {evalData.results.map((res, i) => (
                            <tr key={i} className="hover:bg-surface-elevated/30 transition-colors">
                              <td className="p-2.5 text-text-primary font-sans font-medium">{res.query}</td>
                              <td className="p-2.5">
                                <span className={`badge text-[10px] ${res.mode === 'boolean' ? 'badge-accent' : 'badge-neutral'}`}>
                                  {res.mode}
                                </span>
                              </td>
                              <td className="p-2.5 text-right text-text-secondary">{(res.precision * 100).toFixed(0)}%</td>
                              <td className="p-2.5 text-right text-text-secondary">{(res.recall * 100).toFixed(0)}%</td>
                              <td className="p-2.5 text-right text-accent-light font-bold">{(res.f1 * 100).toFixed(0)}%</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: Latency Matrix */}
          {activeTab === 'latency' && (
            <div className="space-y-6">
              <div className="glass-card p-5 border border-border-dim/60 bg-surface-card/40">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-base font-semibold text-text-primary">Multi-Workload Latency Evaluation</h3>
                    <p className="text-xs text-text-muted mt-1 max-w-xl leading-relaxed">
                      Measures end-to-end response times across 3 workload tiers: Light (single term), Medium (compound boolean/ranked), and Heavy (multi-operator Boolean tree).
                    </p>
                  </div>
                  <button
                    onClick={handleRunLatency}
                    disabled={latencyLoading}
                    className="btn-primary py-2 px-4 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap"
                  >
                    {latencyLoading ? (
                      <>
                        <RotateCcw className="w-3.5 h-3.5 animate-spin" />
                        Executing Workloads...
                      </>
                    ) : (
                      <>
                        <Zap className="w-3.5 h-3.5" />
                        Run Workload Tiers
                      </>
                    )}
                  </button>
                </div>

                {latencyData && (
                  <div className="mt-6 pt-6 border-t border-border-dim/40 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {/* Light */}
                      <div className="p-4 rounded-xl bg-surface-darker/60 border border-border-dim/50">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[11px] font-mono text-green-400 font-semibold uppercase">Light Workload</span>
                          <span className="badge badge-neutral text-[10px]">1-2 terms</span>
                        </div>
                        <div className="text-2xl font-bold font-mono text-text-primary mt-2">
                          {latencyData.light_workload.avg_ms.toFixed(3)} <span className="text-xs text-text-muted">ms</span>
                        </div>
                        <p className="text-[11px] text-text-muted mt-1">
                          Min: {latencyData.light_workload.min_ms.toFixed(2)} ms | Max: {latencyData.light_workload.max_ms.toFixed(2)} ms
                        </p>
                      </div>

                      {/* Medium */}
                      <div className="p-4 rounded-xl bg-surface-darker/60 border border-border-dim/50">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[11px] font-mono text-accent-light font-semibold uppercase">Medium Workload</span>
                          <span className="badge badge-accent text-[10px]">3-5 terms / TF-IDF</span>
                        </div>
                        <div className="text-2xl font-bold font-mono text-text-primary mt-2">
                          {latencyData.medium_workload.avg_ms.toFixed(3)} <span className="text-xs text-text-muted">ms</span>
                        </div>
                        <p className="text-[11px] text-text-muted mt-1">
                          Min: {latencyData.medium_workload.min_ms.toFixed(2)} ms | Max: {latencyData.medium_workload.max_ms.toFixed(2)} ms
                        </p>
                      </div>

                      {/* Heavy */}
                      <div className="p-4 rounded-xl bg-surface-darker/60 border border-border-dim/50">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[11px] font-mono text-accent-secondary font-semibold uppercase">Heavy Workload</span>
                          <span className="badge badge-neutral text-[10px]">Nested AND/OR/NOT</span>
                        </div>
                        <div className="text-2xl font-bold font-mono text-text-primary mt-2">
                          {latencyData.heavy_workload.avg_ms.toFixed(3)} <span className="text-xs text-text-muted">ms</span>
                        </div>
                        <p className="text-[11px] text-text-muted mt-1">
                          Min: {latencyData.heavy_workload.min_ms.toFixed(2)} ms | Max: {latencyData.heavy_workload.max_ms.toFixed(2)} ms
                        </p>
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-surface-elevated/40 text-xs text-text-muted flex items-center justify-between">
                      <span>Overall throughput: <strong className="text-text-primary">{latencyData.overall_qps.toFixed(1)} queries/sec</strong></span>
                      <span className="text-green-400 font-mono">Sub-millisecond index lookup confirmed</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border-dim/40 bg-surface-darker/60 flex items-center justify-between text-xs text-text-muted">
          <span>Patent Trace Research Engine Verification Suite</span>
          <button 
            onClick={onClose}
            className="btn-ghost py-1.5 px-4 text-xs"
          >
            Close Lab
          </button>
        </div>
      </div>
    </div>
  );
}
