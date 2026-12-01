"""
Engine 2 (DSA + Discrete Mathematics): TF-IDF Relevance Ranking.
Calculates Term Frequency (TF) and Inverse Document Frequency (IDF)
to score and rank candidate patent documents.
"""

import math
from typing import List, Tuple, Dict, Optional
from backend.engine2_search.inverted_index import InvertedIndex
from backend.shared.text_utils import TextProcessor


class TFIDFRanker:
    """
    Ranks patent documents by relevance for free-text search queries.
    Uses vector space model weighting and returns Top-K sorted results.
    """

    def __init__(self, index: InvertedIndex):
        self.index = index

    def calculate_idf(self, term: str) -> float:
        """
        Calculates Inverse Document Frequency with smoothing:
        IDF(t) = ln((N + 1) / (DF(t) + 1)) + 1.0
        """
        N = max(len(self.index.all_doc_ids), 1)
        df = self.index.get_document_frequency(term)
        return math.log((N + 1.0) / (df + 1.0)) + 1.0

    def calculate_tf(self, term: str, doc_id: str) -> float:
        """
        Calculates normalized Term Frequency:
        TF(t, d) = freq(t, d) / total_tokens(d)
        """
        raw_freq = self.index.get_term_frequency(term, doc_id)
        if raw_freq == 0:
            return 0.0
        doc_len = self.index.doc_lengths.get(doc_id, 1)
        return raw_freq / float(doc_len)

    def rank(
        self,
        query_string: str,
        top_k: Optional[int] = None
    ) -> List[Tuple[str, float, List[str]]]:
        """
        Computes TF-IDF scores for documents matching any query term.
        Returns:
            List of tuples: (patent_id, relevance_score, matched_query_terms)
            sorted in descending order of relevance.
        """
        tokens = TextProcessor.tokenize(query_string)
        if not tokens or not self.index.all_doc_ids:
            return []

        # Find candidate documents containing at least one query term
        candidate_docs: Dict[str, float] = {}
        matched_terms_map: Dict[str, List[str]] = {}

        for token in set(tokens):
            posting = self.index.get_posting_list(token)
            if not posting:
                continue

            idf = self.calculate_idf(token)

            for doc_id in posting:
                tf = self.calculate_tf(token, doc_id)
                tf_idf = tf * idf

                candidate_docs[doc_id] = candidate_docs.get(doc_id, 0.0) + tf_idf
                if doc_id not in matched_terms_map:
                    matched_terms_map[doc_id] = []
                matched_terms_map[doc_id].append(token)

        # Sort candidate documents in descending order of score
        ranked_results = sorted(
            [
                (doc_id, score, matched_terms_map[doc_id])
                for doc_id, score in candidate_docs.items()
            ],
            key=lambda item: item[1],
            reverse=True
        )

        if top_k is not None and top_k > 0:
            return ranked_results[:top_k]

        return ranked_results
