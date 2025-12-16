'use strict';

const { DexscreenerClient } = require('../data/dexscreenerClient');
const { computeIndicators } = require('../indicators/computeIndicators');
const { scoreSignal } = require('../scoring/scoreSignal');
const { SignalCache } = require('../utils/signalCache');

class Engine {
  constructor(config, alertSink, logger) {
    this.config = config;
    this.alertSink = alertSink;
    this.logger = logger;

    this.data = new DexscreenerClient({
      baseUrl: config.data.dexscreenerBase,
      timeoutMs: config.data.timeoutMs,
    }, logger);

    this.cache = new SignalCache({
      cooldownMs: 60_000,
      minGradeToAlert: 'A',
    });

    this._timer = null;
  }

  async start() {
    const interval = this.config.engine.intervalMs;
    this.logger.info({ intervalMs: interval }, 'engine loop started');

    await this.tick();

    this._timer = setInterval(() => {
      this.tick().catch((e) => this.logger.error({ err: e }, 'tick failed'));
    }, interval);

    process.on('SIGINT', () => this.stop('SIGINT'));
    process.on('SIGTERM', () => this.stop('SIGTERM'));
  }

  stop(reason) {
    if (this._timer) clearInterval(this._timer);
    this._timer = null;
    this.logger.info({ reason }, 'engine stopped');
    process.exit(0);
  }

  async tick() {
    for (const symbol of this.config.engine.symbols) {
      try {
        const snap = await this.data.fetchSnapshot(symbol);
        if (!snap) continue;

        const feat = computeIndicators(snap);
        const scored = scoreSignal(snap, feat, this.config.scoring);

        const decision = this.cache.shouldAlert(symbol, scored.grade, scored.score);

        this.logger.info({ symbol, score: scored.score, grade: scored.grade, decision }, 'signal');

        if (decision.should) {
          await this.alertSink.send({
            symbol,
            ...scored,
            snapshot: snap,
            timestampMs: Date.now()
          });
          this.cache.markAlerted(symbol, scored.grade, scored.score);
        }
      } catch (e) {
        this.logger.warn({ symbol, err: e?.message || String(e) }, 'symbol error');
      }
    }
  }
}

module.exports = { Engine };
