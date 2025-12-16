'use strict';

function computeIndicators(snap) {
  const v5m = snap.volume5mUsd ?? 0;
  const v1h = snap.volume1hUsd ?? 0;
  const liq = snap.liquidityUsd ?? 0;
  const spread = snap.spreadBps ?? 99999;

  const hourlyPer5m = v1h / 12;
  const volumeImpulse = hourlyPer5m > 0 ? v5m / hourlyPer5m : 0;

  const liquidityStress = liq > 0 ? v5m / liq : 999;
  const executionPenalty = clamp((spread - 30) / 200, 0, 1);

  const volatilityProxy = clamp((volumeImpulse * 0.6) + (liquidityStress * 1.2), 0, 6);

  const context =
    volatilityProxy > 3.5 ? 'expansion' :
    volatilityProxy > 2.0 ? 'active' :
    'quiet';

  return { volumeImpulse, liquidityStress, executionPenalty, volatilityProxy, context };
}

function clamp(x, a, b) {
  return Math.max(a, Math.min(b, x));
}

module.exports = { computeIndicators };
