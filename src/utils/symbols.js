'use strict';

function parseSymbol(symbol) {
  const s = String(symbol || '').trim();
  const parts = s.split('/');
  if (parts.length !== 2) throw new Error(`Invalid symbol: "${symbol}" (expected BASE/QUOTE)`);
  return { base: parts[0].toUpperCase(), quote: parts[1].toUpperCase() };
}

module.exports = { parseSymbol };
