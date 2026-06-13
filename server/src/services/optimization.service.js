const colorHarmony = {
    black: ["white", "grey", "blue", "brown", "red", "green", "yellow", "purple", "pink"],
    white: ["black", "blue", "brown", "grey", "red", "green", "yellow", "purple", "pink"],
    blue: ["white", "black", "grey", "brown"],
    grey: ["black", "white", "blue", "red", "pink"],
    brown: ["white", "blue", "black", "green"],
    red: ["black", "white", "blue", "grey"],
    green: ["black", "white", "brown", "grey"],
    yellow: ["black", "white", "blue"],
    purple: ["black", "white", "grey"],
    pink: ["white", "black", "grey", "blue"],
    multi: ["black", "white", "blue", "grey", "brown", "red", "green", "yellow", "purple", "pink"]
};
  
function calculateEnergy(outfit, mood, occasion, weather) {
    // In Simulated Annealing, we want to MINIMIZE energy
    let energy = 1000;
  
    const { top, bottom, outerwear, footwear } = outfit;
  
    const tc = top?.attributes?.primaryColor?.toLowerCase() || "multi";
    const bc = bottom?.attributes?.primaryColor?.toLowerCase() || "multi";
  
    // Color Harmony Evaluation
    if (tc && bc && colorHarmony[tc]?.includes(bc)) {
        energy -= 200; // Strong color match
    } else if (tc !== bc) {
        energy -= 50;  // Okay, different colors
    } else if (tc === bc) {
        energy += 100; // Penalty for matching top/bottom colors completely unless it's a suit
    }
  
    // Occasion context matching
    const checkOccasion = (item) => item?.attributes?.style?.includes(occasion);
    if (top && checkOccasion(top)) energy -= 150;
    if (bottom && checkOccasion(bottom)) energy -= 150;
    if (outerwear && checkOccasion(outerwear)) energy -= 100;
    if (footwear && checkOccasion(footwear)) energy -= 100;
  
    // Weather context matching (if provided)
    if (weather) {
        const checkWeather = (item) => item?.attributes?.season?.includes(weather) || item?.attributes?.season?.includes("All");
        if (top && checkWeather(top)) energy -= 100;
        else if (top) energy += 100; // Penalize wrong weather
        
        if (bottom && checkWeather(bottom)) energy -= 100;
        else if (bottom) energy += 100;
        
        if (outerwear && checkWeather(outerwear)) energy -= 80;
    }
  
    // Pattern mismatch penalty (two strong patterns clash)
    const tp = top?.attributes?.pattern;
    const bp = bottom?.attributes?.pattern;
    if (tp && bp && tp !== "Solid" && bp !== "Solid") {
        energy += 200; // Too loud
    }
  
    // Add randomness for "Creative" mood or strictness for "Formal"
    if (mood === "Creative") {
        energy += (Math.random() * 100 - 50); // Embrace chaos
    } else if (mood === "Minimalist") {
        if (tc === "black" || tc === "white" || bc === "black" || bc === "white") {
            energy -= 100;
        }
    }
  
    return energy;
}
  
function mutateOutfit(currentOutfit, inventory) {
    const categories = ["top", "bottom", "outerwear", "footwear"];
    const categoryToMutate = categories[Math.floor(Math.random() * categories.length)];
    
    // Not all outfits need outerwear or footwear in our logic
    if (!inventory[categoryToMutate] || inventory[categoryToMutate].length === 0) {
        return { ...currentOutfit };
    }
  
    const items = inventory[categoryToMutate];
    const randomItem = items[Math.floor(Math.random() * items.length)];
  
    return {
        ...currentOutfit,
        [categoryToMutate]: randomItem
    };
}
  
exports.optimizeWardrobe = (inventory, params) => {
    const { mood = "Confident", occasion, weather } = params;
    
    // Validate we have minimum inventory
    if (!inventory.top?.length || !inventory.bottom?.length) {
        return [];
    }
  
    let currentOutfit = {
        top: inventory.top[Math.floor(Math.random() * inventory.top.length)],
        bottom: inventory.bottom[Math.floor(Math.random() * inventory.bottom.length)],
        outerwear: inventory.outerwear?.length ? inventory.outerwear[Math.floor(Math.random() * inventory.outerwear.length)] : null,
        footwear: inventory.footwear?.length ? inventory.footwear[Math.floor(Math.random() * inventory.footwear.length)] : null
    };
  
    let currentEnergy = calculateEnergy(currentOutfit, mood, occasion, weather);
    
    // Keep track of best outfits found
    const bestOutfits = [];
    
    let temperature = 100.0;
    const coolingRate = 0.95;
    const iterations = 500; // Quantum-inspired deep search
  
    for (let i = 0; i < iterations; i++) {
        const nextOutfit = mutateOutfit(currentOutfit, inventory);
        const nextEnergy = calculateEnergy(nextOutfit, mood, occasion, weather);
  
        // Simulated Annealing transition probability
        if (nextEnergy < currentEnergy || Math.exp((currentEnergy - nextEnergy) / temperature) > Math.random()) {
            currentOutfit = nextOutfit;
            currentEnergy = nextEnergy;
            
            // Score for sorting later (inverse of energy)
            const score = 1000 - currentEnergy;
            
            // Check if unique representation already exists in bestOutfits
            const key = `${currentOutfit.top?._id}-${currentOutfit.bottom?._id}-${currentOutfit.outerwear?._id}`;
            const exists = bestOutfits.find(o => o.key === key);
            
            if (!exists) {
                bestOutfits.push({ ...currentOutfit, score, key });
            }
        }
  
        temperature *= coolingRate;
    }
  
    // Sort and return the absolute finest results
    return bestOutfits
        .sort((a, b) => b.score - a.score)
        .slice(0, 5) // Return top 5 optimized outfits
        .map(o => {
            const { key, ...outfitData } = o;
            return outfitData;
        });
};
