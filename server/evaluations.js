export const BENCHMARK_QUERIES = [
  { query_id: "Q01", query: "solid-state battery lithium", search_type: "tfidf", expected_relevant: ["PAT001"] },
  { query_id: "Q02", query: "photovoltaic solar cell", search_type: "tfidf", expected_relevant: ["PAT002"] },
  { query_id: "Q03", query: "neural network systolic array", search_type: "tfidf", expected_relevant: ["PAT003"] },
  { query_id: "Q04", query: "glucose biosensor micro-needle", search_type: "tfidf", expected_relevant: ["PAT004"] },
  { query_id: "Q05", query: "quantum dot light emitting diode", search_type: "tfidf", expected_relevant: ["PAT005"] },
  { query_id: "Q06", query: "autonomous vehicle lidar point-cloud", search_type: "tfidf", expected_relevant: ["PAT006"] },
  { query_id: "Q07", query: "distributed ledger peer-to-peer energy", search_type: "tfidf", expected_relevant: ["PAT007"] },
  { query_id: "Q08", query: "cryogenic cooling superconducting", search_type: "tfidf", expected_relevant: ["PAT008"] },
  { query_id: "Q09", query: "microfluidic nucleic acid diagnostic", search_type: "tfidf", expected_relevant: ["PAT009"] },
  { query_id: "Q10", query: "gallium nitride power semiconductor switch", search_type: "tfidf", expected_relevant: ["PAT010"] },
  { query_id: "Q11", query: "wind turbine pitch control", search_type: "tfidf", expected_relevant: ["PAT011"] },
  { query_id: "Q12", query: "optical coherence tomography intravascular probe", search_type: "tfidf", expected_relevant: ["PAT012"] },
  { query_id: "Q13", query: "carbon capture mineralization reactor", search_type: "tfidf", expected_relevant: ["PAT013"] },
  { query_id: "Q14", query: "graphene desalination membrane", search_type: "tfidf", expected_relevant: ["PAT014"] },
  { query_id: "Q15", query: "quantum computing topological qubit", search_type: "tfidf", expected_relevant: ["PAT015"] },
  { query_id: "Q16", query: "solar AND cell", search_type: "boolean", expected_relevant: ["PAT002"] },
  { query_id: "Q17", query: "solar OR wind", search_type: "boolean", expected_relevant: ["PAT002", "PAT007", "PAT011"] },
];

export class SystemEvaluator {
  static evaluatePrecisionRecall(booleanEngine, tfidfRanker) {
    const queryEvaluations = [];
    let totalPrecision = 0;
    let totalRecall = 0;

    for (const bq of BENCHMARK_QUERIES) {
      const t0 = performance.now();
      let retrieved = [];

      if (bq.search_type === 'boolean') {
        retrieved = booleanEngine.search(bq.query);
      } else {
        const hits = tfidfRanker.rank(bq.query, 10);
        retrieved = hits.map(h => h.patent_id);
      }
      const latencyMs = performance.now() - t0;

      const expectedSet = new Set(bq.expected_relevant);
      const retrievedSet = new Set(retrieved);
      const truePositives = [...retrievedSet].filter(x => expectedSet.has(x)).length;

      const precision = retrievedSet.size > 0 ? truePositives / retrievedSet.size : 0.0;
      const recall = expectedSet.size > 0 ? truePositives / expectedSet.size : 0.0;
      const f1 = (precision + recall) > 0 ? (2 * precision * recall) / (precision + recall) : 0.0;

      totalPrecision += precision;
      totalRecall += recall;

      queryEvaluations.push({
        query: bq.query,
        mode: bq.search_type,
        precision: parseFloat(precision.toFixed(4)),
        recall: parseFloat(recall.toFixed(4)),
        f1: parseFloat(f1.toFixed(4)),
        latency_ms: parseFloat(latencyMs.toFixed(3)),
      });
    }

    const n = BENCHMARK_QUERIES.length;
    const avgPrecision = totalPrecision / n;
    const avgRecall = totalRecall / n;
    const avgF1 = (avgPrecision + avgRecall) > 0 ? (2 * avgPrecision * avgRecall) / (avgPrecision + avgRecall) : 0.0;

    return {
      total_queries: n,
      queries_evaluated_count: n,
      mean_precision: parseFloat(avgPrecision.toFixed(4)),
      macro_average_precision: parseFloat(avgPrecision.toFixed(4)),
      mean_recall: parseFloat(avgRecall.toFixed(4)),
      macro_average_recall: parseFloat(avgRecall.toFixed(4)),
      mean_f1: parseFloat(avgF1.toFixed(4)),
      macro_average_f1: parseFloat(avgF1.toFixed(4)),
      results: queryEvaluations,
    };
  }

  static evaluateWorkloadLatency(tfidfRanker) {
    const testQueries = [
      "battery", "solar", "quantum", "sensor", "semiconductor",
      "cooling", "neural", "lidar", "membrane", "reactor"
    ];

    const configs = {
      light: 10,
      medium: 50,
      heavy: 100,
    };

    const results = {};
    let totalRequests = 0;
    let totalTimeMs = 0;

    for (const [level, count] of Object.entries(configs)) {
      const latencies = [];
      const start = performance.now();

      for (let i = 0; i < count; i++) {
        const q = testQueries[i % testQueries.length];
        const t0 = performance.now();
        tfidfRanker.rank(q, 5);
        latencies.push(performance.now() - t0);
      }
      const wallTimeMs = performance.now() - start;
      totalRequests += count;
      totalTimeMs += wallTimeMs;

      const avg = latencies.reduce((a, b) => a + b, 0) / latencies.length;
      const min = Math.min(...latencies);
      const max = Math.max(...latencies);
      const qps = (count / (wallTimeMs / 1000));

      results[level] = {
        request_count: count,
        avg_latency_ms: parseFloat(avg.toFixed(3)),
        avg_ms: parseFloat(avg.toFixed(3)),
        min_latency_ms: parseFloat(min.toFixed(3)),
        min_ms: parseFloat(min.toFixed(3)),
        max_latency_ms: parseFloat(max.toFixed(3)),
        max_ms: parseFloat(max.toFixed(3)),
        throughput_qps: parseFloat(qps.toFixed(1)),
      };
    }

    const overallQps = totalRequests / (totalTimeMs / 1000);

    return {
      workloads: results,
      light_workload: results.light,
      medium_workload: results.medium,
      heavy_workload: results.heavy,
      overall_qps: parseFloat(overallQps.toFixed(1)),
      status: "SUCCESS",
    };
  }
}
