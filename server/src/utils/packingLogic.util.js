exports.calculatePackingBudget = (durationDays, suitcaseSize, packingMode) => {
  let budget = {
    bottomsLimit: 1,
    outerwearLimit: 1,
    topsLimit: durationDays, // Default
    footwearLimit: 2
  };

  switch (packingMode) {
    case "Minimalist":
      // 1 bottom for every 4 days, 1 top for every 2 days (assumes washing/multipurpose)
      budget.bottomsLimit = Math.max(1, Math.ceil(durationDays / 4));
      budget.topsLimit = Math.max(1, Math.ceil(durationDays / 2));
      budget.outerwearLimit = 1; 
      budget.footwearLimit = 1; // Wear one, pack zero
      break;

    case "Balanced":
      // 1 bottom for every 2-3 days, fresh top daily
      budget.bottomsLimit = Math.max(1, Math.ceil(durationDays / 2.5));
      budget.topsLimit = durationDays;
      budget.outerwearLimit = durationDays > 3 ? 1 : 0; // Only suggest jacket for longer trips or cold weather
      budget.footwearLimit = 2;
      break;

    case "Fresh Look":
      // 1 unique item for every single day/activity
      budget.bottomsLimit = durationDays;
      budget.topsLimit = durationDays;
      budget.outerwearLimit = Math.max(1, Math.ceil(durationDays / 3));
      budget.footwearLimit = Math.min(4, durationDays); 
      break;

    default:
      budget.bottomsLimit = Math.max(1, Math.ceil(durationDays / 3));
      budget.topsLimit = durationDays;
  }

  // Final Carry-on override: Suitcase physically limits the budget regardless of mode
  if (suitcaseSize === "Carry-on") {
    budget.bottomsLimit = Math.min(budget.bottomsLimit, 2);
    budget.footwearLimit = Math.min(budget.footwearLimit, 2);
    budget.outerwearLimit = Math.min(budget.outerwearLimit, 1);
  }

  return budget;
};
