"""
Engine 2 (DSA + Discrete Mathematics): Inverted Index Data Structure.
Uses Python Hash Maps (dictionaries) and posting lists for O(1) term lookup.
Supports persistent storage and fast reload.
"""

import json
import logging
from pathlib import Path
from typing import Dict, List, Set, Optional, Any
from backend.shared.models import PatentRecord
from backend.shared.text_utils import TextProcessor
from backend.shared.config import INVERTED_INDEX_FILE, CORPUS_STATS_FILE

logger = logging.getLogger(__name__)


class InvertedIndex:
    """
    Hash Map-based Inverted Index mapping normalized terms to document posting lists.
    Also tracks term frequencies per document and document lengths for TF-IDF ranking.
    """

    def __init__(self):
        # Hash Map: term -> sorted list of unique patent IDs
        self.index: Dict[str, List[str]] = {}
        # Term frequencies: patent_id -> {term: frequency}
        self.term_freqs: Dict[str, Dict[str, int]] = {}
        # Document total token lengths: patent_id -> total_tokens
        self.doc_lengths: Dict[str, int] = {}
        # Set of all indexed patent IDs
        self.all_doc_ids: Set[str] = set()

    def build_index(self, documents: List[PatentRecord]) -> int:
        """
        Builds the inverted index from a collection of patent records.
        Returns the number of documents indexed.
        """
        self.clear()

        for doc in documents:
            self.index_document(doc)

        logger.info(f"Built inverted index with {len(self.all_doc_ids)} docs and {len(self.index)} unique terms.")
        return len(self.all_doc_ids)

    def index_document(self, doc: PatentRecord) -> None:
        """Indexes a single patent document."""
        pid = doc.patent_id
        self.all_doc_ids.add(pid)

        # Combine title, abstract, and description for full coverage
        combined_text = f"{doc.title} {doc.abstract} {doc.description}"
        tokens = TextProcessor.tokenize(combined_text)

        self.doc_lengths[pid] = max(len(tokens), 1)
        freq_map: Dict[str, int] = {}

        for token in tokens:
            freq_map[token] = freq_map.get(token, 0) + 1

        self.term_freqs[pid] = freq_map

        for term in freq_map.keys():
            if term not in self.index:
                self.index[term] = []
            if pid not in self.index[term]:
                self.index[term].append(pid)

        # Keep posting lists sorted by document ID for efficient set intersection
        for term in freq_map.keys():
            self.index[term].sort()

    def get_posting_list(self, term: str) -> List[str]:
        """Returns the posting list of patent IDs for a given term."""
        norm_term = term.lower().strip()
        return self.index.get(norm_term, [])

    def get_document_frequency(self, term: str) -> int:
        """Returns the number of documents containing the term (DF)."""
        return len(self.get_posting_list(term))

    def get_term_frequency(self, term: str, doc_id: str) -> int:
        """Returns the raw occurrence count of a term in a document (TF)."""
        norm_term = term.lower().strip()
        return self.term_freqs.get(doc_id, {}).get(norm_term, 0)

    def clear(self) -> None:
        """Resets the in-memory index."""
        self.index.clear()
        self.term_freqs.clear()
        self.doc_lengths.clear()
        self.all_doc_ids.clear()

    # --- Index Persistence Operations ---
    def save_to_disk(
        self,
        index_path: Path = INVERTED_INDEX_FILE,
        stats_path: Path = CORPUS_STATS_FILE
    ) -> bool:
        """Persists the inverted index and corpus statistics to disk."""
        try:
            index_path.parent.mkdir(parents=True, exist_ok=True)
            stats_path.parent.mkdir(parents=True, exist_ok=True)

            with open(index_path, "w", encoding="utf-8") as f:
                json.dump(self.index, f, indent=2)

            stats = {
                "total_documents": len(self.all_doc_ids),
                "vocabulary_size": len(self.index),
                "all_doc_ids": sorted(list(self.all_doc_ids)),
                "doc_lengths": self.doc_lengths,
                "term_freqs": self.term_freqs
            }
            with open(stats_path, "w", encoding="utf-8") as f:
                json.dump(stats, f, indent=2)

            return True
        except Exception as e:
            logger.error(f"Failed to persist index: {e}")
            return False

    def load_from_disk(
        self,
        index_path: Path = INVERTED_INDEX_FILE,
        stats_path: Path = CORPUS_STATS_FILE
    ) -> bool:
        """Reloads the inverted index and corpus statistics from disk."""
        if not index_path.exists() or not stats_path.exists():
            return False

        try:
            with open(index_path, "r", encoding="utf-8") as f:
                self.index = json.load(f)

            with open(stats_path, "r", encoding="utf-8") as f:
                stats = json.load(f)
                self.all_doc_ids = set(stats.get("all_doc_ids", []))
                self.doc_lengths = stats.get("doc_lengths", {})
                self.term_freqs = stats.get("term_freqs", {})

            return True
        except Exception as e:
            logger.error(f"Failed to reload index from disk: {e}")
            return False

    def get_stats(self) -> Dict[str, Any]:
        """Returns vocabulary and posting list statistics."""
        return {
            "total_documents": len(self.all_doc_ids),
            "vocabulary_size": len(self.index),
            "avg_doc_length": round(sum(self.doc_lengths.values()) / max(len(self.doc_lengths), 1), 2)
        }
