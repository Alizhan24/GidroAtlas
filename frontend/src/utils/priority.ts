import { PriorityLevel } from '../types';

export function calculatePriorityScore(
  technicalCondition: number,
  passportDate: string | null
): number {
  const conditionScore = (6 - technicalCondition) * 3;
  
  if (passportDate) {
    const today = new Date();
    const passport = new Date(passportDate);
    const ageYears = (today.getTime() - passport.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
    return conditionScore + ageYears;
  } else {
    // If no passport date, assume very old (high priority)
    return conditionScore + 10;
  }
}

export function classifyPriority(score: number): PriorityLevel {
  if (score >= 12) {
    return 'High';
  } else if (score >= 6) {
    return 'Medium';
  } else {
    return 'Low';
  }
}

