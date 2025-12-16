'use strict';

const assert = require('assert');
const { computeIndicators } = require('../src/indicators/computeIndicators');
const { scoreSignal } = require('../src/scoring/scoreSignal');
const { createDefaultConfigFromEnv } = require('../src/utils/config');

function main() {
  process.env.MIN_LIQUIDITY_USD = '25000';
  process.env.MIN_VOLUME_5M_USD = '15000';
  process.env.MAX_SPREAD_BPS = '80';

  const cfg = createDefaultConfigFromEnv();

  const good = { symbol: 'SOL/USDC', liquidityUsd: 200000, volume5mUsd: 35000, volume1hUsd: 240000, spreadBps: 40 };
  const thin = { symbol: 'SOL/USDC', liquidityUsd: 8000,   volume5mUsd: 35000, volume1hUsd: 240000, spreadBps: 40 };
  const wide = { symbol: 'SOL/USDC', liquidityUsd: 200000, volume5mUsd: 35000, volume1hUsd: 240000, spreadBps: 200 };

  const s1 = scoreSignal(good, computeIndicators(good), cfg.scoring);
  const s2 = scoreSignal(thin, computeIndicators(thin), cfg.scoring);
  const s3 = scoreSignal(wide, computeIndicators(wide), cfg.scoring);

  assert.ok(['B','A','A+'].includes(s1.grade), 'good should be B/A/A+');
  assert.strictEqual(s2.grade, 'Reject');
  assert.strictEqual(s3.grade, 'Reject');

  console.log('[selftest] ok', { good: s1.grade, thin: s2.grade, wide: s3.grade });
}

main();
