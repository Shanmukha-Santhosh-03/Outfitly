import React, { useState } from "react";
import API from "../../api/axios";
import WardrobeGrid from "../../components/WardrobeGrid";
import { CloudUpload, Close, AutoAwesome, Check } from "@mui/icons-material";

const AddClothes = () => {
  const [isUploading, setIsUploading] = useState(false);
  
  const [imageFile, setImageFile] = useState(null);
  const [extractedData, setExtractedData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState("");
  const [editedType, setEditedType] = useState("");
  const [editedCategory, setEditedCategory] = useState("");
  const [pattern, setPattern] = useState("Solid");
  const [style, setStyle] = useState(["Casual"]);
  const [season, setSeason] = useState(["All"]);
  const [fit, setFit] = useState("Regular");
  const [condition, setCondition] = useState("Good");
  const [primaryColor, setPrimaryColor] = useState("black");

  const handleImageChange = (e) => {
    setImageFile(e.target.files[0]);
    setExtractedData(null);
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
      if (res.data.attributes.primaryColor) setPrimaryColor(res.data.attributes.primaryColor);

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
          primaryColor,
          pattern,
          style,
          season,
          fit,
          condition,
        },
        confidence: extractedData.confidence,
      });

      alert("Clothing added successfully");
      setIsUploading(false);
      setExtractedData(null);
      setImageFile(null);
      window.location.reload();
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
          <h2 className="text-sm tracking-widest text-text-secondary uppercase mb-2">My Collection</h2>
          <h1 className="text-4xl font-heading text-white">Digital Wardrobe</h1>
        </div>
        <button 
           onClick={() => setIsUploading(!isUploading)}
           className="px-6 py-3 bg-primary text-background font-medium rounded-full hover:bg-primary/90 transition-colors flex items-center gap-2"
        >
           {isUploading ? <><Close fontSize="small"/> Cancel Upload</> : <><CloudUpload fontSize="small"/> Digitize New Item</>}
        </button>
      </header>

      {isUploading ? (
        <div className="bg-surface rounded-2xl border border-[#2C2C2E] overflow-hidden flex flex-col md:flex-row shadow-2xl">
           <div className="md:w-1/3 bg-[#0F0F10] p-8 border-r border-[#2C2C2E] flex flex-col items-center justify-center min-h-[400px]">
               {imageFile ? (
                  <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden border border-[#2C2C2E] group">
                     <img src={URL.createObjectURL(imageFile)} alt="preview" className="w-full h-full object-cover" />
                     <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <label className="cursor-pointer px-4 py-2 bg-white/10 backdrop-blur-md text-white rounded-full border border-white/20 text-sm hover:bg-white/20 transition-colors">
                           Change Image
                           <input type="file" hidden accept="image/*" onChange={handleImageChange} />
                        </label>
                     </div>
                  </div>
               ) : (
                  <label className="w-full h-full min-h-[300px] border-2 border-dashed border-[#2C2C2E] rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all text-text-secondary hover:text-white">
                     <CloudUpload sx={{ fontSize: 48, mb: 2, color: 'var(--color-primary)' }} />
                     <p className="font-medium text-lg">Upload Photo</p>
                     <p className="text-sm mt-2 opacity-60">JPEG, PNG up to 10MB</p>
                     <input type="file" hidden accept="image/*" onChange={handleImageChange} />
                  </label>
               )}

               {!extractedData && imageFile && (
                  <button 
                     onClick={handleExtract} 
                     disabled={loading}
                     className="mt-6 w-full py-3 bg-primary text-background font-medium rounded-xl hover:bg-primary/90 transition-colors flex justify-center items-center gap-2"
                  >
                     {loading ? "Analyzing Image..." : <><AutoAwesome fontSize="small"/> Extract Details</>}
                  </button>
               )}
           </div>

           <div className="md:w-2/3 p-8 bg-surface">
               {extractedData ? (
                  <div className="animate-fade-in space-y-6">
                     <div className="flex justify-between items-center border-b border-[#2C2C2E] pb-4">
                        <h3 className="text-xl font-heading text-primary flex items-center gap-2">
                           <AutoAwesome fontSize="small"/> AI Extracted Metadata
                        </h3>
                        <span className="text-xs bg-primary/20 text-primary px-3 py-1 rounded-full border border-primary/30">
                           {extractedData.confidence ? Math.round(extractedData.confidence * 100) : 95}% Match
                        </span>
                     </div>

                      <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                           <label className="text-xs text-text-secondary uppercase tracking-wider">Item Type</label>
                           <select value={editedType} onChange={(e) => setEditedType(e.target.value)} className="w-full bg-background border border-[#2C2C2E] text-white rounded-xl px-4 py-3 outline-none focus:border-primary">
                              {["Shirt", "Tshirt", "Polo", "Sweater", "Hoodie", "Jeans", "Trousers", "Shorts", "Skirt", "Blazer", "Jacket", "DenimJacket", "SportsJacket", "Coat", "Dress"].map(o => <option key={o} value={o}>{o}</option>)}
                           </select>
                        </div>
                        <div className="space-y-2">
                           <label className="text-xs text-text-secondary uppercase tracking-wider">Category</label>
                           <select value={editedCategory} onChange={(e) => {setEditedCategory(e.target.value); setCategory(e.target.value);}} className="w-full bg-background border border-[#2C2C2E] text-white rounded-xl px-4 py-3 outline-none focus:border-primary">
                              <option value="Top">Top</option><option value="Bottom">Bottom</option><option value="Outerwear">Outerwear</option><option value="Footwear">Footwear</option>
                           </select>
                        </div>
                        <div className="space-y-2">
                           <label className="text-xs text-text-secondary uppercase tracking-wider">Pattern</label>
                           <select value={pattern} onChange={(e) => setPattern(e.target.value)} className="w-full bg-background border border-[#2C2C2E] text-white rounded-xl px-4 py-3 outline-none focus:border-primary">
                              <option value="Solid">Solid</option><option value="Striped">Striped</option><option value="Printed">Printed</option><option value="Checked">Checked</option>
                           </select>
                        </div>
                        <div className="space-y-2">
                           <label className="text-xs text-text-secondary uppercase tracking-wider">Fit</label>
                           <select value={fit} onChange={(e) => setFit(e.target.value)} className="w-full bg-background border border-[#2C2C2E] text-white rounded-xl px-4 py-3 outline-none focus:border-primary">
                              <option value="Slim">Slim</option><option value="Regular">Regular</option><option value="Oversized">Oversized</option>
                           </select>
                        </div>
                        <div className="space-y-2">
                           <label className="text-xs text-text-secondary uppercase tracking-wider">Condition</label>
                           <select value={condition} onChange={(e) => setCondition(e.target.value)} className="w-full bg-background border border-[#2C2C2E] text-white rounded-xl px-4 py-3 outline-none focus:border-primary">
                              <option value="Poor">Poor</option><option value="Fair">Fair</option><option value="Good">Good</option><option value="Excellent">Excellent</option>
                           </select>
                        </div>
                        <div className="space-y-2">
                           <label className="text-xs text-text-secondary uppercase tracking-wider">Color</label>
                           <select value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="w-full bg-background border border-[#2C2C2E] text-white rounded-xl px-4 py-3 outline-none focus:border-primary capitalize">
                              {["black", "white", "blue", "grey", "red", "green", "yellow", "purple", "orange", "brown", "beige", "pink", "navy", "maroon"].map(c => <option key={c} value={c}>{c}</option>)}
                           </select>
                        </div>
                     </div>

                     <div className="space-y-3">
                        <label className="text-xs text-text-secondary uppercase tracking-wider">Style Context</label>
                        <div className="flex flex-wrap gap-2">
                           {["Casual", "Formal", "Party", "Ethnic"].map((opt) => (
                              <button key={opt} onClick={() => toggleStyle(opt)} className={`px-4 py-2 rounded-full text-sm border transition-colors ${style.includes(opt) ? "bg-primary border-primary text-background font-medium" : "bg-transparent border-[#2C2C2E] text-text-secondary hover:border-text-secondary"}`}>
                                 {opt}
                              </button>
                           ))}
                        </div>
                     </div>

                     <div className="space-y-3">
                        <label className="text-xs text-text-secondary uppercase tracking-wider">Seasonality</label>
                        <div className="flex flex-wrap gap-2">
                           {["Summer", "Winter", "All"].map((opt) => (
                              <button key={opt} onClick={() => toggleSeason(opt)} className={`px-4 py-2 rounded-full text-sm border transition-colors ${season.includes(opt) ? "bg-primary border-primary text-background font-medium" : "bg-transparent border-[#2C2C2E] text-text-secondary hover:border-text-secondary"}`}>
                                 {opt}
                              </button>
                           ))}
                        </div>
                     </div>

                     <div className="pt-6 border-t border-[#2C2C2E]">
                        <button onClick={handleSave} disabled={loading} className="w-full py-4 bg-primary text-background font-medium rounded-xl hover:bg-primary/90 transition-colors flex justify-center items-center gap-2 text-lg">
                           {loading ? "Saving Item..." : <><Check /> Add to Digital Wardrobe</>}
                        </button>
                     </div>
                  </div>
               ) : (
                  <div className="h-full flex flex-col items-center justify-center text-text-secondary opacity-50">
                     <AutoAwesome sx={{ fontSize: 64, mb: 4 }} />
                     <p className="text-lg font-medium text-white mb-2">Upload an image to start</p>
                     <p className="text-sm text-center max-w-xs">Our AI will automatically extract features like color, type, pattern, and style.</p>
                  </div>
               )}
           </div>
        </div>
      ) : (
        <WardrobeGrid />
      )}
    </div>
  );
};

export default AddClothes;
