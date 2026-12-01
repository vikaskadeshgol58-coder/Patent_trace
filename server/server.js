import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { PORT, FRONTEND_DIST, BASE_DIR } from './config.js';
import { DatabaseManager } from './db.js';
import { InvertedIndex, BooleanSearchEngine, TFIDFRanker } from './search.js';
import { OSProcessCoordinator } from './os.js';
import { SystemEvaluator } from './evaluations.js';

const app = express();
app.use(cors());
app.use(express.json());

// Initialize Engines
const db = new DatabaseManager();
const index = new InvertedIndex();
let booleanEngine = null;
let tfidfRanker = null;
let osCoordinator = null;
let patentsMap = new Map();

async function initEngines() {
  await db.connect();
  const allPatents = await db.getAllPatents();
  patentsMap = new Map(allPatents.map(p => [p.patent_id, p]));

  const loaded = index.loadFromDisk(allPatents);
  if (!loaded || index.allDocIds.size === 0) {
    console.log(`Building fresh inverted index for ${allPatents.length} patents...`);
    index.buildIndex(allPatents);
    index.saveToDisk();
  }

  booleanEngine = new BooleanSearchEngine(index);
  tfidfRanker = new TFIDFRanker(index, patentsMap);
  osCoordinator = new OSProcessCoordinator(db, index);

  console.log(`✓ MERN Engines Ready: ${index.allDocIds.size} docs, ${index.index.size} terms indexed.`);
}

// =========================================================================
// REST API ENDPOINTS
// =========================================================================

// 1. Health Endpoint
app.get('/api/health', async (req, res) => {
  const count = await db.count();
  res.json({
    status: 'HEALTHY',
    timestamp: Date.now(),
    stack: 'MERN (MongoDB, Express, React, Node.js)',
    engines: {
      engine1_dbms: {
        status: 'UP',
        engine_name: 'Engine 1 (DBMS)',
        total_patents: count,
        storage_type: db.useFallback ? 'Local Resilient Fallback' : 'MongoDB Cluster',
      },
      engine2_search: {
        status: 'UP',
        engine_name: 'Engine 2 (DSA & Discrete Math)',
        indexed_terms: index.index.size,
        indexed_documents: index.allDocIds.size,
      },
      engine3_os: {
        status: 'UP',
        engine_name: 'Engine 3 (OS Process Management)',
        mode: 'Resilient Multi-Worker Architecture',
      },
      engine4_web_se: {
        status: 'UP',
        engine_name: 'Engine 4 (SE & Web API)',
        framework: 'Express.js & React 19',
      },
    },
  });
});

// 2. Patents List with Pagination
app.get('/api/patents', async (req, res) => {
  const limit = parseInt(req.query.limit, 10) || 50;
  const offset = parseInt(req.query.offset, 10) || 0;
  const all = await db.getAllPatents();
  const slice = all.slice(offset, offset + limit);

  res.json({
    total: all.length,
    limit,
    offset,
    patents: slice,
  });
});

// 3. Single Patent Detail by ID
app.get('/api/patents/:id', async (req, res) => {
  const patent = await db.getPatentById(req.params.id);
  if (!patent) {
    return res.status(404).json({ error: `Patent ${req.params.id} not found` });
  }
  res.json(patent);
});

// 4. Boolean Search
app.post('/api/search/boolean', (req, res) => {
  const query = req.body.query || '';
  if (!query.trim()) {
    return res.status(400).json({ error: 'Query parameter cannot be empty' });
  }

  const t0 = performance.now();
  const docIds = booleanEngine.search(query);
  const latencyMs = performance.now() - t0;

  const hits = docIds.map(id => patentsMap.get(id)).filter(Boolean);

  res.json({
    query,
    mode: 'boolean',
    search_type: 'boolean',
    total_hits: hits.length,
    execution_time_ms: parseFloat(latencyMs.toFixed(3)),
    results: hits.map(p => ({
      ...p,
      score: 1.0,
      snippet: p.abstract ? `${p.abstract.substring(0, 180)}...` : '',
    })),
  });
});

// 5. TF-IDF Ranked Search
app.post('/api/search/tfidf', (req, res) => {
  const query = req.body.query || '';
  const topK = parseInt(req.body.top_k, 10) || 20;

  if (!query.trim()) {
    return res.status(400).json({ error: 'Query parameter cannot be empty' });
  }

  const t0 = performance.now();
  const hits = tfidfRanker.rank(query, topK);
  const latencyMs = performance.now() - t0;

  res.json({
    query,
    mode: 'tfidf',
    search_type: 'tfidf',
    total_hits: hits.length,
    execution_time_ms: parseFloat(latencyMs.toFixed(3)),
    results: hits,
  });
});

