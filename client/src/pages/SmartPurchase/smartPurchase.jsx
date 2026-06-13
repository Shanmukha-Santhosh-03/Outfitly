import React, { useState } from "react";
import API from "../../api/axios";
import { CloudUpload, Close, AutoAwesome, Check, PrecisionManufacturing, Insights } from "@mui/icons-material";

const SmartPurchase = () => {
  const [imageFile, setImageFile] = useState(null);
  const [extractedData, setExtractedData] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // Fields that AI extracts and user confirms before analyzing
  const [category, setCategory] = useState("");
  const [editedType, setEditedType] = useState("");
  const [editedCategory, setEditedCategory] = useState("");
  const [pattern, setPattern] = useState("Solid");
  const [style, setStyle] = useState(["Casual"]);
  const [season, setSeason] = useState(["All"]);
  const [fit, setFit] = useState("Regular");

  const [analysis, setAnalysis] = useState(null);

  const handleImageChange = (e) => {
    setImageFile(e.target.files[0]);
    setExtractedData(null);
    setAnalysis(null);
  };

  const handleExtract = async () => {
    if (!imageFile) return alert("Select an image first");

    const formData = new FormData();
    formData.append("image", imageFile);

    try {
      setLoading(true);
      const res = await API.post("/wardrobe/extract-attributes", formData);
      setExtractedData(res.data);
      setEditedType(res.data.attributes.type);
      setEditedCategory(res.data.attributes.category);
      setCategory(res.data.attributes.category);

      const typeAutoFillMap = {
        Shirt: { style: ["Formal"], season: ["Summer", "All"] },
        Tshirt: { style: ["Casual"], season: ["Summer", "All"] },
        Polo: { style: ["Casual"], season: ["Summer", "All"] },
        Sweater: { style: ["Casual"], season: ["Winter"] },
        Hoodie: { style: ["Casual"], season: ["Winter"] },
        Jeans: { style: ["Casual"], season: ["All"] },
        Trousers: { style: ["Formal"], season: ["All"] },
        Shorts: { style: ["Casual"], season: ["Summer"] },
        Skirt: { style: ["Casual"], season: ["Summer"] },
        Blazer: { style: ["Formal", "Party"], season: ["Winter", "All"] },
        Jacket: { style: ["Casual"], season: ["Winter"] },
        DenimJacket: { style: ["Casual"], season: ["Winter", "All"] },
        SportsJacket: { style: ["Casual"], season: ["Winter"] },
        Coat: { style: ["Formal"], season: ["Winter"] },
        Dress: { style: ["Party", "Formal"], season: ["Summer", "All"] },
      };

      const detectedType = res.data.attributes.type;
      if (typeAutoFillMap[detectedType]) {
        setStyle(typeAutoFillMap[detectedType].style);
        setSeason(typeAutoFillMap[detectedType].season);
      }
    } catch (err) {
      alert("Attribute extraction failed");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzePurchase = async () => {
    try {
      setLoading(true);
      const res = await API.post("/smart-purchase/analyze", {
        imageUrl: extractedData.imageUrl,
        attributes: {
          ...extractedData.attributes,
          type: editedType,
          category: editedCategory,
          pattern: pattern,
          style: style,
          season: season,
          fit: fit,
        },
      });

      setAnalysis(res.data.analysis);
    } catch (err) {
      alert("Smart purchase analysis failed");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!category) return alert("Please select clothing category");

    try {
      setLoading(true);
      await API.post("/wardrobe/addCloth", {
        imageUrl: extractedData.imageUrl,
        attributes: {
          ...extractedData.attributes,
          type: editedType,
          category: editedCategory,
          pattern,
          style,
          season,
          fit,
        },
        confidence: extractedData.confidence,
      });

      alert("Item purchased and added to wardrobe!");
      setImageFile(null);
      setExtractedData(null);
      setAnalysis(null);
    } catch (err) {
      alert("Saving failed");
    } finally {
      setLoading(false);
    }
  };

  const toggleStyle = (option) => {
     setStyle(style.includes(option) ? style.filter((i) => i !== option) : [...style, option]);
   };
 
  const toggleSeason = (option) => {
     setSeason(season.includes(option) ? season.filter((i) => i !== option) : [...season, option]);
   };

  return (
    <div className="space-y-8 animate-fade-in pb-10">
      <header className="flex justify-between items-end border-b border-[#2C2C2E] pb-6">
        <div>
          <h2 className="text-sm tracking-widest text-text-secondary uppercase mb-2">Purchase Optimizer</h2>
          <h1 className="text-4xl font-heading text-white flex items-center gap-3">
            Smart Purchase <PrecisionManufacturing className="text-primary" />
          </h1>
        </div>
      </header>

      <div className="flex flex-col xl:flex-row gap-8">
         {/* Input / Item to Analyze */}
         <div className="xl:w-1/3 space-y-6">
            <div className="bg-surface rounded-2xl border border-[#2C2C2E] p-6 shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 left-0 w-32 h-32 bg-primary/10 rounded-full blur-[50px] pointer-events-none"></div>
               <h3 className="text-lg font-medium text-white mb-6 flex items-center gap-2">
                  <CloudUpload className="text-primary" fontSize="small"/> Candidate Item
               </h3>
               
               {imageFile ? (
                  <div className="relative w-full aspect-[4/5] rounded-xl overflow-hidden border border-[#2C2C2E] group mb-6">
                     <img src={URL.createObjectURL(imageFile)} alt="preview" className="w-full h-full object-cover" />
                     <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <label className="cursor-pointer px-4 py-2 bg-white/10 backdrop-blur-md text-white rounded-full border border-white/20 text-sm hover:bg-white/20 transition-colors">
                           Change Image
                           <input type="file" hidden accept="image/*" onChange={handleImageChange} />
                        </label>
                     </div>
                  </div>
               ) : (
                  <label className="w-full aspect-[4/5] max-h-[400px] border-2 border-dashed border-[#2C2C2E] rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all text-text-secondary hover:text-white mb-6">
                     <CloudUpload sx={{ fontSize: 40, mb: 2, color: 'var(--color-primary)' }} />
                     <p className="font-medium">Upload Store Image</p>
                     <p className="text-xs mt-2 opacity-60 text-center px-4">Upload the image of the item you want to buy</p>
                     <input type="file" hidden accept="image/*" onChange={handleImageChange} />
                  </label>
               )}

               {!extractedData && imageFile && (
                  <button 
                     onClick={handleExtract} 
                     disabled={loading}
                     className="w-full py-3 bg-primary text-background font-medium rounded-xl hover:bg-primary/90 transition-colors flex justify-center items-center gap-2"
                  >
                     {loading ? "Analyzing..." : "Analyze Details"}
                  </button>
               )}

               {extractedData && !analysis && (
                  <div className="space-y-4 animate-fade-in">
                     <div className="p-4 bg-background rounded-xl border border-[#2C2C2E] text-xs space-y-3">
                        <div className="flex justify-between">
                           <span className="text-text-secondary">AI Detected Type:</span>
                           <span className="text-white font-medium capitalize">{editedType}</span>
                        </div>
                        <div className="flex justify-between">
                           <span className="text-text-secondary">AI Detected Color:</span>
                           <span className="text-white font-medium capitalize">{extractedData.attributes.primaryColor}</span>
                        </div>
                     </div>
                     <button 
                        onClick={handleAnalyzePurchase} 
                        disabled={loading}
                        className="w-full py-4 bg-primary text-background font-medium rounded-xl hover:bg-primary/90 transition-colors flex justify-center items-center gap-2 shadow-[0_4px_14px_rgba(200,169,106,0.3)]"
                     >
                        {loading ? "Running Optimization..." : <><PrecisionManufacturing fontSize="small"/> Run Wardrobe Integration Analysis</>}
                     </button>
                  </div>
               )}
            </div>
         </div>

         {/* AI Decision Panel */}
         <div className="xl:w-2/3">
            {analysis ? (
               <div className="bg-surface rounded-3xl border border-[#2C2C2E] p-8 shadow-2xl relative overflow-hidden min-h-full animate-fade-in">
                  <div className="absolute top-1/2 right-0 w-[400px] h-[400px] bg-primary/5 rounded-full blur-[100px] pointer-events-none"></div>
                  
                  <div className="flex justify-between items-start mb-8">
                     <div>
                        <h3 className="text-xs tracking-widest text-text-secondary uppercase mb-2">Decision Intelligence</h3>
                        <h2 className="text-3xl font-heading text-white">Purchase Analysis</h2>
                     </div>
                     <div className="text-right">
                        <div className="text-4xl font-heading text-primary">{analysis.wardrobeFitScore}<span className="text-xl text-text-secondary">/100</span></div>
                        <p className="text-xs text-text-secondary uppercase tracking-widest mt-1">Compatibility Score</p>
                     </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6 mb-10">
                     <div className="bg-background border border-[#2C2C2E] rounded-2xl p-6">
                        <h4 className="text-sm font-medium text-white mb-3">AI Recommendation</h4>
                        <p className="text-primary font-heading text-xl mb-2">{analysis.recommendation}</p>
                        <p className="text-text-secondary leading-relaxed text-sm">
                           {analysis.reason || "This item fills a gap in your wardrobe functionality, opening new style combinations."}
                        </p>
                     </div>

                     <div className="bg-background border border-[#2C2C2E] rounded-2xl p-6 flex flex-col justify-center">
                        <h4 className="text-sm font-medium text-white mb-3">Optimization Impact</h4>
                        <div className="flex items-center gap-4">
                           <div className="w-16 h-16 rounded-full border-4 border-primary border-t-transparent flex items-center justify-center text-xl text-white font-heading">
                              +{analysis.outfits?.length || 0}
                           </div>
                           <p className="text-text-secondary text-sm">New valid outfit combinations generated instantly</p>
                        </div>
                     </div>
                  </div>

                  {analysis.outfits && analysis.outfits.length > 0 && (
                     <div>
                        <h4 className="text-sm font-medium text-white mb-4 flex items-center gap-2 border-b border-[#2C2C2E] pb-2">
                           <Insights fontSize="small" className="text-text-secondary"/> Projected Combinations
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                           {analysis.outfits.slice(0, 3).map((outfit, index) => (
                              <div key={index} className="bg-[#0F0F10] rounded-xl border border-[#2C2C2E] p-3 group">
                                 <p className="text-xs text-text-secondary mb-2">Outfit {index + 1} • <span className="text-white">Score {outfit.score}</span></p>
                                 <div className="flex gap-2 h-32">
                                    {outfit.top && <img src={outfit.top.imageUrl} alt="Top" className="w-1/2 h-full object-cover rounded-md opacity-70 group-hover:opacity-100 transition-opacity" />}
                                    {outfit.bottom && <img src={outfit.bottom.imageUrl} alt="Bottom" className="w-1/2 h-full object-cover rounded-md opacity-70 group-hover:opacity-100 transition-opacity" />}
                                 </div>
                              </div>
                           ))}
                        </div>
                     </div>
                  )}

                  <div className="mt-10 pt-6 border-t border-[#2C2C2E] flex justify-end gap-4">
                     <button 
                        onClick={() => {setAnalysis(null); setImageFile(null); setExtractedData(null)}} 
                        className="px-6 py-3 border border-[#2C2C2E] text-text-secondary hover:text-white rounded-full text-sm font-medium transition-colors"
                     >
                        Reject Item
                     </button>
                     <button 
                        onClick={handleSave} 
                        disabled={loading}
                        className="px-6 py-3 bg-primary text-background rounded-full text-sm font-medium transition-colors hover:bg-primary/90 shadow-[0_4px_14px_rgba(200,169,106,0.3)]"
                     >
                        Simulate Purchase & Digitize
                     </button>
                  </div>
               </div>
            ) : (
               <div className="bg-surface rounded-3xl border border-[#2C2C2E] p-8 h-[500px] flex flex-col items-center justify-center text-text-secondary">
                  <PrecisionManufacturing sx={{ fontSize: 64, mb: 4 }} className="opacity-30" />
                  <h3 className="text-xl font-heading text-white mb-2">Awaiting Candidate</h3>
                  <p className="text-sm max-w-sm text-center">Upload a potential purchase to see how it integrates with your existing wardrobe and optimizes combinations.</p>
               </div>
            )}
         </div>
      </div>
    </div>
  );
};

export default SmartPurchase;
