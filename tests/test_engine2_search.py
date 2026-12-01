"""
Unit tests for Engine 2: Patent Search & Retrieval (DSA + Discrete Mathematics).
Verifies:
- Hash Map Inverted Index creation and posting lists
- Boolean Search set operations (AND = intersection, OR = union, NOT = difference)
- TF-IDF Relevance Ranking and Top-K sorting
- Direct scan vs. inverted index benchmark
"""

import unittest
from backend.shared.models import PatentRecord
from backend.engine2_search.inverted_index import InvertedIndex
from backend.engine2_search.boolean_search import BooleanSearchEngine
from backend.engine2_search.tfidf_ranker import TFIDFRanker
from backend.engine2_search.benchmark import RetrievalBenchmark


class TestEngine2Search(unittest.TestCase):
    """Test suite for Engine 2 (DSA + Discrete Mathematics)."""

    def setUp(self):
        self.index = InvertedIndex()
        self.doc1 = PatentRecord(
            patent_id="DOC1",
            title="Lithium-ion Battery Anode",
            abstract="High capacity battery anode using silicon nanoparticles.",
            description="Electrochemical energy storage with high cyclic stability."
        )
        self.doc2 = PatentRecord(
            patent_id="DOC2",
            title="Solar Photovoltaic Cell",
            abstract="Bifacial silicon solar cell for renewable energy generation.",
            description="High efficiency solar harvesting apparatus."
        )
        self.doc3 = PatentRecord(
            patent_id="DOC3",
            title="Hybrid Solar Battery System",
            abstract="Integrated solar photovoltaic panel with backup battery storage.",
            description="Combined energy generation and electrochemical battery storage."
        )
        self.docs = [self.doc1, self.doc2, self.doc3]
        self.index.build_index(self.docs)

    def test_inverted_index_posting_lists(self):
        """Test hash map term lookup and posting lists."""
        posting_battery = self.index.get_posting_list("battery")
        self.assertIn("DOC1", posting_battery)
        self.assertIn("DOC3", posting_battery)
        self.assertNotIn("DOC2", posting_battery)

        posting_solar = self.index.get_posting_list("solar")
        self.assertIn("DOC2", posting_solar)
        self.assertIn("DOC3", posting_solar)
        self.assertNotIn("DOC1", posting_solar)

    def test_boolean_and_intersection(self):
        """Test Boolean AND operator (Set Intersection)."""
        engine = BooleanSearchEngine(self.index)
        results = engine.search("solar AND battery")
        self.assertEqual(results, ["DOC3"])

    def test_boolean_or_union(self):
        """Test Boolean OR operator (Set Union)."""
        engine = BooleanSearchEngine(self.index)
        results = engine.search("battery OR solar")
        self.assertEqual(results, ["DOC1", "DOC2", "DOC3"])

    def test_boolean_not_difference(self):
        """Test Boolean NOT operator (Set Difference / Exclusion)."""
        engine = BooleanSearchEngine(self.index)
        results = engine.search("solar NOT battery")
        self.assertEqual(results, ["DOC2"])

    def test_tfidf_ranking(self):
        """Test TF-IDF scoring and Top-K ordering."""
        ranker = TFIDFRanker(self.index)
        results = ranker.rank("silicon battery", top_k=2)

        self.assertGreater(len(results), 0)
        # Verify descending order of relevance score
        scores = [item[1] for item in results]
        self.assertEqual(scores, sorted(scores, reverse=True))

    def test_retrieval_benchmark(self):
        """Test benchmark comparison between linear scan and inverted index lookup."""
        bench = RetrievalBenchmark.compare("solar", self.docs, self.index)
        self.assertIn("direct_scan", bench)
        self.assertIn("inverted_index", bench)
        self.assertIn("speedup_factor", bench)
        self.assertEqual(bench["direct_scan"]["hits_count"], bench["inverted_index"]["hits_count"])


if __name__ == "__main__":
    unittest.main()
