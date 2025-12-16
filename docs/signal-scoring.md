# Signal Scoring

Two-step evaluation:
1) **Risk gates**: reject if liquidity/volume/spread fails.
2) **Weighted score**: compute 0..100 and grade (A+/A/B/Reject).

Default grades:
- A+ >= 85 (no warnings)
- A 70..84
- B 55..69
- Reject <55 or any gate fails
