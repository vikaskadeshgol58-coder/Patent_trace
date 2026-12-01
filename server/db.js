import fs from 'fs';
import { MongoClient } from 'mongodb';
import { MONGODB_URI, MONGODB_DB_NAME, MONGODB_COLLECTION, FALLBACK_DB_FILE } from './config.js';

export class DatabaseManager {
  constructor() {
    this.client = null;
    this.db = null;
    this.collection = null;
    this.useFallback = false;
    this.fallbackData = new Map();
  }

  async connect() {
    try {
      this.client = new MongoClient(MONGODB_URI, {
        serverSelectionTimeoutMS: 800,
        connectTimeoutMS: 800,
      });
      await this.client.connect();
      this.db = this.client.db(MONGODB_DB_NAME);
      this.collection = this.db.collection(MONGODB_COLLECTION);
      this.useFallback = false;
      console.log('✓ Connected to live MongoDB at', MONGODB_URI);
    } catch (err) {
      this.useFallback = true;
      console.warn(`[WARN] MongoDB not reachable at ${MONGODB_URI}. Using resilient local store.`);
      this.loadFallback();
    }
  }

  loadFallback() {
    try {
      if (fs.existsSync(FALLBACK_DB_FILE)) {
        const raw = fs.readFileSync(FALLBACK_DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        this.fallbackData.clear();
        for (const [id, doc] of Object.entries(parsed)) {
          this.fallbackData.set(id, doc);
        }
      }
    } catch (err) {
      console.error('Failed to load local fallback data:', err);
    }
  }

  async getAllPatents() {
    if (!this.useFallback && this.collection) {
      try {
        const docs = await this.collection.find({}).toArray();
        return docs.map(({ _id, ...rest }) => rest);
      } catch (err) {
        console.warn('MongoDB query failed, falling back to local store:', err.message);
      }
    }
    return Array.from(this.fallbackData.values());
  }

  async getPatentById(id) {
    if (!this.useFallback && this.collection) {
      try {
        const doc = await this.collection.findOne({ patent_id: id });
        if (doc) {
          const { _id, ...rest } = doc;
          return rest;
        }
        return null;
      } catch (err) {
        console.warn('MongoDB query failed, using fallback:', err.message);
      }
    }
    return this.fallbackData.get(id) || null;
  }

  async insertPatent(patent) {
    if (!patent || !patent.patent_id) {
      throw new Error('Invalid patent document: missing patent_id');
    }
    if (!this.useFallback && this.collection) {
      try {
        await this.collection.updateOne(
          { patent_id: patent.patent_id },
          { $set: patent },
          { upsert: true }
        );
      } catch (err) {
        console.warn('MongoDB insert failed, using fallback:', err.message);
      }
    }
    this.fallbackData.set(patent.patent_id, patent);
    return patent;
  }

  async count() {
    if (!this.useFallback && this.collection) {
      try {
        return await this.collection.countDocuments();
      } catch (err) {}
    }
    return this.fallbackData.size;
  }

  /**
   * Direct Linear Scan O(N * L) with regex across raw documents for benchmark comparison.
   */
  async directScanLike(term) {
    const all = await this.getAllPatents();
    const cleanTerm = term.toLowerCase().trim();
    if (!cleanTerm) return [];

    const matches = [];
    for (const doc of all) {
      const text = `${doc.title || ''} ${doc.abstract || ''} ${doc.description || ''} ${(doc.claims || []).join(' ')}`.toLowerCase();
      if (text.includes(cleanTerm)) {
        matches.push(doc.patent_id);
      }
    }
    return matches;
  }
}
