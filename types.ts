export type Lang = 'en' | 'th';
export type Plan = 'free_explorer' | 'creator_plan' | 'pro_studio' | 'elite_studio_plus';


export interface User {
  uid: string;
  email: string;
  firstName: string;
  lastName: string;
  plan: Plan;
  credits: number;
  gender: 'male' | 'female' | 'unspecified';
  profession: string;
  role?: 'admin' | 'user';
}

export interface PromptData {
  id: string;
  title: string;
  category: 'fashion' | 'product' | 'food' | 'art' | 'lifestyle' | 'festival' | 'ad' | 'mockup' | 'apparel' | 'clothing' | 'tryon';
  tags: string[];
  imageUrl: string;
  cost: number;
  isPremium: boolean;
  model?: string;
  // Secret data, only available after unlocking
  prompt?: string;
  negativePrompt?: string;
}

export type PromptTextResult = {
  prompt: string;
  negativePrompt?: string;
} | null;

export interface AppContextType {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string, replacements?: { [key: string]: string | number }) => any;
  user: User | null;
  updateUser: (updatedData: Partial<User>) => void;
  isAuthenticated: boolean;
  credits: number;
  login: () => void;
  logout: () => void;
  deductCredits: (amount: number) => boolean;
  isLoginModalOpen: boolean;
  closeLoginModal: () => void;
  isPurchaseModalOpen: boolean;
  openPurchaseModal: () => void;
  closePurchaseModal: () => void;
  isRequestPromptModalOpen: boolean;
  openRequestPromptModal: () => void;
  closeRequestPromptModal: () => void;
  loading: boolean;
  assistantPrompt: string;
  setAssistantPrompt: (prompt: string) => void;
  getPromptText: (promptId: string) => Promise<PromptTextResult>;
  quickCopyPrompt: (promptId: string) => Promise<boolean>;
  isAdmin: boolean;
  favoritePrompts: Set<string>;
  toggleFavoritePrompt: (promptId: string) => void;
}