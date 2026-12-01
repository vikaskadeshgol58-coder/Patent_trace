"""
Shared data models for Patent Trace.
"""

from dataclasses import dataclass, field, asdict
from typing import List, Optional, Dict, Any


@dataclass
class PatentRecord:
    """Canonical model for a single patent document."""
    patent_id: str
    title: str
    abstract: str
    description: str = ""
    applicant: Optional[str] = None
    inventors: List[str] = field(default_factory=list)
    publication_date: Optional[str] = None
    source_url: Optional[str] = None

    def to_dict(self) -> Dict[str, Any]:
        return {
            "patent_id": self.patent_id,
            "title": self.title,
            "abstract": self.abstract,
            "description": self.description,
            "applicant": self.applicant,
            "inventors": self.inventors,
            "publication_date": self.publication_date,
            "source_url": self.source_url
        }

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "PatentRecord":
        inv = data.get("inventors", [])
        if isinstance(inv, str):
            inv = [i.strip() for i in inv.replace(";", ",").split(",") if i.strip()]
        elif not isinstance(inv, list):
            inv = []

        return cls(
            patent_id=str(data.get("patent_id", "")).strip(),
            title=str(data.get("title", "")).strip(),
            abstract=str(data.get("abstract", "")).strip(),
            description=str(data.get("description", "")).strip(),
            applicant=str(data.get("applicant", "")).strip() or None,
            inventors=inv,
            publication_date=str(data.get("publication_date", "")).strip() or None,
            source_url=str(data.get("source_url", "")).strip() or None
        )


@dataclass
class SearchResultItem:
    """Result item returned to the search interface."""
    patent_id: str
    title: str
    abstract: str
    score: float = 0.0
    matched_terms: List[str] = field(default_factory=list)
    snippet: str = ""
    source_url: Optional[str] = None
    applicant: Optional[str] = None
    publication_date: Optional[str] = None

    def to_dict(self) -> Dict[str, Any]:
        return {
            "patent_id": self.patent_id,
            "title": self.title,
            "abstract": self.abstract,
            "score": round(self.score, 4),
            "matched_terms": self.matched_terms,
            "snippet": self.snippet,
            "source_url": self.source_url,
            "applicant": self.applicant,
            "publication_date": self.publication_date
        }


@dataclass
class SearchResponse:
    """Standardized response from search queries."""
    query: str
    search_type: str  # "boolean" or "tfidf"
    total_hits: int
    execution_time_ms: float
    results: List[SearchResultItem] = field(default_factory=list)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "query": self.query,
            "search_type": self.search_type,
            "total_hits": self.total_hits,
            "execution_time_ms": round(self.execution_time_ms, 3),
            "results": [r.to_dict() for r in self.results]
        }
