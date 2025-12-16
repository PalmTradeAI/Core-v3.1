'use strict';

const axios = require('axios');

class WebhookAlert {
  constructor(webhookUrl, logger) {
    this.webhookUrl = webhookUrl;
    this.logger = logger;
    this.http = axios.create({ timeout: 8000 });
  }

  async send(payload) {
    await this.http.post(this.webhookUrl, {
      type: 'PalmTradeSignal',
      symbol: payload.symbol,
      grade: payload.grade,
      score: payload.score,
      context: payload.context,
      notes: payload.notes,
      warnings: payload.warnings,
      ts: payload.timestampMs || Date.now()
    }, { headers: { 'Content-Type': 'application/json' } });

    this.logger.info({ symbol: payload.symbol, grade: payload.grade }, 'webhook sent');
  }
}

module.exports = { WebhookAlert };
