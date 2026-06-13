import React, { useState, useEffect } from "react";
import { AutoGraph, PieChart, TrendingUp, Celebration, Inventory, Architecture, Lightbulb } from "@mui/icons-material";
import API from "../../api/axios";

const Analytics = () => {
   const [loading, setLoading] = useState(true);
   const [data, setData] = useState(null);

   useEffect(() => {
      const fetchAnalytics = async () => {
         try {
            const res = await API.get("/dashboard/analytics");
            setData(res.data);
         } catch (err) {
            console.error("Failed to fetch analytics", err);
         } finally {
            setLoading(false);
         }
      };
      fetchAnalytics();
   }, []);

   return (
      <div className="space-y-8 animate-fade-in pb-10">
         <header className="flex justify-between items-end border-b border-[#2C2C2E] pb-6">
            <div>
               <h2 className="text-sm tracking-widest text-text-secondary uppercase mb-2">Wardrobe Insights</h2>
               <h1 className="text-4xl font-heading text-white flex items-center gap-3">
                  Analytics <AutoGraph className="text-primary" />
               </h1>
            </div>
         </header>

         {loading ? (
            <div className="py-20 flex justify-center text-text-secondary">
               <div className="flex flex-col items-center gap-4">
                  <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                  <p className="animate-pulse">Analyzing your fashion footprint...</p>
               </div>
            </div>
         ) : data ? (
            <div className="space-y-8">
               {/* Quick Stats */}
               <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-surface border border-[#2C2C2E] rounded-3xl p-6 hover:border-primary/30 transition-colors">
                     <p className="text-[10px] uppercase tracking-[0.2em] text-text-secondary mb-1">Total Items</p>
                     <p className="text-4xl font-heading text-white mt-2">{data.totalItems}</p>
                  </div>
                  <div className="bg-surface border border-[#2C2C2E] rounded-3xl p-6 hover:border-primary/30 transition-colors">
                     <p className="text-[10px] uppercase tracking-[0.2em] text-text-secondary mb-1">Top Category</p>
                     <p className="text-2xl font-heading text-primary mt-2 flex items-center gap-2">
                        {data.topCategory}s <TrendingUp fontSize="small"/>
                     </p>
                  </div>
                  <div className="bg-surface border border-[#2C2C2E] rounded-3xl p-6 hover:border-primary/30 transition-colors">
                     <p className="text-[10px] uppercase tracking-[0.2em] text-text-secondary mb-1">Primary Color</p>
                     <p className="text-2xl font-heading text-white mt-2 flex items-center gap-2">
                        <span 
                           className="w-4 h-4 rounded-full border border-white/20" 
                           style={{ backgroundColor: data.mostWornColor.toLowerCase() }}
                        ></span> 
                        {data.mostWornColor}
                     </p>
                  </div>
                  <div className="bg-surface border border-[#2C2C2E] rounded-3xl p-6 hover:border-primary/30 transition-colors">
                     <p className="text-[10px] uppercase tracking-[0.2em] text-text-secondary mb-1">Utilization</p>
                     <p className="text-4xl font-heading text-white mt-2">{data.utilization}<span className="text-xl text-text-secondary">%</span></p>
                  </div>
               </div>

               <div className="grid lg:grid-cols-2 gap-8">
                  {/* Category Breakdown */}
                  <div className="bg-surface border border-[#2C2C2E] rounded-3xl p-8 relative overflow-hidden group">
                     <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-[40px] group-hover:bg-primary/10 transition-colors"></div>
                     <h3 className="text-lg font-medium text-white mb-8 flex items-center gap-2">
                        <PieChart className="text-primary" fontSize="small"/> Category Distribution
                     </h3>
                     
                     <div className="space-y-6">
                        {data.categoryBreakdown.map(stat => (
                           <div key={stat.name}>
                              <div className="flex justify-between text-sm mb-2">
                                 <span className="text-text-secondary">{stat.name}s</span>
                                 <span className="text-white font-medium">{stat.count} items</span>
                              </div>
                              <div className="w-full bg-background rounded-full h-2">
                                 <div 
                                    className="bg-primary h-2 rounded-full transition-all duration-1000" 
                                    style={{ width: stat.pct }}
                                 ></div>
                              </div>
                           </div>
                        ))}
                     </div>
                  </div>

                  {/* Seasonal Coverage */}
                  <div className="bg-surface border border-[#2C2C2E] rounded-3xl p-8 relative overflow-hidden group">
                     <h3 className="text-lg font-medium text-white mb-8 flex items-center gap-2">
                        <Architecture className="text-primary" fontSize="small"/> Seasonal Coverage
                     </h3>
                     
                     <div className="space-y-6">
                        {data.seasonalCoverage.map(s => (
                           <div key={s.season} className="flex items-center gap-4">
                              <div className="w-24 text-sm text-text-secondary">{s.season}</div>
                              <div className="flex-1 bg-background rounded-full h-3 flex overflow-hidden">
                                 <div 
                                    className={`h-full transition-all duration-1000 ${s.score < 50 ? 'bg-red-500' : 'bg-green-500'}`} 
                                    style={{ width: `${s.score}%` }}
                                 ></div>
                              </div>
                              <div className="w-10 text-right text-sm font-medium text-white">{s.score}%</div>
                           </div>
                        ))}
                     </div>
                     
                     {/* AI Gaps Section */}
                     <div className="mt-8 p-6 bg-background/50 border border-primary/20 rounded-2xl relative">
                        <div className="absolute top-4 right-4"><Lightbulb className="text-primary/40" /></div>
                        <h4 className="text-xs uppercase tracking-widest text-primary font-bold mb-4">AI Wardrobe Strategy</h4>
                        <ul className="space-y-3">
                           {data.wardrobeGaps.map((gap, i) => (
                              <li key={i} className="text-sm text-text-secondary leading-relaxed flex gap-3">
                                 <span className="text-primary">•</span> {gap}
                              </li>
                           ))}
                        </ul>
                     </div>
                  </div>
               </div>

               {/* Most Worn Section */}
               {data.mostWornItem && (
                  <div className="bg-surface border border-[#2C2C2E] rounded-3xl p-8 relative overflow-hidden group">
                     <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                     <h3 className="text-lg font-medium text-white mb-8 flex items-center gap-2">
                        <Celebration className="text-primary" fontSize="small"/> Wardrobe Favorite
                     </h3>
                     
                     <div className="flex flex-col md:flex-row items-center gap-8">
                        <div className="w-40 h-52 bg-background rounded-2xl border border-[#2C2C2E] p-4 flex items-center justify-center overflow-hidden">
                           <img 
                              src={data.mostWornItem.imageUrl} 
                              alt="Most worn item" 
                              className="w-full h-full object-contain filter drop-shadow-xl"
                           />
                        </div>
                        <div className="flex-1">
                           <p className="text-xs uppercase tracking-widest text-text-secondary mb-1">Most Worn Piece</p>
                           <h4 className="text-3xl font-heading text-white capitalize mb-4">
                              {data.mostWornItem.attributes?.primaryColor} {data.mostWornItem.attributes?.type}
                           </h4>
                           <div className="flex gap-8">
                              <div>
                                 <p className="text-2xl font-heading text-primary">{data.mostWornItem.usage?.timesWorn}</p>
                                 <p className="text-xs text-text-secondary uppercase">Times Worn</p>
                              </div>
                              <div className="h-10 w-[1px] bg-[#2C2C2E] self-center"></div>
                              <div>
                                 <p className="text-sm text-white font-medium mt-1">
                                    {data.mostWornItem.usage?.lastWornAt ? new Date(data.mostWornItem.usage.lastWornAt).toLocaleDateString() : "Recently"}
                                 </p>
                                 <p className="text-xs text-text-secondary uppercase">Last Selection</p>
                              </div>
                           </div>
                           <p className="mt-6 text-sm text-text-secondary italic max-w-xl">
                              This piece is your clear favorite. It pairs well with multiple other items in your collection, contributing significantly to your overall style consistency.
                           </p>
                        </div>
                     </div>
                  </div>
               )}
            </div>
         ) : (
            <div className="py-20 text-center text-text-secondary">
               <Inventory sx={{ fontSize: 64, mb: 2, opacity: 0.2 }} />
               <p>No analytics data available yet. Start adding items to your wardrobe!</p>
            </div>
         )}
      </div>
   );
};

export default Analytics;
