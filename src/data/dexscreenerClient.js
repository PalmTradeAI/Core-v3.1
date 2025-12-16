'use strict';

const axios = require('axios');
const { parseSymbol } = require('../utils/symbols');

class DexscreenerClient {
  constructor(opts, logger) {
    this.baseUrl = String(opts.baseUrl || '').replace(/\/$/, '');
    this.timeoutMs = Number(opts.timeoutMs || 8000);
    this.logger = logger;

    this.http = axios.create({
      baseURL: this.baseUrl,
      timeout: this.timeoutMs,
      headers: { 'User-Agent': 'PalmTradeAI/0.1' }
    });
  }

  async fetchSnapshot(symbol) {
    const { base, quote } = parseSymbol(symbol);

    // Search endpoint. Conservative heuristic: pick first match for quote.
    const q = encodeURIComponent(`${base} ${quote}`);
    const url = `/latest/dex/search?q=${q}`;

    let data;
    try {
      const r = await this.http.get(url);
      data = r.data;
    } catch (e) {
      this.logger.debug({ symbol, err: e?.message }, 'dex fetch failed');
      return null;
    }

    const pairs = Array.isArray(data?.pairs) ? data.pairs : [];
    if (!pairs.length) return null;

    const pick = pairs.find(p => String(p?.quoteToken?.symbol || '').toUpperCase() === quote.toUpperCase()) || pairs[0];

    const priceUsd = typeof pick?.priceUsd === 'string' ? Number(pick.priceUsd) : (typeof pick?.priceUsd === 'number' ? pick.priceUsd : null);
    const liquidityUsd = typeof pick?.liquidity?.usd === 'number' ? pick.liquidity.usd : null;
    const volume5mUsd = typeof pick?.volume?.m5 === 'number' ? pick.volume.m5 : null;
    const volume1hUsd = typeof pick?.volume?.h1 === 'number' ? pick.volume.h1 : null;

    const spreadBps = estimateSpreadBps(pick);

    return {
      symbol,
      priceUsd: Number.isFinite(priceUsd) ? priceUsd : null,
      liquidityUsd: Number.isFinite(liquidityUsd) ? liquidityUsd : null,
      volume5mUsd: Number.isFinite(volume5mUsd) ? volume5mUsd : null,
      volume1hUsd: Number.isFinite(volume1hUsd) ? volume1hUsd : null,
      spreadBps: Number.isFinite(spreadBps) ? spreadBps : null,
      tsMs: Date.now(),
      source: 'dexscreener.search'
    };
  }
}

function estimateSpreadBps(pair) {
  const liq = typeof pair?.liquidity?.usd === 'number' ? pair.liquidity.usd : null;
  const v5m = typeof pair?.volume?.m5 === 'number' ? pair.volume.m5 : null;
  if (!liq || liq <= 0) return 10_000;

  let bps = 35;
  if (liq < 50_000) bps += 40;
  if (liq < 20_000) bps += 80;
  if (v5m !== null && v5m < 10_000) bps += 40;
  if (v5m !== null && v5m < 3_000) bps += 60;

  return Math.min(2000, Math.max(20, bps));
}

module.exports = { DexscreenerClient };
