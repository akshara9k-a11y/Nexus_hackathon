import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Profile {
  state?: string;
  income?: number;
  age?: number;
  occupation?: string;
  familySize?: number;
}

export interface FamilyMember {
  id: string;
  name: string;
  age: number;
  gender: string;
  occupation: string;
}

export interface StoreState {
  profile: Profile;
  points: number;
  earnedActions: string[];
  familyMembers: FamilyMember[];
  aiRecommendedSchemeIds: number[];
  lastAiSummary: string;
  setProfile: (profile: Partial<Profile>) => void;
  addPoints: (actionId: string, amount: number) => boolean; // Returns true if points were added
  addFamilyMember: (member: Omit<FamilyMember, 'id'>) => void;
  setAiRecommendations: (schemeIds: number[], summary: string) => void;
}

const defaultProfile: Profile = {
  state: 'Maharashtra',
  income: 180000,
  age: 34,
  occupation: 'farmer',
  familySize: 4
};

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      profile: defaultProfile,
      points: 0,
      earnedActions: [],
      familyMembers: [],
      aiRecommendedSchemeIds: [],
      lastAiSummary: "",
      setProfile: (newProfile) => set((state) => ({ profile: { ...state.profile, ...newProfile } })),
      setAiRecommendations: (schemeIds, summary) => set({ aiRecommendedSchemeIds: schemeIds, lastAiSummary: summary }),
      addPoints: (actionId, amount) => {
        const state = get();
        if (state.earnedActions.includes(actionId)) {
          return false; // Already earned
        }
        set({
          points: state.points + amount,
          earnedActions: [...state.earnedActions, actionId]
        });
        return true;
      },
      addFamilyMember: (member) => set((state) => ({
        familyMembers: [...state.familyMembers, { ...member, id: Math.random().toString(36).substring(7) }]
      }))
    }),
    {
      name: 'asaan-storage',
    }
  )
);
