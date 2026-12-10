import { describe, it, expect } from 'vitest';
import { calculateOverallScore, getPerformanceRating } from './scoring';
import type { ReviewScores } from '@domain';

describe('calculateOverallScore', () => {
  it('averages all six evaluated categories rounded to 1 decimal place', () => {
    const scores: ReviewScores = {
      technicalQuality: 9,
      documentation: 8,
      communication: 8,
      ownership: 9,
      problemSolving: 7,
      timeliness: 8,
    };

    const result = calculateOverallScore(scores);

    expect(result.value).toBe(8.2);
    expect(result.evaluatedCount).toBe(6);
    expect(result.totalCategories).toBe(6);
  });

  it('excludes categories scored 0 (Not Evaluated) from the average', () => {
    const scores: ReviewScores = {
      technicalQuality: 10,
      documentation: 0,
      communication: 8,
      ownership: 0,
      problemSolving: 0,
      timeliness: 9,
    };

    const result = calculateOverallScore(scores);

    expect(result.value).toBe(9);
    expect(result.evaluatedCount).toBe(3);
    expect(result.totalCategories).toBe(6);
  });

  it('returns 0 when all categories are 0 (none evaluated)', () => {
    const scores: ReviewScores = {
      technicalQuality: 0,
      documentation: 0,
      communication: 0,
      ownership: 0,
      problemSolving: 0,
      timeliness: 0,
    };

    const result = calculateOverallScore(scores);

    expect(result).toEqual({
      value: 0,
      evaluatedCount: 0,
      totalCategories: 6,
    });
  });
});

describe('getPerformanceRating', () => {
  it('maps score thresholds to the expected rating labels', () => {
    expect(getPerformanceRating(9.5).label).toBe('Outstanding');
    expect(getPerformanceRating(8.0).label).toBe('Excellent');
    expect(getPerformanceRating(7.2).label).toBe('Good');
    expect(getPerformanceRating(6.0).label).toBe('Satisfactory');
    expect(getPerformanceRating(4.5).label).toBe('Needs Improvement');
  });
});
