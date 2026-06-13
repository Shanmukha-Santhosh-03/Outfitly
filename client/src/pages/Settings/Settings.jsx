import React, { useState, useEffect } from "react";
import API from "../../api/axios";
import { 
  Person, 
  Email, 
  Phone, 
  FormatQuote, 
  Save, 
  Notifications, 
  HelpOutline, 
  Logout,
  ChevronRight,
  CameraAlt,
  Gavel,
  Description,
  NotificationsActive,
  MailOutline,
  PhoneIphone,
  ShieldOutlined,
  ContactSupport
} from "@mui/icons-material";

const Settings = () => {
  const [activeTab, setActiveTab] = useState("profile");
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    bio: "",
    profileImage: ""
  });
  const [notifConfig, setNotifConfig] = useState({
    marketing: true,
    alerts: true,
    weekly: false
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await API.get("/user/profile");
        setProfile(res.data);
      } catch (err) {
        console.error("Failed to fetch profile", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleUpdate = async (e) => {
    if (e) e.preventDefault();
    try {
      setSaving(true);
      const res = await API.put("/user/profile", profile);
      setMessage({ type: "success", text: res.data.message });
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Failed to update profile" });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  if (loading) return <div className="py-20 flex justify-center text-text-secondary">Loading preferences...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-20">
      <header className="border-b border-[#2C2C2E] pb-6">
        <h1 className="text-4xl font-heading text-white">Settings</h1>
        <p className="text-text-secondary mt-2">Manage your profile and application preferences</p>
      </header>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Navigation Sidebar */}
        <div className="md:w-1/3 space-y-2">
          {[
            { id: "profile", label: "Edit Profile", icon: <Person /> },
            { id: "notifications", label: "Notifications", icon: <Notifications /> },
            { id: "legal", label: "Legal", icon: <Gavel /> },
            { id: "help", label: "Help & Support", icon: <HelpOutline /> },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all ${
                activeTab === item.id 
                ? "bg-primary/10 text-primary border border-primary/20 shadow-lg shadow-primary/5" 
                : "text-text-secondary hover:bg-surface hover:text-white"
              }`}
            >
              <div className="flex items-center gap-3 font-medium">
                {item.icon} {item.label}
              </div>
              <ChevronRight fontSize="small" />
            </button>
          ))}
          
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 p-4 rounded-2xl text-red-500 hover:bg-red-500/10 transition-all font-medium mt-8"
          >
            <Logout /> Log Out
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-surface border border-[#2C2C2E] rounded-3xl p-8 shadow-2xl relative overflow-hidden min-h-[500px]">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[100px] pointer-events-none"></div>

          {activeTab === "profile" && (
            <form onSubmit={handleUpdate} className="space-y-8 relative z-10 animate-fade-in">
              <div className="flex flex-col items-center mb-10">
                 <div className="relative group cursor-pointer">
                    <div className="w-24 h-24 rounded-full bg-background border-2 border-[#2C2C2E] flex items-center justify-center overflow-hidden group-hover:border-primary transition-all">
                       {profile.profileImage ? (
                         <img src={profile.profileImage} alt="profile" className="w-full h-full object-cover" />
                       ) : (
                         <Person sx={{ fontSize: 48 }} className="text-[#2C2C2E]" />
                       )}
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                       <CameraAlt className="text-white" />
                    </div>
                 </div>
                 <p className="text-xs text-text-secondary mt-3">Click to change profile picture</p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-text-secondary font-bold">Full Name</label>
                  <input 
                    type="text" 
                    value={profile.name}
                    onChange={(e) => setProfile({...profile, name: e.target.value})}
                    className="w-full bg-background border border-[#2C2C2E] text-white rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs uppercase tracking-widest text-text-secondary font-bold">Email Address</label>
                  <input type="email" value={profile.email} disabled className="w-full bg-background/50 border border-[#2C2C2E] text-text-secondary rounded-xl px-4 py-3 cursor-not-allowed" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-xs uppercase tracking-widest text-text-secondary font-bold">Phone Number</label>
                  <input 
                    type="text" 
                    value={profile.phone || ""}
                    onChange={(e) => setProfile({...profile, phone: e.target.value})}
                    className="w-full bg-background border border-[#2C2C2E] text-white rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-xs uppercase tracking-widest text-text-secondary font-bold">Bio</label>
                  <textarea 
                    rows="3"
                    value={profile.bio || ""}
                    onChange={(e) => setProfile({...profile, bio: e.target.value})}
                    className="w-full bg-background border border-[#2C2C2E] text-white rounded-xl px-4 py-3 outline-none focus:border-primary transition-colors resize-none"
                  />
                </div>
              </div>

              {message && (
                <div className={`p-4 rounded-xl text-sm font-medium ${message.type === 'success' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>
                  {message.text}
                </div>
              )}
              <button type="submit" disabled={saving} className="w-full py-4 bg-primary text-background font-bold rounded-2xl hover:shadow-lg disabled:opacity-50 transition-all flex items-center justify-center gap-2">
                {saving ? "Saving..." : <><Save /> Update Profile</>}
              </button>
            </form>
          )}

          {activeTab === "notifications" && (
            <div className="space-y-8 animate-fade-in relative z-10">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                  <NotificationsActive />
                </div>
                <div>
                  <h3 className="text-xl font-heading text-white">Notifications</h3>
                  <p className="text-xs text-text-secondary">Choose what you want to be notified about</p>
                </div>
              </div>
              <div className="space-y-4">
                {[
                  { id: "marketing", label: "Style Recommendations", desc: "Get daily outfit ideas and style tips based on your wardrobe." },
                  { id: "alerts", label: "Weather Alerts", desc: "Receive alerts when the weather changes significantly in your area." },
                  { id: "weekly", label: "Weekly Insights", desc: "A summary of your mostly worn items and wardrobe gaps." },
                ].map(opt => (
                  <div key={opt.id} className="flex items-center justify-between p-6 bg-background rounded-2xl border border-[#2C2C2E]">
                    <div className="max-w-[80%]">
                      <p className="text-white font-medium mb-1">{opt.label}</p>
                      <p className="text-xs text-text-secondary line-clamp-2">{opt.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={notifConfig[opt.id]} 
                        onChange={() => setNotifConfig({...notifConfig, [opt.id]: !notifConfig[opt.id]})}
                        className="sr-only peer" 
                      />
                      <div className="w-11 h-6 bg-[#2C2C2E] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                  </div>
                ))}
              </div>
              <button className="w-full py-4 bg-background border border-[#2C2C2E] text-white font-bold rounded-2xl hover:border-primary transition-all">
                Save Preferences
              </button>
            </div>
          )}

          {activeTab === "legal" && (
            <div className="space-y-8 animate-fade-in relative z-10 h-full overflow-y-auto max-h-[500px] scrollbar-hide">
              <div className="space-y-6">
                <div className="flex items-center gap-3 text-primary">
                  <ShieldOutlined />
                  <h3 className="text-xl font-heading text-white">Terms & Policy</h3>
                </div>
                <div className="p-6 bg-background rounded-2xl border border-[#2C2C2E] space-y-4">
                  <div className="flex items-center gap-3 text-white">
                    <Description fontSize="small" />
                    <p className="font-bold text-sm tracking-wider uppercase">Terms and Conditions</p>
                  </div>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    By using Outfitly, you agree to allow our AI models to analyze your uploaded imagery for fashion attribute extraction. Your data is stored securely and never sold to third parties.
                  </p>
                  <p className="text-xs text-text-secondary leading-relaxed font-italic border-t border-[#2C2C2E] pt-4">
                    Last updated: March 2026
                  </p>
                </div>
                <div className="p-6 bg-background rounded-2xl border border-[#2C2C2E] space-y-4">
                  <div className="flex items-center gap-3 text-white">
                    <ShieldOutlined fontSize="small" />
                    <p className="font-bold text-sm tracking-wider uppercase">Privacy Policy</p>
                  </div>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    Our Privacy Policy outlines how your personal information is collected, used, and shared when you visit or make a purchase from Outfitly.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === "help" && (
            <div className="space-y-8 animate-fade-in relative z-10 text-center flex flex-col items-center justify-center h-full pt-10">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-6">
                <ContactSupport sx={{ fontSize: 40 }} />
              </div>
              <h3 className="text-2xl font-heading text-white mb-2">How can we help?</h3>
              <p className="text-text-secondary max-w-sm mb-10 leading-relaxed">
                Our support team is available 24/7 to assist you with any wardrobe or platform related questions.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                <div className="p-6 bg-background rounded-3xl border border-[#2C2C2E] hover:border-primary/40 transition-all flex flex-col items-center gap-4">
                  <MailOutline className="text-primary" />
                  <div className="text-center">
                    <p className="text-xs text-text-secondary font-bold uppercase mb-1">Email Support</p>
                    <p className="text-white font-medium text-sm">support@outfitly.luxury</p>
                  </div>
                </div>
                <div className="p-6 bg-background rounded-3xl border border-[#2C2C2E] hover:border-primary/40 transition-all flex flex-col items-center gap-4">
                  <PhoneIphone className="text-primary" />
                  <div className="text-center">
                    <p className="text-xs text-text-secondary font-bold uppercase mb-1">Call Styling Desk</p>
                    <p className="text-white font-medium text-sm">+1 (800) OUT-FITLY</p>
                  </div>
                </div>
              </div>
              <div className="mt-10 p-4 bg-surface rounded-2xl border border-[#2C2C2E] text-[10px] text-text-secondary uppercase tracking-widest text-center">
                Operating in Paris, New York, and Tokyo
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
