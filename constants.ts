import { Plan } from "./types";

interface PlanDetails {
  code: Plan;
  price_thb: number;
  credits: number;
  privilegesKey: string;
  features?: string[];
  priceId?: string; // Stripe Price ID
}

// Fix: Changed keys to match plan codes for consistency and easier lookup.
export const PRICING_PLANS: Record<Plan, PlanDetails> = {
  free_explorer: { code: 'free_explorer', price_thb: 0, credits: 0, privilegesKey: 'free_explorer_privileges' },
  creator_plan: { code: 'creator_plan', price_thb: 199, credits: 400, privilegesKey: 'creator_plan_privileges', features: ['400 Credits', 'Full Prompt Access'], priceId: 'price_1SPf4a6lVZ2zoP6YFoXink20' },
  pro_studio: { code: 'pro_studio', price_thb: 499, credits: 1200, privilegesKey: 'pro_studio_privileges', features: ['1,200 Credits', 'Premium Prompts', '2 Custom Prompt Requests/mo'], priceId: undefined },
  elite_studio_plus: { code: 'elite_studio_plus', price_thb: 1099, credits: 3500, privilegesKey: 'elite_studio_plus_privileges', features: ['3,500 Credits', 'Premium Prompts', '4 Custom Prompt Requests/mo'], priceId: undefined },
};

export const CREDIT_COSTS = {
  quick_copy: 1,
  json_download: 5,
  ai_image: 20,
  ai_video: 50,
};