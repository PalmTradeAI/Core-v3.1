# Architecture

Pipeline:
1) Data (fetch + normalize)
2) Indicators (features)
3) Scoring (risk gates + weighted score)
4) Engine (loop + cache)
5) Alerts (webhook/telegram/router)

Design rules:
- Separate hard risk gates from soft scoring.
- Prefer deterministic, auditable rules.
- Be conservative: fewer but higher-quality alerts.
