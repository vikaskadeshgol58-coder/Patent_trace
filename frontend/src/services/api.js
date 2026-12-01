/**
 * Patent Trace API Service Layer
 * Connects frontend views to Engine 1 (DBMS), Engine 2 (Search),
 * Engine 3 (OS), and Engine 4 (Evaluations).
 */

const BASE_URL = '';

async function request(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const res = await fetch(url, config);
    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.error || `HTTP error ${res.status}: ${res.statusText}`);
    }
    return await res.json();
  } catch (err) {
    console.error(`API Error on ${endpoint}:`, err);
    throw err;
  }
}

export const searchApi = {
  /**
   * Free-text TF-IDF relevance-ranked search.
   */
  async searchTfidf(query, topK = 20) {
    return request('/api/search/tfidf', {
      method: 'POST',
      body: JSON.stringify({ query, top_k: topK }),
    });
  },

  /**
   * Discrete Mathematics Boolean search (AND, OR, NOT).
   */
  async searchBoolean(query) {
    return request('/api/search/boolean', {
      method: 'POST',
      body: JSON.stringify({ query }),
    });
  },

  /**
   * Fetch paginated patent records from MongoDB.
   */
  async getPatents(limit = 50, offset = 0) {
    return request(`/api/patents?limit=${limit}&offset=${offset}`);
  },

  /**
   * Fetch single patent document by patent_id.
   */
  async getPatentById(patentId) {
    return request(`/api/patents/${encodeURIComponent(patentId)}`);
  },

  /**
   * System health status across all 4 engines.
   */
  async getHealth() {
    return request('/api/health');
  },

  /**
   * DBMS linear scan vs Inverted Index hash map benchmark.
   */
  async getScanVsIndexBenchmark(term = 'solar') {
    return request(`/api/benchmark/scan-vs-index?term=${encodeURIComponent(term)}`);
  },

  /**
   * Run Software Engineering Precision & Recall evaluation over 17 benchmark queries.
   */
  async evaluatePrecisionRecall() {
    return request('/api/evaluate/precision-recall', { method: 'POST' });
  },

  /**
   * Run multi-workload API latency evaluation.
   */
  async evaluateLatency() {
    return request('/api/evaluate/latency', { method: 'POST' });
  },

  /**
   * Trigger OS mid-write crash simulation and integrity recovery test.
   */
  async runCrashTest() {
    return request('/api/os/crash-test', { method: 'POST' });
  },
};

// Convenience named exports
export const searchTfidf = searchApi.searchTfidf;
export const searchBoolean = searchApi.searchBoolean;
export const getPatents = searchApi.getPatents;
export const getPatentById = searchApi.getPatentById;
export const getHealth = searchApi.getHealth;
export const fetchScanVsIndexBenchmark = searchApi.getScanVsIndexBenchmark;
export const evaluatePrecisionRecall = searchApi.evaluatePrecisionRecall;
export const evaluateLatency = searchApi.evaluateLatency;
export const runCrashTest = searchApi.runCrashTest;

