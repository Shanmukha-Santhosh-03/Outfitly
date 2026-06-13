import React, { useState, useEffect } from "react";
import API from "../api/axios";
import { Close, Straighten, Palette, CalendarMonth, LocalLaundryService, ShoppingBag, Label, DeleteOutline, FactCheck } from "@mui/icons-material";

const WardrobeGrid = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    const fetchWardrobe = async () => {
      try {
        const res = await API.get("/wardrobe/getWardrobe");
        setItems(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchWardrobe();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to remove this item from your wardrobe?")) return;
    
    try {
      await API.delete(`/wardrobe/${id}`);
      setItems(prev => prev.filter(item => item._id !== id));
      setSelectedItem(null);
    } catch (err) {
      console.error("Delete failed:", err);
      alert("Failed to remove item. Please try again.");
    }
  };

  if (loading) return <div className="py-20 flex justify-center text-text-secondary">Loading digital wardrobe...</div>;

  const filters = ["All", "Top", "Bottom", "Outerwear", "Footwear"];
  
  const filteredItems = activeFilter === "All" 
    ? items 
    : items.filter(item => item.attributes?.category === activeFilter);

  return (
    <div className="mt-2 animate-fade-in">
      <div className="flex gap-4 mb-8 overflow-x-auto pb-4 scrollbar-hide">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setActiveFilter(f)}
            className={`px-6 py-2 rounded-full text-sm whitespace-nowrap transition-all duration-300 ${
              activeFilter === f
                ? "bg-primary text-background font-medium"
                : "bg-surface border border-[#2C2C2E] text-text-secondary hover:text-white hover:border-text-secondary"
            }`}
          >
            {f === "All" ? "All Items" : f + "s"}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
        {filteredItems.map((item) => {
          const attrs = item.attributes || {};
          const firstStyle = attrs.style?.[0] || attrs.category || "Casual";

          return (
            <div 
              key={item._id} 
              onClick={() => setSelectedItem(item)}
              className="group relative bg-[#1A1A1C] rounded-2xl overflow-hidden border border-[#2C2C2E] transition-all duration-500 hover:shadow-2xl hover:shadow-primary/10 hover:border-primary/40 cursor-pointer"
            >
              <div className="aspect-[4/5] bg-[#0F0F10]/50 p-6 flex flex-col items-center justify-center overflow-hidden">
                <img
                  src={item.imageUrl}
                  alt={attrs.type || "clothing"}
                  className="w-full h-full object-contain filter drop-shadow-xl group-hover:scale-110 transition-transform duration-700 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]"
                />
              </div>
              
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none flex flex-col justify-end p-5">
                <div className="translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                  <span className="inline-block px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs text-white tracking-wide border border-white/20 mb-3 shadow-[0_4px_12px_rgba(0,0,0,0.5)]">
                    {firstStyle}
                  </span>
                  <div className="flex justify-between items-end">
                    <div>
                      <h4 className="text-white font-medium capitalize text-sm">{attrs.type || "Item"}</h4>
                      <p className="text-text-secondary text-xs capitalize">{attrs.primaryColor || "Mixed"} • {attrs.season?.[0] || "All"}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      {filteredItems.length === 0 && (
         <div className="text-center py-24 text-text-secondary border border-dashed border-[#2C2C2E] rounded-3xl bg-surface/30">
            <p className="text-xl font-heading mb-2 text-white">No items found</p>
            <p className="text-sm">Try choosing a different category or add new clothes.</p>
         </div>
      )}

      {/* Item Detail Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-4xl bg-surface border border-[#2C2C2E] rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh]">
            <button 
              onClick={() => setSelectedItem(null)}
              className="absolute top-4 right-4 z-10 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full transition-colors"
            >
              <Close />
            </button>

            {/* Left: Product Image */}
            <div className="md:w-1/2 bg-[#0F0F10] p-12 flex items-center justify-center overflow-hidden">
               <img 
                 src={selectedItem.imageUrl} 
                 alt={selectedItem.attributes?.type} 
                 className="w-full h-full object-contain filter drop-shadow-2xl hover:scale-105 transition-transform duration-700"
               />
            </div>

            {/* Right: Details */}
            <div className="md:w-1/2 p-8 sm:p-10 overflow-y-auto bg-surface">
              <div className="mb-8">
                <div className="flex items-center gap-2 text-primary text-xs font-bold uppercase tracking-widest mb-2">
                  <Label fontSize="inherit" /> {selectedItem.attributes?.category}
                </div>
                <h2 className="text-3xl font-heading text-white capitalize mb-4">
                  {selectedItem.attributes?.primaryColor} {selectedItem.attributes?.type}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {selectedItem.attributes?.style?.map(s => (
                    <span key={s} className="px-3 py-1 bg-background border border-[#2C2C2E] rounded-full text-xs text-text-secondary">{s}</span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-y-6 gap-x-4 mb-10">
                <div className="flex items-start gap-3">
                  <div className="mt-1 text-primary"><Straighten fontSize="small" /></div>
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-text-secondary mb-1">Fit</p>
                    <p className="text-white text-sm font-medium">{selectedItem.attributes?.fit || "Regular"}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-1 text-primary"><Palette fontSize="small" /></div>
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-text-secondary mb-1">Pattern</p>
                    <p className="text-white text-sm font-medium">{selectedItem.attributes?.pattern || "Solid"}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-1 text-primary"><CalendarMonth fontSize="small" /></div>
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-text-secondary mb-1">Seasons</p>
                    <p className="text-white text-sm font-medium">{selectedItem.attributes?.season?.join(", ")}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="mt-1 text-primary"><LocalLaundryService fontSize="small" /></div>
                  <div>
                    <p className="text-[10px] uppercase tracking-widest text-text-secondary mb-1">Laundry Status</p>
                    <p className="text-white text-sm font-medium">{selectedItem.laundry_status || "Clean"}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 col-span-2 mt-4 pt-4 border-t border-[#2C2C2E]">
                  <div className="mt-1 text-primary"><FactCheck fontSize="small" /></div>
                  <div className="flex-1 flex justify-between items-center">
                    <div>
                      <p className="text-[10px] uppercase tracking-widest text-text-secondary mb-1">Condition</p>
                      <select 
                        value={selectedItem.attributes?.condition || "Good"} 
                        onChange={async (e) => {
                          const newCondition = e.target.value;
                          try {
                            const updatedItem = {
                              ...selectedItem,
                              attributes: { ...selectedItem.attributes, condition: newCondition }
                            };
                            await API.put(`/wardrobe/${selectedItem._id}`, {
                              attributes: updatedItem.attributes,
                              laundry_status: selectedItem.laundry_status
                            });
                            setSelectedItem(updatedItem);
                            setItems(prev => prev.map(item => item._id === selectedItem._id ? updatedItem : item));
                          } catch (err) {
                            console.error("Update failed", err);
                          }
                        }}
                        className="bg-background border border-[#2C2C2E] text-white text-[11px] rounded-lg px-2 py-1 outline-none focus:border-primary transition-all"
                      >
                        {["Poor", "Fair", "Good", "Excellent"].map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-background rounded-2xl border border-[#2C2C2E] mb-8">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-sm font-medium text-white flex items-center gap-2">
                    <ShoppingBag fontSize="small" className="text-primary"/> Utilization Stats
                  </h4>
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div>
                      <p className="text-xs text-text-secondary mb-1">Times Worn</p>
                      <p className="text-2xl font-heading text-white">{selectedItem.usage?.timesWorn || 0}</p>
                   </div>
                   <div>
                      <p className="text-xs text-text-secondary mb-1">Last Worn</p>
                      <p className="text-sm text-white font-medium">
                        {selectedItem.usage?.lastWornAt ? new Date(selectedItem.usage.lastWornAt).toLocaleDateString() : "Never"}
                      </p>
                   </div>
                </div>
              </div>

              <div className="flex gap-4">
                <button 
                  className="w-1/3 py-4 bg-background border border-red-500/30 text-red-500 font-bold rounded-2xl hover:bg-red-500 hover:text-white transition-all active:scale-95 flex items-center justify-center gap-2"
                  onClick={() => handleDelete(selectedItem._id)}
                >
                  <DeleteOutline fontSize="small" /> Remove
                </button>
                <button 
                  className="flex-1 py-4 bg-primary text-background font-bold rounded-2xl hover:bg-primary/90 transition-all shadow-lg active:scale-95"
                  onClick={() => setSelectedItem(null)}
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WardrobeGrid;
