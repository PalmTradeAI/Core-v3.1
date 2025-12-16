'use strict';

require('dotenv').config();

const pino = require('pino');
const { Engine } = require('./engine/engine');
const { createDefaultConfigFromEnv } = require('./utils/config');
const { WebhookAlert } = require('./alerts/webhookAlert');
const { TelegramAlert } = require('./alerts/telegramAlert');
const { MultiAlert } = require('./alerts/multiAlert');

const logger = pino({ level: process.env.NODE_ENV === 'production' ? 'info' : 'debug' });

async function main() {
  const config = createDefaultConfigFromEnv();

  const sinks = [];
  if (config.alerts.enabled && config.alerts.webhookUrl) sinks.push(new WebhookAlert(config.alerts.webhookUrl, logger));
  if (config.alerts.enabled && config.alerts.telegram.botToken && config.alerts.telegram.chatId) {
    sinks.push(new TelegramAlert(config.alerts.telegram.botToken, config.alerts.telegram.chatId, logger));
  }
  const alerts = new MultiAlert(sinks, logger);

  const engine = new Engine(config, alerts, logger);

  logger.info({ symbols: config.engine.symbols, intervalMs: config.engine.intervalMs }, 'PalmTrade AI started');

  if (process.env.ONE_SHOT === 'true') {
    await engine.tick();
    return;
  }
  await engine.start();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
