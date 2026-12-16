from __future__ import annotations

import re

import torch
import torch.nn as nn

VOCAB: dict[str, float] = {
    "suicide": 2.4,
    "suicidal": 2.4,
    "kill myself": 2.6,
    "end my life": 2.5,
    "self harm": 2.2,
    "hurt myself": 2.1,
    "scared": 1.2,
    "terrified": 1.6,
    "panic": 1.5,
    "panicking": 1.6,
    "unsafe": 1.3,
    "beaten": 1.6,
    "beating": 1.5,
    "hit me": 1.6,
    "trapped": 1.4,
    "hopeless": 1.7,
    "crying": 1.1,
    "cannot breathe": 1.8,
    "can't breathe": 1.8,
    "bleeding": 1.8,
    "threatened": 1.3,
    "trauma": 1.4,
    "desperate": 1.5,
    "afraid": 1.2,
}


class DistressScorer(nn.Module):
    """Lightweight PyTorch linear + sigmoid scorer over a fixed crisis vocabulary."""

    def __init__(self, weights: list[float], bias: float = -1.6) -> None:
        super().__init__()
        self.linear = nn.Linear(len(weights), 1)
        with torch.no_grad():
            self.linear.weight.copy_(torch.tensor([weights], dtype=torch.float32))
            self.linear.bias.copy_(torch.tensor([bias], dtype=torch.float32))

    def forward(self, features: torch.Tensor) -> torch.Tensor:
        return torch.sigmoid(self.linear(features))


_KEYS = list(VOCAB.keys())
_MODEL = DistressScorer([VOCAB[k] for k in _KEYS])
_MODEL.eval()


def score_distress(text: str) -> tuple[bool, float]:
    normalized = re.sub(r"\s+", " ", text.lower()).strip()
    vec = [1.0 if term in normalized else 0.0 for term in _KEYS]
    with torch.no_grad():
        tensor = torch.tensor([vec], dtype=torch.float32)
        prob = float(_MODEL(tensor).item())
    return prob >= 0.5, round(prob, 4)