// 6. Direct DBMS Scan vs Inverted Index Benchmark
app.get('/api/benchmark/scan-vs-index', async (req, res) => {
  const term = req.query.term || 'solar';

  // 1. Measure Linear Scan O(N)
  const t0Linear = performance.now();
  const linearMatches = await db.directScanLike(term);
  const linearMs = performance.now() - t0Linear;

  // 2. Measure Inverted Index Lookup O(1)
  const t0Index = performance.now();
  const indexMatches = Array.from(index.lookup(term));
  const indexMs = performance.now() - t0Index;

  const speedup = linearMs / Math.max(indexMs, 0.0001);
  const reduction = Math.max(0, ((linearMs - indexMs) / Math.max(linearMs, 0.0001)) * 100);

  const totalScanned = await db.count();

  res.json({
    query_term: term,
    linear_scan_latency_ms: parseFloat(linearMs.toFixed(4)),
    inverted_index_latency_ms: parseFloat(indexMs.toFixed(4)),
    speedup_factor: parseFloat(speedup.toFixed(1)),
    latency_reduction_percent: parseFloat(reduction.toFixed(1)),
    total_docs_scanned: totalScanned,
    index_match_count: indexMatches.length,
    linear_match_count: linearMatches.length,
  });
});

// 7. Software Engineering Precision & Recall Evaluation
app.post('/api/evaluate/precision-recall', (req, res) => {
  const evaluation = SystemEvaluator.evaluatePrecisionRecall(booleanEngine, tfidfRanker);
  res.json(evaluation);
});

// 8. Multi-Workload Latency Evaluation
app.post('/api/evaluate/latency', (req, res) => {
  const latencyMetrics = SystemEvaluator.evaluateWorkloadLatency(tfidfRanker);
  res.json(latencyMetrics);
});

// 9. OS Controlled Crash Simulation & Recovery Test
app.post('/api/os/crash-test', async (req, res) => {
  const result = await osCoordinator.runCrashSimulationTest();
  res.json(result);
});

// 10. Rebuild Index
app.post('/api/index/rebuild', async (req, res) => {
  const allPatents = await db.getAllPatents();
  patentsMap = new Map(allPatents.map(p => [p.patent_id, p]));
  index.buildIndex(allPatents);
  index.saveToDisk();
  res.json({ status: 'INDEX_REBUILT', total_terms: index.index.size, total_docs: index.allDocIds.size });
});

// =========================================================================
// STATIC SERVING (React SPA in frontend/dist)
// =========================================================================
const staticDir = fs.existsSync(FRONTEND_DIST) ? FRONTEND_DIST : path.join(BASE_DIR, 'frontend');

app.use(express.static(staticDir));

app.get('/landing', (req, res) => {
  const rootLanding = path.join(BASE_DIR, 'index.html');
  if (fs.existsSync(rootLanding)) {
    return res.sendFile(rootLanding);
  }
  res.sendFile(path.join(staticDir, 'index.html'));
});

// Catch-all route to serve React index.html for client-side routing (Express 5 compatible)
app.use((req, res) => {
  res.sendFile(path.join(staticDir, 'index.html'));
});

// Exportable server starter
export async function startServer(port = PORT) {
  await initEngines();
  return new Promise((resolve) => {
    const server = app.listen(port, '0.0.0.0', () => {
      console.log('\n' + '='.repeat(70));
      console.log('      PATENT TRACE — MERN STACK PLATFORM (MONGODB, EXPRESS, REACT, NODE.JS)');
      console.log('='.repeat(70));
      console.log(`  --> Full Web UI:        http://127.0.0.1:${port}`);
      console.log(`  --> Standalone Landing: http://127.0.0.1:${port}/landing`);
      console.log(`  --> API Health Status:  http://127.0.0.1:${port}/api/health`);
      console.log(`  --> Boolean Search:     POST http://127.0.0.1:${port}/api/search/boolean`);
      console.log(`  --> TF-IDF Search:      POST http://127.0.0.1:${port}/api/search/tfidf`);
      console.log(`  --> Benchmarks:         GET  http://127.0.0.1:${port}/api/benchmark/scan-vs-index`);
      console.log('='.repeat(70) + '\n');
      resolve(server);
    });
  });
}

export { app, initEngines };

// Start Server if executed directly
if (process.argv[1] && process.argv[1].endsWith('server.js')) {
  startServer().catch(err => {
    console.error('Fatal startup error in MERN server:', err);
    process.exit(1);
  });
}
