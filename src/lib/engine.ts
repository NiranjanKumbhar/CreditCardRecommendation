import { CreditCard, UserSpendProfile, PointBreakdown } from '@/types';

/**
 * Calculates the Net Annual Value of a credit card based on user spend profile.
 */
export function calculateNetAnnualValue(card: CreditCard, spend: UserSpendProfile) {
  let totalPoints = 0;
  const breakdown: PointBreakdown[] = [];
  const m = card.multipliers;

  const addBreakdown = (label: string, category_spend: number, multiplier: number) => {
    if (category_spend > 0) {
      const points = category_spend * multiplier;
      totalPoints += points;
      breakdown.push({ label, category_spend, multiplier, points });
    }
  };

  addBreakdown('Groceries', spend.groceries, m.groceries || m.online_groceries || m.everything_else);
  addBreakdown('Dining', spend.dining, m.dining || m.everything_else);
  addBreakdown('Gas', spend.gas, m.gas || m.everything_else);

  // Travel Logic
  if (m.travel) {
    addBreakdown('Travel', spend.travel, m.travel);
  } else if (m.flights_direct) {
    // 50% split assumption for conservative modeling
    addBreakdown('Flights (Estimated)', spend.travel * 0.5, m.flights_direct);
    addBreakdown('General Travel', spend.travel * 0.5, m.everything_else);
  } else {
    addBreakdown('Travel', spend.travel, m.everything_else);
  }

  addBreakdown('Transit', spend.transit, m.transit || m.everything_else);
  addBreakdown('Streaming', spend.streaming, m.streaming || m.everything_else);
  addBreakdown('Other Spend', spend.everything_else, m.everything_else);

  // Calculate Monetary Value
  const grossValue = totalPoints * card.cpp_valuation;
  const netValue = grossValue - card.annual_fee;

  return {
    total_points: Math.round(totalPoints),
    gross_value: grossValue,
    net_value: netValue,
    breakdown
  };
}

export interface UserProfileFilters {
  credit_score: 'excellent' | 'good' | 'fair' | 'poor';
  required_benefits: string[];
}

const SCORE_RANKS = { 'excellent': 4, 'good': 3, 'fair': 2, 'poor': 1 };

/**
 * Ranks all cards in the database based on the highest Net ROI, after strict Eligibility and Perks filtering.
 */
export function rankCardsByROI(
  cards: CreditCard[], 
  spend: UserSpendProfile,
  filters?: UserProfileFilters
): (CreditCard & { roi: ReturnType<typeof calculateNetAnnualValue> })[] {
  
  let eligibleCards = cards;
  
  if (filters) {
    const userScoreRank = SCORE_RANKS[filters.credit_score] || 3;
    
    eligibleCards = eligibleCards.filter(c => {
      const cardReqRank = SCORE_RANKS[(c.credit_score_required as keyof typeof SCORE_RANKS) || 'good'] || 3;
      if (userScoreRank < cardReqRank) return false;
      
      if (filters.required_benefits.length > 0) {
        if (!c.tags) return false;
        const hasAllPerks = filters.required_benefits.every(perk => c.tags!.includes(perk));
        if (!hasAllPerks) return false;
      }
      
      return true;
    });
  }

  return eligibleCards.map(c => ({
    ...c,
    roi: calculateNetAnnualValue(c, spend)
  })).sort((a, b) => b.roi.net_value - a.roi.net_value);
}
