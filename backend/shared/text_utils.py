"""
Text processing, cleaning, tokenization, and snippet extraction utilities.
Preserves original patent text strictly without destructive modification.
"""

import re
from typing import List, Optional, Set


class TextProcessor:
    """Provides text cleaning, tokenization, and verbatim snippet extraction."""

    # Matches alphanumeric words, allowing internal hyphens or dots (e.g. 'li-ion', '5g', 'covid-19')
    _TOKEN_PATTERN = re.compile(r"\b[a-zA-Z0-9]+(?:[-_.][a-zA-Z0-9]+)*\b")
    _WHITESPACE_PATTERN = re.compile(r"[ \t\f\v]+")
    _CONTROL_CHARS_PATTERN = re.compile(r"[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]")

    @classmethod
    def clean_text(cls, text: Optional[str]) -> str:
        """Sanitizes whitespace and control characters without altering wording."""
        if not text:
            return ""
        s = str(text)
        s = s.replace("\r\n", "\n").replace("\r", "\n")
        s = s.replace("\u00a0", " ").replace("\ufeff", "").replace("\u200b", "")
        s = cls._CONTROL_CHARS_PATTERN.sub("", s)
        s = re.sub(r"[ \t]*\n[ \t]*", "\n", s)
        s = cls._WHITESPACE_PATTERN.sub(" ", s)
        s = re.sub(r"\n{3,}", "\n\n", s)
        return s.strip()

    @classmethod
    def tokenize(cls, text: Optional[str], lowercase: bool = True) -> List[str]:
        """
        Extracts normalized tokens from text.
        Preserves technical acronyms, numbers, and hyphenated terms.
        """
        if not text:
            return []
        matches = cls._TOKEN_PATTERN.findall(text)
        tokens: List[str] = []
        for m in matches:
            t = m.strip(".-_")
            if not t:
                continue
            if lowercase:
                t = t.lower()
            tokens.append(t)
        return tokens

    @classmethod
    def extract_snippet(
        cls,
        text: Optional[str],
        query_terms: List[str],
        window_size: int = 180
    ) -> str:
        """
        Extracts a verbatim context window from the original patent text around
        the first or most frequent occurrence of query terms.
        Zero AI generation: exact substring extraction from the source document.
        """
        if not text:
            return ""

        clean = cls.clean_text(text)
        if not clean:
            return ""

        lower_text = clean.lower()
        earliest_idx = -1

        for term in query_terms:
            t_lower = term.lower().strip(".-_")
            if not t_lower:
                continue
            idx = lower_text.find(t_lower)
            if idx != -1:
                if earliest_idx == -1 or idx < earliest_idx:
                    earliest_idx = idx

        if earliest_idx == -1:
            # Fallback to the beginning of text up to window_size
            if len(clean) <= window_size:
                return clean
            return clean[:window_size].rsplit(" ", 1)[0] + "..."

        start = max(0, earliest_idx - (window_size // 3))
        end = min(len(clean), start + window_size)

        snippet = clean[start:end]
        prefix = "..." if start > 0 else ""
        suffix = "..." if end < len(clean) else ""

        return f"{prefix}{snippet.strip()}{suffix}"
