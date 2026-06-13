import React, { useState } from "react";
import { 
  Luggage, 
  FlightTakeoff, 
  Cloud, 
  CheckCircle, 
  AccessTime, 
  BeachAccess, 
  ErrorOutline, 
  ChevronLeft, 
  ChevronRight, 
  Checkroom 
} from "@mui/icons-material";
import API from "../../api/axios";
import { motion, AnimatePresence } from "framer-motion";

const Packing = () => {
   const [destination, setDestination] = useState("");
   const [days, setDays] = useState(3);
   const [suitcaseSize, setSuitcaseSize] = useState("Carry-on");
   const [packingMode, setPackingMode] = useState("Balanced");
   const [activities, setActivities] = useState(["Sightseeing", "Sightseeing", "Sightseeing"]);
   
   const [loading, setLoading] = useState(false);
   const [result, setResult] = useState(null);
   const [error, setError] = useState(null);
   const [selectedDayIdx, setSelectedDayIdx] = useState(0);
   const [activeCategory, setActiveCategory] = useState("top");

   const handleDaysChange = (e) => {
      const newDays = parseInt(e.target.value);
      if (isNaN(newDays) || newDays < 1) return;
      setDays(newDays);
      setActivities(prev => {
          const newActs = [...prev];
          if (newDays > prev.length) {
              for (let i = prev.length; i < newDays; i++) {
                  newActs.push("Sightseeing"); // Default placeholder
              }
          } else {
              newActs.splice(newDays);
          }
          return newActs;
      });
   };

   const handleActivityChange = (index, value) => {
      const newActs = [...activities];
      newActs[index] = value;
      setActivities(newActs);
   };

   const handleGenerate = async () => {
      try {
         setLoading(true);
         setError(null);
         const res = await API.post("/packing/generate", {
            destination,
            duration: parseInt(days),
            activities,
            suitcaseSize,
            packingMode
         });
         setResult(res.data);
         setSelectedDayIdx(0);
         setActiveCategory("top");
      } catch (err) {
         console.error(err);
         setError(err.response?.data?.message || "Failed to generate packing list. Please check your destination.");
      } finally {
         setLoading(false);
      }
   };

   const categories = ["top", "bottom", "footwear", "outerwear"];
   
   const getNextCategory = () => {
      const idx = categories.indexOf(activeCategory);
      setActiveCategory(categories[(idx + 1) % categories.length]);
   };
   
   const getPrevCategory = () => {
      const idx = categories.indexOf(activeCategory);
      setActiveCategory(categories[(idx - 1 + categories.length) % categories.length]);
   };

   return (
      <div className="space-y-8 animate-fade-in pb-10 min-h-[calc(100vh-100px)] flex flex-col">
         <header className="flex justify-between items-end border-b border-[#2C2C2E] pb-6">
            <div>
               <h2 className="text-sm tracking-widest text-text-secondary uppercase mb-2">Travel Assistant</h2>
               <h1 className="text-4xl font-heading text-white flex items-center gap-3">
                  Packing List <Luggage className="text-primary" />
               </h1>
            </div>
         </header>

         <div className="flex-1 flex flex-col lg:flex-row gap-8">
            {/* Form Panel */}
            <div className="lg:w-1/3 bg-surface rounded-3xl p-8 border border-[#2C2C2E] h-fit">
               <p className="text-text-secondary text-sm mb-8 leading-relaxed">
                  Enter your trip details to generate a contextual, vector-matched packing list perfectly budgeted for your suitcase size.
               </p>

               <div className="space-y-6">
                  <div>
                     <label className="text-xs uppercase tracking-widest text-text-secondary mb-2 block font-medium">Destination</label>
                     <input 
                        type="text" 
                        value={destination}
                        onChange={(e) => setDestination(e.target.value)}
                        placeholder="e.g. Paris, Tokyo, London"
                        className="w-full bg-background border border-[#2C2C2E] text-white rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors hover:border-primary/50"
                     />
                  </div>

                  <div className="flex gap-4">
                     <div className="flex-1">
                        <label className="text-xs uppercase tracking-widest text-text-secondary mb-2 block font-medium">Duration (Days)</label>
                        <input 
                           type="number" 
                           value={days}
                           onChange={handleDaysChange}
                           min="1"
                           max="30"
                           className="w-full bg-background border border-[#2C2C2E] text-white rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors"
                        />
                     </div>
                     <div className="flex-1">
                         <label className="text-xs uppercase tracking-widest text-text-secondary mb-2 block font-medium">Suitcase</label>
                         <select 
                            value={suitcaseSize}
                            onChange={(e) => setSuitcaseSize(e.target.value)}
                            className="w-full bg-background border border-[#2C2C2E] text-white rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors appearance-none"
                         >
                            <option value="Carry-on">Carry-on</option>
                            <option value="Large">Large</option>
                         </select>
                     </div>
                  </div>

                  <div>
                     <label className="text-xs uppercase tracking-widest text-text-secondary mb-2 block font-medium">Packing Mode</label>
                     <select 
                        value={packingMode}
                        onChange={(e) => setPackingMode(e.target.value)}
                        className="w-full bg-background border border-[#2C2C2E] text-white rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors appearance-none"
                     >
                        <option value="Minimalist">Minimalist (Reuse often)</option>
                        <option value="Balanced">Balanced (Comfortable mix)</option>
                        <option value="Fresh Look">Fresh Look (No repeats)</option>
                     </select>
                  </div>

                  <div>
                     <label className="text-xs uppercase tracking-widest text-primary mb-3 block font-bold mt-4 pt-4 border-t border-[#2C2C2E]">Daily Activities</label>
                     <div className="space-y-3 max-h-60 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-[#2C2C2E]">
                        {activities.map((act, index) => (
                           <div key={index} className="flex items-center gap-3">
                              <span className="text-text-secondary text-xs font-bold w-12 shrink-0">Day {index + 1}</span>
                              <input 
                                 type="text" 
                                 value={act}
                                 onChange={(e) => handleActivityChange(index, e.target.value)}
                                 placeholder="e.g. City tour, Hiking, Dinner party..."
                                 className="flex-1 bg-background border border-[#2C2C2E] text-white rounded-lg px-3 py-2 text-sm outline-none focus:border-primary transition-colors"
                              />
                           </div>
                        ))}
                     </div>
                  </div>
               </div>

               <div className="mt-8 pt-6 border-t border-[#2C2C2E]">
                  <button
                     onClick={handleGenerate}
                     disabled={loading || !destination}
                     className="w-full py-4 bg-primary text-background text-lg font-bold rounded-2xl hover:bg-primary/90 transition-all flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] shadow-lg shadow-primary/10"
                  >
                     {loading ? "Generating Itinerary..." : <><FlightTakeoff /> Plan My Trip</>}
                  </button>
               </div>
            </div>

            {/* Results Panel */}
            <div className="lg:w-2/3 bg-surface rounded-3xl border border-[#2C2C2E] p-8 shadow-2xl relative overflow-hidden min-h-[500px]">
               <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[100px] pointer-events-none"></div>

               {loading ? (
                  <div className="flex flex-col items-center justify-center h-full min-h-[400px]">
                     <div className="relative">
                        <Luggage className="text-primary text-7xl animate-bounce mb-8" />
                        <div className="absolute -top-4 -right-4 w-8 h-8 bg-primary/20 rounded-full animate-ping"></div>
                     </div>
                     <p className="text-text-secondary font-medium">Analyzing items and syncing vectors...</p>
                     <p className="text-xs text-text-secondary/50 mt-2">Connecting itinerary vibes for {destination}</p>
                  </div>
               ) : error ? (
                  <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center">
                     <ErrorOutline className="text-red-500/50 text-7xl mb-6" />
                     <h3 className="text-xl font-heading text-white mb-2">Planning Failed</h3>
                     <p className="max-w-xs text-text-secondary">{error}</p>
                  </div>
               ) : result?.plan ? (
                  <div className="animate-fade-in relative z-10 h-full flex flex-col">
                     <div className="flex justify-between items-start mb-10 pb-6 border-b border-[#2C2C2E]">
                        <div>
                           <h3 className="text-3xl font-heading text-white">{result.destination} Travel Plan</h3>
                           <p className="text-text-secondary mt-2 flex items-center gap-3">
                              <Cloud className="text-primary" fontSize="small"/> {result.weatherForecast}
                           </p>
                        </div>
                        <div className="flex bg-background p-1 rounded-xl border border-[#2C2C2E] overflow-x-auto max-w-[200px] scrollbar-hide">
                           {result.plan.map((dayItem, i) => (
                              <button
                                 key={i}
                                 onClick={() => {
                                     setSelectedDayIdx(i);
                                     setActiveCategory("top");
                                 }}
                                 className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 ${
                                    selectedDayIdx === i ? "bg-primary text-background" : "text-text-secondary hover:text-white"
                                 }`}
                              >
                                 Day {i + 1}
                              </button>
                           ))}
                        </div>
                     </div>
                     
                     <div className="flex-1 flex flex-col md:flex-row gap-8 min-h-0">
                        {/* Interactive Carousel */}
                        <div className="flex-1 bg-background/40 border border-[#2C2C2E] rounded-[40px] p-8 flex flex-col items-center justify-center relative group min-h-[400px]">
                           <AnimatePresence mode="wait">
                              <motion.div
                                 key={`${selectedDayIdx}-${activeCategory}`}
                                 initial={{ scale: 0.8, opacity: 0, x: 20 }}
                                 animate={{ scale: 1, opacity: 1, x: 0 }}
                                 exit={{ scale: 0.8, opacity: 0, x: -20 }}
                                 transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                                 className="flex flex-col items-center text-center"
                              >
                                 <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center text-primary mb-6 shadow-2xl shadow-primary/20 overflow-hidden">
                                    {result.plan[selectedDayIdx].outfit[activeCategory]?.imageUrl ? (
                                       <img src={result.plan[selectedDayIdx].outfit[activeCategory].imageUrl} alt="clothing" className="w-full h-full object-cover" />
                                    ) : (
                                       <Checkroom sx={{ fontSize: 40 }} />
                                    )}
                                 </div>
                                 <h4 className="text-[10px] uppercase tracking-[0.3em] text-primary font-bold mb-2">{activeCategory}</h4>
                                 <p className="text-3xl font-heading text-white min-h-[4rem] flex items-center justify-center max-w-xs text-center">
                                    {result.plan[selectedDayIdx].outfit[activeCategory]?.attributes?.type || 
                                     result.plan[selectedDayIdx].outfit[activeCategory]?.name || 
                                     "No item chosen"}
                                 </p>
                                 
                                 <div className="mt-8 flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full">
                                    <AccessTime fontSize="inherit" className="text-text-secondary" />
                                    <p className="text-[10px] uppercase tracking-widest text-text-secondary">
                                       For: {result.plan[selectedDayIdx].activity}
                                    </p>
                                 </div>
                              </motion.div>
                           </AnimatePresence>

                           {/* Carousel Controls */}
                           <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none">
                              <button onClick={getPrevCategory} className="w-12 h-12 rounded-full border border-[#2C2C2E] bg-surface/50 text-white flex items-center justify-center hover:bg-primary hover:border-primary hover:text-background transition-all pointer-events-auto">
                                 <ChevronLeft />
                              </button>
                              <button onClick={getNextCategory} className="w-12 h-12 rounded-full border border-[#2C2C2E] bg-surface/50 text-white flex items-center justify-center hover:bg-primary hover:border-primary hover:text-background transition-all pointer-events-auto">
                                 <ChevronRight />
                              </button>
                           </div>

                           {/* Pagination Dots */}
                           <div className="absolute bottom-8 flex gap-2">
                              {categories.map(cat => (
                                 <div 
                                    key={cat} 
                                    className={`h-1 rounded-full transition-all duration-300 ${activeCategory === cat ? "w-8 bg-primary" : "w-3 bg-[#2C2C2E]"}`}
                                 />
                              ))}
                           </div>
                        </div>

                        {/* List Visualization Beside Carousel */}
                        <div className="md:w-1/3 flex flex-col gap-4">
                           <div className="p-6 bg-surface border border-[#2C2C2E] rounded-3xl">
                              <h5 className="text-xs uppercase tracking-widest text-text-secondary mb-4 font-bold">Planned Outfit</h5>
                              <ul className="space-y-4">
                                 {categories.map((key) => {
                                    const val = result.plan[selectedDayIdx].outfit[key];
                                    return (
                                       <li key={key} 
                                           onClick={() => setActiveCategory(key)}
                                           className={`flex items-start gap-3 transition-all cursor-pointer group ${activeCategory === key ? "text-primary" : "text-text-secondary hover:text-white"}`}>
                                          <div className={`mt-1 h-1.5 w-1.5 rounded-full shrink-0 ${activeCategory === key ? "bg-primary animate-pulse" : "bg-[#2C2C2E]"}`} />
                                          <div className="flex items-center gap-3 w-full">
                                             {val?.imageUrl && (
                                               <img src={val.imageUrl} alt={val?.attributes?.type} className="w-8 h-8 rounded-md object-cover border border-[#2C2C2E] shrink-0" />
                                             )}
                                             <div className="min-w-0 flex-1">
                                                <p className="text-[9px] uppercase font-bold tracking-[0.15em] mb-1">{key}</p>
                                                <p className="text-xs truncate font-medium w-[120px]" title={val?.attributes?.type || "—"}>
                                                   {val?.attributes?.type || "—"}
                                                </p>
                                             </div>
                                          </div>
                                       </li>
                                    )
                                 })}
                              </ul>
                           </div>

                           <div className="flex-1 p-6 bg-primary/5 border border-primary/20 rounded-3xl flex flex-col shadow-inner">
                              <div className="flex items-center gap-2 text-primary text-[10px] font-bold uppercase tracking-[0.2em] mb-4">
                                 <BeachAccess style={{ fontSize: 14 }} /> Outfit Vibe
                              </div>
                              <div className="mt-auto pt-4 border-t border-primary/10">
                                 <p className="text-xs text-text-secondary leading-relaxed italic border-l-2 border-primary/30 pl-3">"{result.plan[selectedDayIdx].vibe}"</p>
                              </div>
                           </div>
                        </div>
                     </div>

                     <div className="mt-8 p-5 bg-background border border-[#2C2C2E] rounded-2xl flex items-center justify-between shadow-2xl">
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                              <CheckCircle />
                           </div>
                           <p className="text-sm text-text-secondary">
                              <span className="text-white font-medium">Ready for Day {selectedDayIdx + 1}.</span> {result.plan[selectedDayIdx].activity}
                           </p>
                        </div>
                        <div className="flex gap-2">
                           <button 
                              onClick={() => {
                                  setSelectedDayIdx(prev => Math.max(0, prev - 1));
                                  setActiveCategory("top");
                              }}
                              className="px-4 py-2 border border-[#2C2C2E] bg-surface/50 rounded-xl text-xs text-text-secondary hover:text-white hover:border-white/20 transition-all disabled:opacity-20"
                              disabled={selectedDayIdx === 0}
                           >
                              Prev Day
                           </button>
                           <button 
                              onClick={() => {
                                  setSelectedDayIdx(prev => Math.min(result.plan.length - 1, prev + 1));
                                  setActiveCategory("top");
                               }}
                              className="px-4 py-2 border border-[#2C2C2E] bg-surface/50 rounded-xl text-xs text-text-secondary hover:text-white hover:border-white/20 transition-all disabled:opacity-20"
                              disabled={selectedDayIdx === result.plan.length - 1}
                           >
                              Next Day
                           </button>
                        </div>
                     </div>
                  </div>
               ) : (
                  <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-text-secondary">
                     <div className="relative opacity-20">
                        <FlightTakeoff sx={{ fontSize: 100 }} />
                        <div className="absolute inset-0 bg-primary/40 blur-[80px]"></div>
                     </div>
                     <h3 className="text-xl font-heading text-white mt-6 mb-2">Ready to Plan</h3>
                     <p className="max-w-xs text-center text-sm">Fill out your trip details on the left to generate an AI-powered vector-matched packing schedule.</p>
                  </div>
               )}
            </div>
         </div>
      </div>
   );
};

export default Packing;
