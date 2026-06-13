import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../../api/axios";
import { Style, AddCircleOutline, Assessment } from "@mui/icons-material";

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalItems: 0,
    tops: 0,
    bottoms: 0,
    accessories: 0,
  });
  
  const [dailyOutfit, setDailyOutfit] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsRes = await API.get("/dashboard/stats");
        setStats(statsRes.data);
        
        try {
          const outfitRes = await API.get("outfits/generate");
          if (outfitRes.data && outfitRes.data.length > 0) {
            setDailyOutfit(outfitRes.data[0]);
          }
        } catch (e) {
             console.log("No outfits found");
        }
      } catch (err) {
        console.error("Failed to fetch dashboard data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-10 animate-fade-in pb-10">
      <header className="flex justify-between items-end border-b border-[#2C2C2E] pb-6">
        <div>
          <h2 className="text-sm tracking-widest text-text-secondary uppercase mb-2">Welcome Back</h2>
          <h1 className="text-4xl font-heading text-white">Your Wardrobe Overview</h1>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Today's Outfit (Hero Card) */}
        <div className="lg:col-span-2">
          <div className="bg-surface rounded-2xl p-8 border border-[#2C2C2E] h-full relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10 group-hover:bg-primary/10 transition-colors duration-500"></div>
            
            <h3 className="text-2xl font-heading mb-6 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-primary block"></span> 
              Today's Recommended Look
            </h3>
            
            {loading ? (
               <div className="h-64 flex items-center justify-center text-text-secondary">Analyzing wardrobe...</div>
            ) : dailyOutfit ? (
               <div className="flex gap-6 items-center">
                  <div className="relative group-hover:-translate-y-2 transition-transform duration-500">
                    <img src={dailyOutfit.top.imageUrl} alt="Top" className="w-48 h-64 object-cover rounded-xl shadow-lg border border-[#2C2C2E]/50" />
                  </div>
                  <div className="relative mt-12 group-hover:-translate-y-2 transition-transform duration-500 delay-75">
                     <img src={dailyOutfit.bottom.imageUrl} alt="Bottom" className="w-48 h-64 object-cover rounded-xl shadow-lg border border-[#2C2C2E]/50" />
                  </div>
                  <div className="flex-1 ml-6">
                     <h4 className="text-xl font-medium text-primary mb-2">Casual Elegance</h4>
                     <p className="text-text-secondary text-sm mb-6 max-w-[200px] leading-relaxed">
                        Based on today's weather and your recent preferences, this combination offers a perfect balance.
                     </p>
                     <button onClick={() => navigate('/build-your-look')} className="px-6 py-3 border border-primary text-primary hover:bg-primary hover:text-background rounded-full text-sm font-medium transition-colors">
                        Explore Alternatives
                     </button>
                  </div>
               </div>
            ) : (
               <div className="h-40 flex flex-col items-center justify-center text-text-secondary border border-dashed border-[#2C2C2E] rounded-xl">
                  <p className="mb-4">Not enough items to generate a look.</p>
                  <button onClick={() => navigate('/addclothes')} className="text-primary hover:underline">Add Clothes</button>
               </div>
            )}
          </div>
        </div>

        {/* Quick Actions & Insights Summary */}
        <div className="flex flex-col gap-6">
           
           {/* Insights Summary */}
           <div className="bg-surface rounded-2xl p-6 border border-[#2C2C2E]">
              <h3 className="text-lg font-medium mb-6 flex justify-between items-center text-white">
                 Wardrobe Insights 
                 <Assessment fontSize="small" className="text-primary" />
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                 <div className="p-4 bg-background rounded-xl border border-[#2C2C2E]">
                    <p className="text-xs text-text-secondary uppercase tracking-wider mb-1">Total</p>
                    <p className="text-2xl font-heading text-white">{stats.totalItems}</p>
                 </div>
                 <div className="p-4 bg-background rounded-xl border border-[#2C2C2E]">
                    <p className="text-xs text-text-secondary uppercase tracking-wider mb-1">Tops</p>
                    <p className="text-2xl font-heading text-white">{stats.tops}</p>
                 </div>
                 <div className="p-4 bg-background rounded-xl border border-[#2C2C2E]">
                    <p className="text-xs text-text-secondary uppercase tracking-wider mb-1">Bottoms</p>
                    <p className="text-2xl font-heading text-white">{stats.bottoms}</p>
                 </div>
                 <div className="p-4 bg-background rounded-xl border border-[#2C2C2E]">
                    <p className="text-xs text-text-secondary uppercase tracking-wider mb-1">Accs.</p>
                    <p className="text-2xl font-heading text-white">{stats.accessories || 0}</p>
                 </div>
              </div>
           </div>

           {/* Quick Actions */}
           <div className="bg-surface rounded-2xl p-6 border border-[#2C2C2E] flex-1">
              <h3 className="text-lg font-medium mb-4 text-white">Quick Actions</h3>
              <div className="flex flex-col gap-3">
                 <button onClick={() => navigate('/build-your-look')} className="w-full flex items-center justify-center gap-3 p-4 rounded-xl bg-primary text-background font-medium hover:bg-primary/90 transition-colors">
                    <Style fontSize="small" /> AI Outfit Studio
                 </button>
                 <button onClick={() => navigate('/addclothes')} className="w-full flex items-center justify-center gap-3 p-4 rounded-xl border border-[#2C2C2E] text-text-secondary hover:text-white hover:border-text-secondary transition-colors">
                    <AddCircleOutline fontSize="small" /> Digitize New Item
                 </button>
              </div>
           </div>

        </div>
      </div>
    </div>
  );
};

export default Dashboard;
