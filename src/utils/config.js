'use strict';

function createDefaultConfigFromEnv() {
  const intervalMs = int(process.env.ENGINE_INTERVAL_MS, 15000);
  const symbols = String(process.env.SYMBOLS || 'SOL/USDC').split(',').map(s => s.trim()).filter(Boolean);

  const cfg = {
    engine: { intervalMs, symbols },
    data: {
      dexscreenerBase: process.env.DEXSCREENER_BASE || 'https://api.dexscreener.com',
      timeoutMs: int(process.env.REQUEST_TIMEOUT_MS, 8000),
    },
    alerts: {
      enabled: String(process.env.ALERTS_ENABLED || 'false').toLowerCase() === 'true',
      webhookUrl: String(process.env.ALERT_WEBHOOK_URL || ''),
      telegram: {
        botToken: String(process.env.ALERT_TELEGRAM_BOT_TOKEN || ''),
        chatId: String(process.env.ALERT_TELEGRAM_CHAT_ID || ''),
      }
    },
    scoring: {
      minLiquidityUsd: int(process.env.MIN_LIQUIDITY_USD, 25000),
      minVolume5mUsd: int(process.env.MIN_VOLUME_5M_USD, 15000),
      maxSpreadBps: int(process.env.MAX_SPREAD_BPS, 80),
      weights: normalizeWeights({
        momentum: num(process.env.W_MOMENTUM, 0.35),
        volume: num(process.env.W_VOLUME, 0.25),
        volatility: num(process.env.W_VOLATILITY, 0.20),
        regime: num(process.env.W_REGIME, 0.20),
      })
    }
  };

  return cfg;
}

function normalizeWeights(w) {
  const sum = w.momentum + w.volume + w.volatility + w.regime;
  if (!Number.isFinite(sum) || sum <= 0) return { momentum: 0.35, volume: 0.25, volatility: 0.20, regime: 0.20 };
  return {
    momentum: w.momentum / sum,
    volume: w.volume / sum,
    volatility: w.volatility / sum,
    regime: w.regime / sum,
  };
}

function int(v, d) {
  const n = Number(v);
  return Number.isFinite(n) ? Math.trunc(n) : d;
}
function num(v, d) {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
}

module.exports = { createDefaultConfigFromEnv };
