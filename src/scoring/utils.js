'use strict';

function gradeFromScore(score) {
  if (score >= 85) return 'A+';
  if (score >= 70) return 'A';
  if (score >= 55) return 'B';
  return 'Reject';
}

module.exports = { gradeFromScore };
