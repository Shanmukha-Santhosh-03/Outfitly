import React, { useState, useEffect } from "react";
import API from "../../api/axios";
import { 
  AutoAwesome, 
  Collections, 
  Favorite, 
  FavoriteBorder, 
  Share, 
  Bookmark, 
  BookmarkBorder,
  MoreHoriz,
  AutoFixHigh,
  Explore
} from "@mui/icons-material";

const Catalogue = () => {
  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [activeTab, setActiveTab] = useState("Explore");

  useEffect(() => {
    // Generate some "Catalogue" items from existing wardrobe combinations
    const fetchCatalogue = async () => {
      try {
        setLoading(true);
        // We'll use the build-your-look endpoint to get some curated logic
        const res = await API.post("/outfits/build-your-look", {
           mood: "Creative",
           occasion: "Casual",
           weather: "All"
        });
        setItems(res.data || []);
      } catch (err) {
        console.error("Failed to fetch catalogue", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCatalogue();
  }, []);

  return (
    <div className="space-y-8 animate-fade-in pb-20">
      <header className="flex flex-col md:flex-row md:items-end justify-between border-b border-[#2C2C2E] pb-8 gap-6">
        <div>
          <h2 className="text-sm tracking-[0.2em] text-text-secondary uppercase mb-3 font-bold">Style Inspiration</h2>
          <h1 className="text-5xl font-heading text-white flex items-center gap-4">
            Catalogue <Collections className="text-primary" />
          </h1>
        </div>
        <div className="flex bg-surface p-1 rounded-2xl border border-[#2C2C2E]">
          {["Explore", "Saved", "Trending"].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === tab ? "bg-primary text-background shadow-lg" : "text-text-secondary hover:text-white"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </header>

      {loading ? (
        <div className="py-40 flex flex-col items-center justify-center gap-4 text-text-secondary">
          <AutoFixHigh className="animate-spin text-4xl text-primary/40" />
          <p className="animate-pulse">Curating your style catalogue...</p>
        </div>
      ) : items.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {items.map((outfit, idx) => (
            <div key={idx} className="group bg-surface rounded-[40px] border border-[#2C2C2E] overflow-hidden hover:border-primary/40 transition-all duration-700 hover:shadow-[0_40px_80px_rgba(0,0,0,0.5)]">
              {/* Image Collage Area */}
              <div className="aspect-[4/5] bg-background p-8 relative overflow-hidden">
                 {/* Decorative background number */}
                 <div className="absolute -top-10 -left-10 text-[200px] font-heading text-white/[0.02] select-none pointer-events-none">{idx + 1}</div>
                 
                 <div className="grid grid-cols-2 grid-rows-2 gap-4 h-full relative z-10">
                    {["top", "bottom", "outerwear", "footwear"].map(cat => (
                      <div key={cat} className="bg-[#0F0F10] rounded-3xl border border-[#2C2C2E] p-4 flex items-center justify-center overflow-hidden hover:scale-105 transition-transform duration-500 shadow-xl">
                        {outfit[cat] ? (
                          <img 
                            src={outfit[cat].imageUrl} 
                            alt={cat} 
                            className="w-full h-full object-contain filter drop-shadow-2xl"
                          />
                        ) : (
                          <div className="text-[10px] uppercase text-text-secondary tracking-widest opacity-30">{cat}</div>
                        )}
                      </div>
                    ))}
                 </div>

                 {/* Top Badge */}
                 <div className="absolute top-6 right-6 flex items-center gap-2">
                    <div className="px-4 py-1.5 bg-background/80 backdrop-blur-md border border-white/10 rounded-full text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-2 shadow-2xl">
                       <Explore className="text-primary text-xs" /> New Concept
                    </div>
                 </div>
              </div>

              {/* Info Area */}
              <div className="p-8 space-y-6">
                <div className="flex justify-between items-start">
                   <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-primary font-bold mb-2">Style Curator</p>
                      <h3 className="text-2xl font-heading text-white leading-tight">
                         The {outfit.top?.attributes?.primaryColor || 'Neutral'} Modernist
                      </h3>
                   </div>
                   <button className="text-text-secondary hover:text-white transition-colors">
                      <MoreHoriz />
                   </button>
                </div>

                <p className="text-sm text-text-secondary leading-relaxed italic border-l-2 border-primary/20 pl-4">
                  "{outfit.description || 'A perfectly balanced look that combines comfort with architectural silhouettes.'}"
                </p>

                <div className="flex items-center justify-between pt-4">
                  <div className="flex -space-x-3">
                     {[...Array(3)].map((_, i) => (
                        <div key={i} className="w-8 h-8 rounded-full border-2 border-surface overflow-hidden bg-background flex items-center justify-center">
                           <Person style={{ fontSize: 16 }} className="text-text-secondary" />
                        </div>
                     ))}
                     <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-[10px] font-bold text-primary border-2 border-surface">
                        +12
                     </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <button className="flex items-center gap-2 text-red-500 hover:scale-110 transition-transform">
                      <FavoriteBorder fontSize="small" /> <span className="text-xs font-bold">2.4k</span>
                    </button>
                    <button className="flex items-center gap-2 text-text-secondary hover:text-primary transition-colors">
                      <BookmarkBorder fontSize="small" />
                    </button>
                    <button className="flex items-center gap-2 text-text-secondary hover:text-white transition-colors">
                      <Share fontSize="small" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-40 text-center space-y-6">
          <Collections sx={{ fontSize: 80, opacity: 0.1 }} />
          <h3 className="text-2xl font-heading text-white">Your Catalogue is Empty</h3>
          <p className="text-text-secondary max-w-sm mx-auto">Digitize more clothes and start generating looks to fill your style catalogue.</p>
          <button className="px-8 py-3 bg-primary text-background font-bold rounded-2xl hover:scale-105 active:scale-95 transition-all">
            Go to Outfit Studio
          </button>
        </div>
      )}
    </div>
  );
};

// Internal icon proxy because I missed importing Person
const Person = (props) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" {...props}>
    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
  </svg>
);

export default Catalogue;
