export interface Multipliers {
  travel?: number;
  travel_portal?: number;
  flights_direct?: number;
  hotels_portal?: number;
  hotels_amex_portal?: number;
  flights_amex_portal?: number;
  dining?: number;
  groceries?: number;
  online_groceries?: number;
  gas?: number;
  transit?: number;
  streaming?: number;
  drugstores?: number;
  entertainment?: number;
  everything_else: number;
  [key: string]: number | undefined; 
}

export interface CreditCard {
  id: string;
  name: string;
  issuer: string;
  network: string;
  annual_fee: number;
  reward_program: string;
  cpp_valuation: number;
  multipliers: Multipliers;
  key_benefits: string[];
  apply_url?: string;
  welcome_bonus?: string;
  link_status?: string;
  credit_score_required?: string;
  tags?: string[];
}

export interface UserSpendProfile {
  travel: number;
  dining: number;
  groceries: number;
  gas: number;
  transit: number;
  streaming: number;
  everything_else: number;
}

export interface PointBreakdown {
  label: string;
  category_spend: number;
  multiplier: number;
  points: number;
}
