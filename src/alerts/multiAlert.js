'use strict';

class MultiAlert {
  constructor(sinks, logger) {
    this.sinks = sinks || [];
    this.logger = logger;
  }

  async send(payload) {
    if (!this.sinks.length) return;
    await Promise.allSettled(this.sinks.map(async (s) => {
      try { await s.send(payload); }
      catch (e) { this.logger.warn({ err: e?.message || String(e) }, 'alert sink failed'); }
    }));
  }
}

module.exports = { MultiAlert };
