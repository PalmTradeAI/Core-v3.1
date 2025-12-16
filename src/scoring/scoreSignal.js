'use strict';

const { gradeFromScore } = require('./utils');

function scoreSignal(snap, feat, cfg) {
  const notes = [];
  const warnings = [];

  const liq = snap.liquidityUsd ?? 0;
  const v5m = snap.volume5mUsd ?? 0;
  const spread = snap.spreadBps ?? 99999;

  // hard gates
  if (liq < cfg.minLiquidityUsd) return reject([`Liquidity too low (${liq.toFixed(0)} < ${cfg.minLiquidityUsd})`], feat);
  if (v5m < cfg.minVolume5mUsd) return reject([`5m volume too low (${v5m.toFixed(0)} < ${cfg.minVolume5mUsd})`], feat);
  if (spread > cfg.maxSpreadBps) return reject([`Spread too wide (${spread.toFixed(0)} bps > ${cfg.maxSpreadBps})`], feat);

  // soft scoring
  const momentum = scoreMomentum(feat.volumeImpulse, feat.executionPenalty, notes, warnings) * cfg.weights.momentum;
  const volume = scoreVolume(feat.volumeImpulse, notes) * cfg.weights.volume;
  const vol = scoreVolatility(feat.volatilityProxy, notes, warnings) * cfg.weights.volatility;
  const regime = scoreRegime(feat.context, notes) * cfg.weights.regime;

  const raw = momentum + volume + vol + regime;
  const wsum = cfg.weights.momentum + cfg.weights.volume + cfg.weights.volatility + cfg.weights.regime;
  const score = clamp(Math.round((raw / Math.max(1e-9, wsum)) * 100), 0, 100);

  let grade = gradeFromScore(score);
  if (grade === 'A+' && warnings.length) {
    grade = 'A';
    notes.push('Downgraded: warnings present (conservative)');
  }

  return { score, grade, context: feat.context, notes, warnings };
}

function reject(notes, feat) {
  return { score: 0, grade: 'Reject', context: feat?.context || 'unknown', notes, warnings: [] };
}

function scoreMomentum(volumeImpulse, executionPenalty, notes, warnings) {
  let s = clamp((volumeImpulse - 0.8) / 2.2, 0, 1);
  if (volumeImpulse >= 2.0) notes.push('Momentum: strong impulse');
  if (volumeImpulse < 1.0) warnings.push('Momentum: weak impulse');

  s = clamp(s * (1 - executionPenalty * 0.55), 0, 1);
  if (executionPenalty > 0.35) warnings.push('Execution: elevated spread proxy');

  return s;
}

function scoreVolume(volumeImpulse, notes) {
  const s = clamp((volumeImpulse - 1.0) / 2.0, 0, 1);
  if (volumeImpulse > 2.5) notes.push('Volume: above baseline');
  return s;
}

function scoreVolatility(v, notes, warnings) {
  const peak = 2.4;
  const dist = Math.abs(v - peak);
  const s = clamp(1 - dist / 2.6, 0, 1);

  if (v > 4.5) warnings.push('Volatility: extreme (possible chop)');
  if (v < 1.0) warnings.push('Volatility: too quiet');
  if (s > 0.75) notes.push('Volatility: favorable');

  return s;
}

function scoreRegime(ctx, notes) {
  if (ctx === 'expansion') { notes.push('Regime: expansion'); return 1.0; }
  if (ctx === 'active') { notes.push('Regime: active'); return 0.85; }
  notes.push('Regime: quiet');
  return 0.55;
}

function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }

module.exports = { scoreSignal };
