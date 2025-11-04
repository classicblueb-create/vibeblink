import React, { createContext, useState, useEffect, useCallback, ReactNode } from 'react';
// Fix: Import firebase namespace for type usage and db instance.
import firebase, { auth, db } from '../firebase';
import { Lang, User, AppContextType, PromptData, PromptTextResult } from '../types';
import { MOCK_PROMPTS } from '../data/prompts';
import { CREDIT_COSTS } from '../constants';

// Import translation files directly
import enTranslations from '../i18n/en.json';
import thTranslations from '../i18n/th.json';

const translationsData = {
  en: enTranslations,
  th: thTranslations,
};


// Fix: Correctly reference the Firebase User type from the top-level firebase namespace.
type FirebaseUser = firebase.User;

export const AppContext = createContext<AppContextType | undefined>(undefined);

const getNestedValue = (obj: any, path: string): any => {
  return path.split('.').reduce((acc, part) => acc && acc[part], obj) || path;
};

const ADMIN_EMAIL = 'admin@vyblink.ai';

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window !== 'undefined') {
      const storedLang = localStorage.getItem('lang');
      return (storedLang === 'en' || storedLang === 'th') ? storedLang : 'en';
    }
    return 'en';
  });
  const [translations, setTranslations] = useState<any>({});
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [credits, setCredits] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState<boolean>(false);
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState<boolean>(false);
  const [isRequestPromptModalOpen, setIsRequestPromptModalOpen] = useState<boolean>(false);
  const [favoritePrompts, setFavoritePrompts] = useState<Set<string>>(new Set());

  const [assistantPrompt, setAssistantPrompt] = useState<string>('');

  useEffect(() => {
    // Set translations from the imported object instead of fetching
    setTranslations(translationsData[lang]);
  }, [lang]);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        const userRef = db.collection('users').doc(firebaseUser.uid);
        const doc = await userRef.get();

        let appUser: User;

        if (!doc.exists) {
          // New user: create their document in Firestore
          const isAdminUser = firebaseUser.email === ADMIN_EMAIL;
          appUser = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            firstName: firebaseUser.displayName?.split(' ')[0] || 'Vybe',
            lastName: firebaseUser.displayName?.split(' ').slice(1).join(' ') || 'User',
            plan: isAdminUser ? 'elite_studio_plus' : 'free_explorer',
            credits: isAdminUser ? 9999999 : 40,
            gender: 'unspecified',
            profession: '',
            role: isAdminUser ? 'admin' : 'user',
          };
          await userRef.set(appUser); // Save new user to Firestore
        } else {
          // Existing user: get their data from Firestore
          appUser = doc.data() as User;
        }
        
        setUser(appUser);
        setCredits(appUser.credits);
        setIsAuthenticated(true);
        setIsAdmin(appUser.role === 'admin');
        
        // Favorites are still fine in localStorage for now, as they are less critical
        const storedFavorites = localStorage.getItem(`vyblink_favorites_${appUser.uid}`);
        if (storedFavorites) {
            setFavoritePrompts(new Set(JSON.parse(storedFavorites)));
        }

        closeLoginModal();
      } else {
        setUser(null);
        setIsAuthenticated(false);
        setIsAdmin(false);
        setCredits(0);
        setFavoritePrompts(new Set());
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const body = document.body;
    if (lang === 'th') {
      body.classList.remove('font-outfit');
      body.classList.add('font-kanit');
    } else {
      body.classList.remove('font-kanit');
      body.classList.add('font-outfit');
    }
  }, [lang]);
  
  const updateUser = async (updatedData: Partial<User>) => {
    if (!user) return;
    
    // Update state immediately for responsiveness
    const updatedUser = { ...user, ...updatedData };
    setUser(updatedUser);
    
    if(updatedData.credits !== undefined) {
      setCredits(updatedData.credits);
    }
    
    // Persist changes to Firestore
    try {
        const userRef = db.collection('users').doc(user.uid);
        await userRef.update(updatedData);
    } catch (e) {
        console.error("Failed to update user in Firestore", e);
    }
  };
  
  const deductCredits = (amount: number): boolean => {
    // Admin credit check: Admins have unlimited credits and bypass deduction.
    if (isAdmin) {
      console.log("Admin credit bypass: No credits deducted.");
      return true;
    }
    if (user && credits >= amount) {
      const newCredits = credits - amount;
      updateUser({ credits: newCredits });
      return true;
    }
    return false;
  };

  const setLang = (newLang: Lang) => {
    setLangState(newLang);
    if (typeof window !== 'undefined') {
      localStorage.setItem('lang', newLang);
    }
  };
  
  const t = useCallback((key: string, replacements?: { [key: string]: string | number }): any => {
    let translation = getNestedValue(translations, key);
    
    if (typeof translation === 'string' && replacements) {
        Object.keys(replacements).forEach(placeholder => {
            translation = translation.replace(`{{${placeholder}}}`, String(replacements[placeholder]));
        });
    }

    return translation;
  }, [translations]);

  const openLoginModal = () => setIsLoginModalOpen(true);
  const closeLoginModal = () => setIsLoginModalOpen(false);
  const openPurchaseModal = () => setIsPurchaseModalOpen(true);
  const closePurchaseModal = () => setIsPurchaseModalOpen(false);
  const openRequestPromptModal = () => setIsRequestPromptModalOpen(true);
  const closeRequestPromptModal = () => setIsRequestPromptModalOpen(false);

  const logout = async () => {
    try {
      await auth.signOut();
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };
  
  const getPromptText = async (promptId: string): Promise<PromptTextResult> => {
    // This simulates a secure Cloud Function call ('getPromptText') that reads from prompts_secret.
    // It does NOT deduct credits and is used for displaying the prompt text freely.
    console.log(`Simulating getPromptText for ${promptId}`);
    const prompt = MOCK_PROMPTS.find(p => p.id === promptId);
    if (prompt) {
        return {
            prompt: prompt.prompt || '',
            negativePrompt: prompt.negativePrompt
        };
    }
    return null;
  };

  const quickCopyPrompt = async (promptId: string): Promise<boolean> => {
    // This simulates the 'quickCopy' callable function.
    if (!isAuthenticated) {
      openLoginModal();
      return false;
    }
    // 1. Check and deduct credits.
    if (!deductCredits(CREDIT_COSTS.quick_copy)) {
        openPurchaseModal();
        return false;
    }
    
    // 2. Get the text (as this is a trusted server-side environment).
    const promptDetails = await getPromptText(promptId);
    if (promptDetails) {
        const fullText = `${promptDetails.prompt}${promptDetails.negativePrompt ? ` --no ${promptDetails.negativePrompt}` : ''}`;
        // 3. Copy to clipboard.
        navigator.clipboard.writeText(fullText);
        return true;
    }
    // In a real app, we should refund the credit if this part fails.
    console.error("Failed to get prompt text after deducting credit for quick copy.");
    return false;
  };

  const toggleFavoritePrompt = (promptId: string) => {
    if (!user) {
        openLoginModal();
        return;
    }
    setFavoritePrompts(prev => {
        const newFavorites = new Set(prev);
        if (newFavorites.has(promptId)) {
            newFavorites.delete(promptId);
        } else {
            newFavorites.add(promptId);
        }
        localStorage.setItem(`vyblink_favorites_${user.uid}`, JSON.stringify(Array.from(newFavorites)));
        return newFavorites;
    });
  };


  const value: AppContextType = {
    lang,
    setLang,
    t,
    user,
    isAuthenticated,
    credits,
    login: openLoginModal,
    logout,
    deductCredits,
    isLoginModalOpen,
    closeLoginModal,
    isPurchaseModalOpen,
    openPurchaseModal,
    closePurchaseModal,
    isRequestPromptModalOpen,
    openRequestPromptModal,
    closeRequestPromptModal,
    loading,
    assistantPrompt,
    setAssistantPrompt,
    updateUser,
    getPromptText,
    quickCopyPrompt,
    isAdmin,
    favoritePrompts,
    toggleFavoritePrompt,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};