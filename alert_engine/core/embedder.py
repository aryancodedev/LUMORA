from __future__ import annotations

import numpy as np

try:
    from sentence_transformers import SentenceTransformer
except Exception:  # pragma: no cover - fallback path for restricted DLL sandbox environments
    SentenceTransformer = None


class Embedder:
    def __init__(self, model_name: str = "all-MiniLM-L6-v2"):
        self.model_name = model_name
        self.model = SentenceTransformer(model_name) if SentenceTransformer is not None else None

    def embed_batch(self, texts: list[str]) -> np.ndarray:
        """Embed a batch of alert messages into normalized vectors."""
        if self.model is not None:
            return self.model.encode(
                texts,
                batch_size=64,
                show_progress_bar=False,
                normalize_embeddings=True,
            )

        vectors = []
        for text in texts:
            tokens = [token.lower() for token in text.split() if token]
            vector = np.zeros(16, dtype=float)
            for index, token in enumerate(tokens[:16]):
                vector[index % 16] += (ord(token[0]) % 11) + 1
            if np.linalg.norm(vector) > 0:
                vector = vector / np.linalg.norm(vector)
            vectors.append(vector)
        return np.vstack(vectors) if vectors else np.zeros((0, 16), dtype=float)
