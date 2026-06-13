import React, { useState, useEffect } from "react";
import API from "../../api/axios";
import { 
  Delete, 
  VolunteerActivism, 
  FactCheck, 
  CheckCircle,
  History,
  Info
} from "@mui/icons-material";

const PurgeEngine = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [inactivityThreshold, setInactivityThreshold] = useState(12);

  const fetchRecommendations = async (threshold) => {
    try {
      setLoading(true);
      const res = await API.get(`/purge/recommendations?inactivityThreshold=${threshold}`);
      setRecommendations(res.data);
    } catch (err) {
      console.error("Failed to fetch recommendations", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchRecommendations(inactivityThreshold);
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [inactivityThreshold]);

  const handleAction = async (action, id) => {
    try {
      if (action === "wear") {
        await API.post(`/purge/wear/${id}`);
      } else if (action === "donate") {
        await API.post(`/purge/donate/${id}`);
      } else if (action === "purge") {
        if (window.confirm("Are you sure you want to permanently remove this item?")) {
          await API.delete(`/purge/purge/${id}`);
        } else {
            return;
        }
      }
      fetchRecommendations(inactivityThreshold);
    } catch (err) {
      console.error(`Action ${action} failed`, err);
    }
  };

  const filteredItems = filter === "All" 
    ? recommendations 
    : recommendations.filter(item => item.recommendation.suggestion === filter);

  const getIcon = (suggestion) => {
    switch (suggestion) {
      case "Purge": return <Delete className="text-red-500" />;
      case "Donate": return <VolunteerActivism className="text-primary" />;
      case "Review": return <FactCheck className="text-orange-400" />;
      default: return <CheckCircle className="text-green-500" />;
    }
  };

  const getBadgeStyle = (suggestion) => {
    switch (suggestion) {
      case "Purge": return "bg-red-500/10 text-red-500 border-red-500/20";
      case "Donate": return "bg-primary/10 text-primary border-primary/20";
      case "Review": return "bg-orange-500/10 text-orange-500 border-orange-500/20";
      default: return "bg-green-500/10 text-green-500 border-green-500/20";
    }
  };

  if (loading) return <div className="py-20 flex justify-center text-text-secondary">Analyzing your wardrobe patterns...</div>;

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      <header className="flex justify-between items-end border-b border-[#2C2C2E] pb-6">
        <div>
          <h2 className="text-sm tracking-widest text-text-secondary uppercase mb-2">Wardrobe Optimizer</h2>
          <h1 className="text-4xl font-heading text-white">Donation & Purge Engine</h1>
          <p className="text-text-secondary mt-2 max-w-2xl">
            Our AI analyzes usage frequency, inactivity periods, and item condition to help you maintain a sustainable, high-utility wardrobe.
          </p>
        </div>
      </header>

      {/* Filters and Controls */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 pb-2">
        <div className="flex gap-4 overflow-x-auto w-full lg:w-auto pb-2 lg:pb-0 hide-scrollbar">
          {["All", "Donate", "Purge", "Review", "Keep"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-6 py-2 rounded-full text-sm whitespace-nowrap transition-all ${
                filter === f
                  ? "bg-primary text-background font-medium"
                  : "bg-surface border border-[#2C2C2E] text-text-secondary hover:text-white"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 bg-surface px-5 py-2.5 rounded-2xl border border-[#2C2C2E] w-full lg:w-auto shadow-sm">
          <span className="text-sm text-text-secondary whitespace-nowrap font-medium">Inactivity:</span>
          <input 
            type="range" 
            min="1" 
            max="24" 
            value={inactivityThreshold} 
            onChange={(e) => setInactivityThreshold(e.target.value)}
            className="flex-1 lg:w-48 accent-primary h-1.5 bg-[#2C2C2E] rounded-lg appearance-none cursor-pointer" 
          />
          <span className="text-sm text-white font-medium w-16 text-right">{inactivityThreshold} mo</span>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredItems.map((item) => (
          <div key={item._id} className="bg-surface rounded-2xl border border-[#2C2C2E] overflow-hidden flex flex-col group transition-all hover:border-primary/30">
            <div className="relative aspect-[4/5] bg-[#0F0F10] p-4 flex items-center justify-center">
              <img src={item.imageUrl} alt={item.attributes.type} className="w-full h-full object-contain filter drop-shadow-lg group-hover:scale-105 transition-transform duration-500" />
              <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${getBadgeStyle(item.recommendation.suggestion)}`}>
                {item.recommendation.suggestion}
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-2">
                <div>
                   <h3 className="text-white font-medium capitalize">{item.attributes.primaryColor} {item.attributes.type}</h3>
                   <p className="text-text-secondary text-xs">{item.attributes.condition} Condition</p>
                </div>
                {getIcon(item.recommendation.suggestion)}
              </div>

              <div className="bg-[#0F0F10] rounded-xl p-3 my-4 flex-1">
                <div className="flex items-start gap-2">
                  <Info className="text-primary mt-0.5" sx={{ fontSize: 14 }} />
                  <p className="text-[11px] text-text-secondary leading-normal">
                    {item.recommendation.reason}
                  </p>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#2C2C2E] pt-3">
                   <div className="text-center">
                      <p className="text-[10px] text-text-secondary uppercase">Worn</p>
                      <p className="text-xs text-white font-medium">{item.usage.timesWorn} times</p>
                   </div>
                   <div className="text-center border-l border-[#2C2C2E]">
                      <p className="text-[10px] text-text-secondary uppercase">Last Worn</p>
                      <p className="text-xs text-white font-medium">
                        {item.usage.lastWornAt ? new Date(item.usage.lastWornAt).toLocaleDateString() : "Never"}
                      </p>
                   </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-auto pt-2">
                <button 
                  onClick={() => handleAction("wear", item._id)}
                  className="flex items-center justify-center gap-2 py-2 bg-background border border-[#2C2C2E] text-white rounded-lg text-xs hover:border-primary transition-colors"
                >
                  <History sx={{ fontSize: 16 }} /> Mark Worn
                </button>
                
                {item.recommendation.suggestion === "Donate" && (
                  <button 
                    onClick={() => handleAction("donate", item._id)}
                    className="flex items-center justify-center gap-2 py-2 bg-primary text-background font-bold rounded-lg text-xs hover:bg-primary/90 transition-colors"
                  >
                    <VolunteerActivism sx={{ fontSize: 16 }} /> Donate
                  </button>
                )}

                {item.recommendation.suggestion === "Purge" && (
                  <button 
                    onClick={() => handleAction("purge", item._id)}
                    className="flex items-center justify-center gap-2 py-2 bg-red-500 text-white font-bold rounded-lg text-xs hover:bg-red-600 transition-colors"
                  >
                    <Delete sx={{ fontSize: 16 }} /> Purge
                  </button>
                )}

                {(item.recommendation.suggestion === "Review" || item.recommendation.suggestion === "Keep") && (
                   <button 
                    onClick={() => handleAction("purge", item._id)}
                    className="flex items-center justify-center gap-2 py-2 bg-background border border-[#2C2C2E] text-text-secondary hover:text-red-500 hover:border-red-500/30 rounded-lg text-xs transition-colors"
                  >
                    <Delete sx={{ fontSize: 16 }} /> Remove
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="text-center py-24 text-text-secondary border border-dashed border-[#2C2C2E] rounded-3xl bg-surface/30">
          <CheckCircle sx={{ fontSize: 48, mb: 4 }} className="opacity-20" />
          <p className="text-xl font-heading mb-2 text-white">Your wardrobe is optimized</p>
          <p className="text-sm">No items currently match the "{filter}" criteria.</p>
        </div>
      )}
    </div>
  );
};

export default PurgeEngine;
