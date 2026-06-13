import React, { useState } from "react";
import API from "../../api/axios";
import { AutoAwesome, Refresh, NavigateNext, NavigateBefore, Style, ErrorOutline } from "@mui/icons-material";

const BuildYourLook = () => {
  const [loading, setLoading] = useState(false);
  const [outfits, setOutfits] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [error, setError] = useState(null);

  const [mood, setMood] = useState("Confident");
  const [occasion, setOccasion] = useState("Casual");
  const [weather, setWeather] = useState("All");

  const moods = ["Creative", "Confident", "Relaxed", "Energetic", "Minimalist"];
  const occasions = ["Casual", "Formal", "Party", "Ethnic"];
  const weathers = ["Summer", "Winter", "All"];

  const handleGenerate = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const payload = {
        mood,
        occasion,
        weather
      };

      const response = await API.post("/outfits/build-your-look", payload);
      setOutfits(response.data);
      setActiveIdx(0);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Could not generate outfit. Ensure you have matching items in your wardrobe.");
      setOutfits([]);
    } finally {
      setLoading(false);
    }
  };

  const currentOutfit = outfits[activeIdx];

  return (
    <div className="space-y-8 animate-fade-in pb-10 min-h-[calc(100vh-100px)] flex flex-col">
      <header className="flex justify-between items-end border-b border-[#2C2C2E] pb-6">
        <div>
          <h2 className="text-sm tracking-widest text-text-secondary uppercase mb-2">AI Stylist</h2>
          <h1 className="text-4xl font-heading text-white flex items-center gap-3">
            Outfit Studio <AutoAwesome className="text-primary" />
          </h1>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row gap-8">
        {/* Filters Panel */}
        <div className="lg:w-1/3 bg-surface rounded-3xl p-8 border border-[#2C2C2E] h-fit">
          <p className="text-text-secondary text-sm mb-8 leading-relaxed">
            Tell the AI how you want to feel and where you're going. We'll curate the perfect look from your wardrobe.
          </p>

          <div className="space-y-8">
            {/* Mood */}
            <div>
              <h3 className="text-xs uppercase tracking-widest text-text-secondary mb-4 font-medium">Desired Mood</h3>
              <div className="flex flex-wrap gap-2">
                {moods.map(m => (
                  <button
                    key={m}
                    onClick={() => setMood(m)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      mood === m ? "bg-primary text-background" : "bg-background border border-[#2C2C2E] text-text-secondary hover:text-white"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Occasion */}
            <div>
              <h3 className="text-xs uppercase tracking-widest text-text-secondary mb-4 font-medium">Occasion</h3>
              <div className="flex flex-wrap gap-2">
                {occasions.map(o => (
                  <button
                    key={o}
                    onClick={() => setOccasion(o)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      occasion === o ? "bg-primary text-background" : "bg-background border border-[#2C2C2E] text-text-secondary hover:text-white"
                    }`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>

            {/* Weather */}
            <div>
              <h3 className="text-xs uppercase tracking-widest text-text-secondary mb-4 font-medium">Weather Context</h3>
              <div className="flex flex-wrap gap-2">
                {weathers.map(w => (
                  <button
                    key={w}
                    onClick={() => setWeather(w)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      weather === w ? "bg-primary text-background" : "bg-background border border-[#2C2C2E] text-text-secondary hover:text-white"
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-10 pt-8 border-t border-[#2C2C2E]">
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="w-full py-4 bg-primary text-background text-lg font-medium rounded-2xl hover:bg-primary/90 transition-all flex justify-center items-center gap-2 shadow-lg active:scale-[0.98]"
            >
              {loading ? "Styling..." : <><AutoAwesome /> Generate Look</>}
            </button>
          </div>
        </div>

        {/* Outfit Preview Area */}
        <div className="lg:w-2/3 bg-surface rounded-3xl border border-[#2C2C2E] p-8 flex flex-col shadow-2xl relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] pointer-events-none"></div>

          {loading ? (
             <div className="flex-1 flex flex-col items-center justify-center min-h-[500px]">
                <AutoAwesome className="text-primary animate-pulse text-6xl mb-4" />
                <p className="text-text-secondary animate-pulse">Curating pieces from your wardrobe...</p>
             </div>
          ) : error ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 min-h-[500px]">
              <ErrorOutline className="text-red-500/50 text-7xl mb-6" />
              <h3 className="text-xl font-heading text-white mb-2">Styling Issue</h3>
              <p className="max-w-xs text-text-secondary">{error}</p>
              <button 
                onClick={() => window.location.href = '/addclothes'}
                className="mt-6 text-primary hover:underline font-medium"
              >
                Add more items to your wardrobe
              </button>
            </div>
          ) : outfits.length > 0 && currentOutfit ? (
             <div className="flex-1 flex flex-col min-h-[500px] animate-fade-in relative z-10">
                <div className="flex justify-between items-center mb-8">
                   <div>
                      <h3 className="text-2xl font-heading text-white">Look {activeIdx + 1} of {outfits.length}</h3>
                      <p className="text-sm text-primary mt-1 italic">"{currentOutfit.description || 'A perfectly matched ensemble for you.'}"</p>
                   </div>
                   <div className="flex gap-2">
                      <button 
                         disabled={activeIdx === 0}
                         onClick={() => setActiveIdx(prev => prev - 1)}
                         className="p-2 rounded-full border border-[#2C2C2E] text-text-secondary hover:text-white hover:bg-background disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                      >
                         <NavigateBefore />
                      </button>
                      <button 
                         disabled={activeIdx === outfits.length - 1}
                         onClick={() => setActiveIdx(prev => prev + 1)}
                         className="p-2 rounded-full border border-[#2C2C2E] text-text-secondary hover:text-white hover:bg-background disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                      >
                         <NavigateNext />
                      </button>
                   </div>
                </div>

                <div className="flex-1 flex items-center justify-center">
                   <div className="grid grid-cols-2 gap-8 max-w-2xl w-full">
                      {["top", "bottom", "outerwear", "footwear"].map(cat => {
                        const item = currentOutfit[cat];
                        if (!item) return null;
                        
                        return (
                           <div key={cat} className="group flex flex-col items-center">
                              <p className="text-[10px] uppercase tracking-widest text-text-secondary mb-3 font-bold">{cat}</p>
                              <div className="w-44 h-56 bg-[#0F0F10] rounded-2xl border border-[#2C2C2E] p-4 flex items-center justify-center overflow-hidden relative shadow-inner">
                                 <img 
                                    src={item.imageUrl} 
                                    alt={cat} 
                                    className="w-full h-full object-contain filter drop-shadow-xl group-hover:scale-110 transition-transform duration-700"
                                 />
                              </div>
                              <p className="mt-3 text-xs text-center text-text-secondary capitalize font-medium">{item.attributes?.primaryColor} {item.attributes?.type}</p>
                           </div>
                        )
                      })}
                   </div>
                </div>

                <div className="mt-8 pt-6 border-t border-[#2C2C2E] flex justify-center">
                   <button 
                      onClick={handleGenerate}
                      className="px-8 py-3 bg-background border border-primary text-primary rounded-full hover:bg-primary hover:text-background font-medium transition-all flex items-center gap-2 hover:shadow-[0_0_20px_rgba(var(--color-primary-rgb),0.3)]"
                   >
                      <Refresh fontSize="small" /> Try another variation
                   </button>
                </div>
             </div>
          ) : (
             <div className="flex-1 flex flex-col items-center justify-center text-center text-text-secondary min-h-[500px]">
                <Style className="text-[#2C2C2E] text-8xl mb-6 opacity-50" />
                <h3 className="text-xl font-heading text-white mb-2">Ready to style</h3>
                <p className="max-w-xs">Select your mood, occasion, and weather preferences, then click "Generate Look".</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BuildYourLook;
