import fs from 'fs';
import path from 'path';
import { INVERTED_INDEX_FILE, INDEX_DIR } from './config.js';

export function tokenize(text) {
  if (!text) return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .map(t => t.trim())
    .filter(t => t.length > 1);
}

export class InvertedIndex {
  constructor() {
    this.index = new Map(); // term -> Set of patent_ids
    this.allDocIds = new Set();
    this.docTokens = new Map(); // doc_id -> list of tokens
  }

  buildIndex(patents) {
    this.index.clear();
    this.allDocIds.clear();
    this.docTokens.clear();

    for (const p of patents) {
      const docId = p.patent_id;
      this.allDocIds.add(docId);

      const content = `${p.title || ''} ${p.abstract || ''} ${p.description || ''} ${(p.claims || []).join(' ')}`;
      const tokens = tokenize(content);
      this.docTokens.set(docId, tokens);

      const uniqueTokens = new Set(tokens);
      for (const token of uniqueTokens) {
        if (!this.index.has(token)) {
          this.index.set(token, new Set());
        }
        this.index.get(token).add(docId);
      }
    }
  }

  saveToDisk() {
    if (!fs.existsSync(INDEX_DIR)) {
      fs.mkdirSync(INDEX_DIR, { recursive: true });
    }
    const serialized = {};
    for (const [term, set] of this.index.entries()) {
      serialized[term] = Array.from(set);
    }
    fs.writeFileSync(INVERTED_INDEX_FILE, JSON.stringify(serialized, null, 2), 'utf-8');
  }

  loadFromDisk(patents = []) {
    if (!fs.existsSync(INVERTED_INDEX_FILE)) return false;
    try {
      const raw = fs.readFileSync(INVERTED_INDEX_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      this.index.clear();
      this.allDocIds.clear();

      for (const [term, list] of Object.entries(parsed)) {
        this.index.set(term, new Set(list));
        for (const id of list) this.allDocIds.add(id);
      }

      // Rebuild doc tokens from passed patents for TF-IDF
      for (const p of patents) {
        const content = `${p.title || ''} ${p.abstract || ''} ${p.description || ''} ${(p.claims || []).join(' ')}`;
        this.docTokens.set(p.patent_id, tokenize(content));
        this.allDocIds.add(p.patent_id);
      }
      return this.index.size > 0;
    } catch (err) {
      console.warn('Could not load inverted index from disk:', err.message);
      return false;
    }
  }

  lookup(term) {
    const clean = term.toLowerCase().trim();
    return this.index.get(clean) || new Set();
  }
}

/**
 * Discrete Mathematics: Boolean Search Engine using Set Operations
 * Shunting-Yard Infix -> Postfix Parser + Set Evaluation
 */
export class BooleanSearchEngine {
  constructor(invertedIndex) {
    this.index = invertedIndex;
  }

  search(queryStr) {
    const tokens = this.tokenizeQuery(queryStr);
    if (tokens.length === 0) return [];

    const postfix = this.shuntingYard(tokens);
    const resultDocIds = this.evaluatePostfix(postfix);
    return Array.from(resultDocIds);
  }

  tokenizeQuery(q) {
    return q
      .replace(/\(/g, ' ( ')
      .replace(/\)/g, ' ) ')
      .trim()
      .split(/\s+/)
      .filter(t => t.length > 0);
  }

  shuntingYard(tokens) {
    const precedence = { NOT: 3, AND: 2, OR: 1 };
    const output = [];
    const ops = [];

    for (const t of tokens) {
      const upper = t.toUpperCase();
      if (upper === 'AND' || upper === 'OR' || upper === 'NOT') {
        while (
          ops.length > 0 &&
          ops[ops.length - 1] !== '(' &&
          precedence[ops[ops.length - 1]] >= precedence[upper]
        ) {
          output.push(ops.pop());
        }
        ops.push(upper);
      } else if (t === '(') {
        ops.push('(');
      } else if (t === ')') {
        while (ops.length > 0 && ops[ops.length - 1] !== '(') {
          output.push(ops.pop());
        }
        if (ops.length > 0 && ops[ops.length - 1] === '(') {
          ops.pop();
        }
      } else {
        output.push(t.toLowerCase());
      }
    }

    while (ops.length > 0) {
      output.push(ops.pop());
    }
    return output;
  }

  evaluatePostfix(postfix) {
    const stack = [];

    for (const token of postfix) {
      if (token === 'AND') {
        const right = stack.pop() || new Set();
        const left = stack.pop() || new Set();
        // Set Intersection (A ∩ B)
        const res = new Set([...left].filter(x => right.has(x)));
        stack.push(res);
      } else if (token === 'OR') {
        const right = stack.pop() || new Set();
        const left = stack.pop() || new Set();
        // Set Union (A ∪ B)
        const res = new Set([...left, ...right]);
        stack.push(res);
      } else if (token === 'NOT') {
        const operand = stack.pop() || new Set();
        // Set Difference / Exclusion (Universe \ A)
        const res = new Set([...this.index.allDocIds].filter(x => !operand.has(x)));
        stack.push(res);
      } else {
        const postings = this.index.lookup(token);
        stack.push(new Set(postings));
      }
    }

    return stack.pop() || new Set();
  }
}

/**
 * DSA: Vector Space Model TF-IDF Relevance Ranking
 */
export class TFIDFRanker {
  constructor(invertedIndex, patentsMap) {
    this.index = invertedIndex;
    this.patents = patentsMap; // Map of patent_id -> patent doc
  }

  rank(queryStr, topK = 20) {
    const queryTerms = tokenize(queryStr);
    if (queryTerms.length === 0) return [];

    const N = this.index.allDocIds.size || 1;
    const scores = new Map();

    for (const term of queryTerms) {
      const postings = this.index.lookup(term);
      if (postings.size === 0) continue;

      // Smooth IDF
      const idf = Math.log((N + 1) / (postings.size + 1)) + 1.0;

      for (const docId of postings) {
        const tokens = this.index.docTokens.get(docId) || [];
        const termFreq = tokens.filter(t => t === term).length;
        const tf = tokens.length > 0 ? termFreq / tokens.length : 0;
        const tfidf = tf * idf;

        scores.set(docId, (scores.get(docId) || 0) + tfidf);
      }
    }

    // Sort by descending score
    const ranked = Array.from(scores.entries())
      .map(([patent_id, score]) => ({
        patent_id,
        score: parseFloat(score.toFixed(4)),
        ...this.patents.get(patent_id),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);

    // Attach verbatim snippet with matched terms
    return ranked.map(doc => ({
      ...doc,
      snippet: this.extractSnippet(doc, queryTerms),
    }));
  }

  extractSnippet(doc, queryTerms) {
    const fullText = `${doc.abstract || ''} ${doc.description || ''}`;
    if (!fullText) return '';

    const lower = fullText.toLowerCase();
    for (const term of queryTerms) {
      const idx = lower.indexOf(term.toLowerCase());
      if (idx !== -1) {
        const start = Math.max(0, idx - 60);
        const end = Math.min(fullText.length, idx + term.length + 120);
        const prefix = start > 0 ? '...' : '';
        const suffix = end < fullText.length ? '...' : '';
        return `${prefix}${fullText.substring(start, end).trim()}${suffix}`;
      }
    }

    return fullText.length > 180 ? `${fullText.substring(0, 180)}...` : fullText;
  }
}
