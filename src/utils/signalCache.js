'use strict';

class SignalCache {
  constructor(opts) {
    this.cooldownMs = opts.cooldownMs || 60_000;
    this.minGradeToAlert = opts.minGradeToAlert || 'A';
    this.state = new Map();
  }

  shouldAlert(symbol, grade, score) {
    if (gradeRank(grade) < gradeRank(this.minGradeToAlert)) {
      return { should: false, reason: 'grade_below_threshold' };
    }

    const prev = this.state.get(symbol);
    const now = Date.now();
    if (!prev) return { should: true, reason: 'first_time' };

    if ((now - prev.ts) < this.cooldownMs) {
      if (gradeRank(grade) > gradeRank(prev.grade)) return { should: true, reason: 'grade_improved' };
      if (score >= prev.score + 10) return { should: true, reason: 'score_jump' };
      return { should: false, reason: 'cooldown' };
    }

    if (grade === prev.grade && score < prev.score + 3) {
      return { should: false, reason: 'no_material_change' };
    }

    return { should: true, reason: 'cooldown_passed' };
  }

  markAlerted(symbol, grade, score) {
    this.state.set(symbol, { ts: Date.now(), grade, score });
  }
}

function gradeRank(g) {
  if (g === 'A+') return 3;
  if (g === 'A') return 2;
  if (g === 'B') return 1;
  return 0;
}

module.exports = { SignalCache };
