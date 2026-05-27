// Activity level multipliers for TDEE
const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,      // desk job, little/no exercise
  light: 1.375,        // light exercise 1-3 days/week
  moderate: 1.55,      // moderate exercise 3-5 days/week
  active: 1.725,       // hard exercise 6-7 days/week
  veryActive: 1.9,     // physical job + hard daily exercise
};

// Calorie adjustments per goal
const GOAL_ADJUSTMENTS = {
  loseFat: -500,       // 1 lb/week deficit
  maintain: 0,
  buildMuscle: +300,   // lean bulk surplus
};

// Protein/fat targets in grams per lb of bodyweight
const MACRO_TARGETS = {
  loseFat:      { protein: 1.0,  fat: 0.35 },
  maintain:     { protein: 0.75, fat: 0.35 },
  buildMuscle:  { protein: 0.9,  fat: 0.4  },
};

export function calculateMacros(profile, currentWeightLbs) {
  const { heightFeet, heightInches, age, gender, activityLevel, goal, bodyFat } = profile;
  const weight = currentWeightLbs;

  const weightKg = weight * 0.453592;
  const totalInches = heightFeet * 12 + heightInches;
  const heightCm = totalInches * 2.54;

  // --- BMR ---
  // If body fat % is provided, use Katch-McArdle (doesn't need gender, more accurate)
  // Otherwise fall back to Mifflin-St Jeor
  let bmr;
  if (bodyFat) {
    const lbmKg = weightKg * (1 - bodyFat / 100);
    bmr = 370 + 21.6 * lbmKg;
  } else {
    if (gender === 'male') {
      bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + 5;
    } else {
      bmr = 10 * weightKg + 6.25 * heightCm - 5 * age - 161;
    }
  }

  // --- TDEE ---
  const tdee = bmr * (ACTIVITY_MULTIPLIERS[activityLevel] ?? 1.2);

  // --- Target calories ---
  const targetCalories = tdee + (GOAL_ADJUSTMENTS[goal] ?? 0);

  // --- Macros ---
  const targets = MACRO_TARGETS[goal] ?? MACRO_TARGETS.maintain;
  const proteinG = Math.round(weight * targets.protein);
  const fatG = Math.round(weight * targets.fat);
  const carbCals = targetCalories - proteinG * 4 - fatG * 9;
  const carbG = Math.max(0, Math.round(carbCals / 4));

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    targetCalories: Math.round(targetCalories),
    protein: proteinG,
    carbs: carbG,
    fat: fatG,
  };
}
