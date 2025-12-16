'use strict';

const axios = require('axios');

class TelegramAlert {
  constructor(botToken, chatId, logger) {
    this.botToken = botToken;
    this.chatId = String(chatId);
    this.logger = logger;
    this.http = axios.create({ timeout: 8000 });
  }

  async send(payload) {
    const url = `https://api.telegram.org/bot${this.botToken}/sendMessage`;
    const text = format(payload);
    await this.http.post(url, {
      chat_id: this.chatId,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: true
    });
    this.logger.info({ symbol: payload.symbol, grade: payload.grade }, 'telegram sent');
  }
}

function format(p) {
  const header = `<b>🌴 PalmTrade AI</b>\n<b>${esc(p.symbol)}</b> — <b>${esc(p.grade)}</b> (${p.score})\n`;
  const ctx = `Context: <i>${esc(p.context)}</i>\n`;
  const notes = (p.notes || []).slice(0, 6).map(x => `• ${esc(x)}`).join('\n');
  const warn = (p.warnings || []).length ? `\n\n<b>Warnings</b>\n${(p.warnings || []).slice(0, 4).map(x => `• ${esc(x)}`).join('\n')}` : '';
  return `${header}${ctx}${notes}${warn}`.trim();
}
function esc(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

module.exports = { TelegramAlert };
