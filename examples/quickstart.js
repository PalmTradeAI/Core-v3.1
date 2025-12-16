'use strict';

require('dotenv').config();
const pino = require('pino');
const { DexscreenerClient } = require('../src/data/dexscreenerClient');
const { computeIndicators } = require('../src/indicators/computeIndicators');
const { scoreSignal } = require('../src/scoring/scoreSignal');
const { createDefaultConfigFromEnv } = require('../src/utils/config');

(async () => {
  const logger = pino({ level: 'info' });
  const cfg = createDefaultConfigFromEnv();

  const client = new DexscreenerClient({ baseUrl: cfg.data.dexscreenerBase, timeoutMs: cfg.data.timeoutMs }, logger);
  const symbol = cfg.engine.symbols[0] || 'SOL/USDC';

  const snap = await client.fetchSnapshot(symbol);
  if (!snap) return console.log('No snapshot');

  const feat = computeIndicators(snap);
  const scored = scoreSignal(snap, feat, cfg.scoring);

  console.log({ symbol, scored, notes: scored.notes, warnings: scored.warnings });
})().catch(console.error);
