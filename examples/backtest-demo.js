'use strict';

const { computeIndicators } = require('../src/indicators/computeIndicators');
const { scoreSignal } = require('../src/scoring/scoreSignal');
const { createDefaultConfigFromEnv } = require('../src/utils/config');

function fakeSnapshots() {
  return [
    { symbol: 'SOL/USDC', priceUsd: 190.1, liquidityUsd: 600000, volume5mUsd: 24000, volume1hUsd: 240000, spreadBps: 35, tsMs: Date.now() },
    { symbol: 'SOL/USDC', priceUsd: 190.4, liquidityUsd: 21000,  volume5mUsd: 5000,  volume1hUsd: 30000,  spreadBps: 140, tsMs: Date.now() },
    { symbol: 'SOL/USDC', priceUsd: 191.2, liquidityUsd: 120000, volume5mUsd: 60000, volume1hUsd: 420000, spreadBps: 40, tsMs: Date.now() },
  ];
}

function run() {
  const cfg = createDefaultConfigFromEnv();
  const results = fakeSnapshots().map(s => {
    const feat = computeIndicators(s);
    const scored = scoreSignal(s, feat, cfg.scoring);
    return { score: scored.score, grade: scored.grade, context: scored.context };
  });

  console.table(results);
}

run();
