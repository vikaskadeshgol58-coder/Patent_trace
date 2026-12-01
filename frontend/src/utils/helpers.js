import React from 'react';

/**
 * Escapes regex special characters.
 */
export function escapeRegex(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Highlights occurrences of query terms within snippet text.
 */
export function highlightSnippet(text, terms = []) {
  if (!text) return '';
  if (!terms || terms.length === 0) return text;

  const validTerms = terms
    .map((t) => t.trim())
    .filter((t) => t.length > 1 && !['and', 'or', 'not'].includes(t.toLowerCase()));

  if (validTerms.length === 0) return text;

  const pattern = new RegExp(`(${validTerms.map(escapeRegex).join('|')})`, 'gi');
  const parts = text.split(pattern);

  return parts.map((part, index) => {
    const isMatch = validTerms.some((t) => t.toLowerCase() === part.toLowerCase());
    return isMatch
      ? React.createElement(
          'mark',
          {
            key: index,
            style: {
              background: 'rgba(139, 92, 246, 0.35)',
              color: '#ffffff',
              padding: '1px 3px',
              borderRadius: '3px',
              fontWeight: 600,
            },
          },
          part
        )
      : part;
  });
}

/**
 * Formats publication date to readable string.
 */
export function formatDate(dateStr) {
  if (!dateStr) return 'Date N/A';
  try {
    const date = new Date(dateStr);
    return isNaN(date.getTime()) ? dateStr : date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch (e) {
    return dateStr;
  }
}
