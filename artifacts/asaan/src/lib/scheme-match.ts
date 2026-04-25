import { Scheme, SCHEMES } from '../data/schemes';
import { Profile } from './store';

export const matchSchemes = (profile: Profile): Scheme[] => {
  if (!profile.income || !profile.occupation) return [];

  const matched = SCHEMES.filter(scheme => {
    // Check income
    if (profile.income && profile.income > scheme.eligibility.max_income) return false;

    // Check occupation
    if (scheme.eligibility.occupation.length > 0 && !scheme.eligibility.occupation.includes("any")) {
      const occMatch = profile.occupation 
        ? scheme.eligibility.occupation.includes(profile.occupation.toLowerCase())
        : false;
      if (!occMatch) return false;
    }

    // Check gender if required
    // Assuming profile has no gender right now for main user, so we ignore gender strict match
    // Family member could have gender.
    return true;
  });

  return matched.sort((a, b) => b.amount - a.amount);
};
