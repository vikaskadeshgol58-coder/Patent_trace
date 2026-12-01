"""
Engine 1 (DBMS): Patent record validation and duplicate detection.
"""

from typing import Dict, Any, List, Tuple, Set


class PatentValidator:
    """Validates patent documents and schema compliance."""

    REQUIRED_FIELDS = ("patent_id", "title", "abstract")

    @classmethod
    def validate_record(cls, record: Dict[str, Any], seen_ids: Set[str]) -> Tuple[bool, List[str]]:
        """
        Validates an individual patent document.
        Returns: (is_valid: bool, errors: List[str])
        """
        errors: List[str] = []

        if not isinstance(record, dict):
            return False, ["Record must be a key-value dictionary."]

        # Check required fields
        for field in cls.REQUIRED_FIELDS:
            val = record.get(field)
            if val is None or not str(val).strip():
                errors.append(f"Missing or empty required field: '{field}'")

        # Check patent_id format & uniqueness
        pid = str(record.get("patent_id", "")).strip()
        if pid:
            if pid in seen_ids:
                errors.append(f"Duplicate patent identifier detected: '{pid}'")
            else:
                seen_ids.add(pid)

        # Check data types
        title = record.get("title")
        if title is not None and not isinstance(title, str):
            errors.append(f"Field 'title' must be a string, got {type(title).__name__}")

        abstract = record.get("abstract")
        if abstract is not None and not isinstance(abstract, str):
            errors.append(f"Field 'abstract' must be a string, got {type(abstract).__name__}")

        return len(errors) == 0, errors
