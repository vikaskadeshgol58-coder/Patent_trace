"""
Engine 2 (DSA + Discrete Mathematics): Boolean Search Engine.
Implements Boolean retrieval using discrete set operations:
- AND: Set Intersection
- OR:  Set Union
- NOT: Set Difference / Exclusion
Evaluates Boolean expressions with operator precedence and parentheses.
"""

import re
from typing import Set, List, Optional
from backend.engine2_search.inverted_index import InvertedIndex


class BooleanSearchEngine:
    """
    Executes Boolean queries over an InvertedIndex using set operations.
    Supports AND, OR, NOT and nested parentheses.
    """

    OPERATORS = {"AND", "OR", "NOT", "(", ")"}
    PRECEDENCE = {"NOT": 3, "AND": 2, "OR": 1}

    def __init__(self, index: InvertedIndex):
        self.index = index

    def search(self, query_string: str) -> List[str]:
        """
        Parses and evaluates a Boolean query string.
        Returns sorted list of matching patent IDs.
        """
        if not query_string or not query_string.strip():
            return []

        tokens = self._tokenize_query(query_string)
        if not tokens:
            return []

        # Convert infix notation to postfix (Reverse Polish Notation) using Shunting-yard algorithm
        postfix = self._to_postfix(tokens)
        if not postfix:
            return []

        # Evaluate the postfix expression using set operations
        result_set = self._evaluate_postfix(postfix)
        return sorted(list(result_set))

    def _tokenize_query(self, query: str) -> List[str]:
        """Tokenizes Boolean query into operators, parentheses, and terms."""
        # Insert spaces around parentheses
        q = query.replace("(", " ( ").replace(")", " ) ")
        raw_tokens = q.split()
        tokens: List[str] = []

        for tok in raw_tokens:
            tok_upper = tok.upper()
            if tok_upper in self.OPERATORS:
                tokens.append(tok_upper)
            else:
                clean_term = tok.lower().strip(".-_")
                if clean_term:
                    tokens.append(clean_term)

        # Implicit AND insertion between adjacent terms if missing operator
        normalized: List[str] = []
        for i, t in enumerate(tokens):
            normalized.append(t)
            if i < len(tokens) - 1:
                next_t = tokens[i + 1]
                # If term followed by term or '(', or ')' followed by term
                is_curr_operand = t not in {"AND", "OR", "NOT", "("}
                is_next_operand = next_t not in {"AND", "OR", ")"}
                if is_curr_operand and is_next_operand:
                    normalized.append("AND")

        return normalized

    def _to_postfix(self, tokens: List[str]) -> List[str]:
        """Shunting-Yard algorithm: converts Infix Boolean tokens to Postfix."""
        output: List[str] = []
        operator_stack: List[str] = []

        for token in tokens:
            if token not in self.OPERATORS:
                output.append(token)
            elif token == "(":
                operator_stack.append(token)
            elif token == ")":
                while operator_stack and operator_stack[-1] != "(":
                    output.append(operator_stack.pop())
                if operator_stack and operator_stack[-1] == "(":
                    operator_stack.pop()
            else:
                # Operator (NOT, AND, OR)
                while (
                    operator_stack
                    and operator_stack[-1] != "("
                    and self.PRECEDENCE.get(operator_stack[-1], 0) >= self.PRECEDENCE.get(token, 0)
                ):
                    output.append(operator_stack.pop())
                operator_stack.append(token)

        while operator_stack:
            top = operator_stack.pop()
            if top not in ("(", ")"):
                output.append(top)

        return output

    def _evaluate_postfix(self, postfix_tokens: List[str]) -> Set[str]:
        """Evaluates Reverse Polish Notation Boolean tokens using discrete set math."""
        stack: List[Set[str]] = []
        all_docs: Set[str] = set(self.index.all_doc_ids)

        for token in postfix_tokens:
            if token == "NOT":
                if not stack:
                    return set()
                operand = stack.pop()
                # Discrete Math: Set Difference from Universal Document Set (Universal \ Operand)
                result = all_docs.difference(operand)
                stack.append(result)
            elif token == "AND":
                if len(stack) < 2:
                    return set()
                op2 = stack.pop()
                op1 = stack.pop()
                # Discrete Math: Set Intersection
                result = op1.intersection(op2)
                stack.append(result)
            elif token == "OR":
                if len(stack) < 2:
                    return set()
                op2 = stack.pop()
                op1 = stack.pop()
                # Discrete Math: Set Union
                result = op1.union(op2)
                stack.append(result)
            else:
                # Literal term: lookup posting list in inverted index
                posting = set(self.index.get_posting_list(token))
                stack.append(posting)

        return stack[0] if stack else set()
