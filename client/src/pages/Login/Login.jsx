import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Visibility, VisibilityOff, ErrorOutline } from "@mui/icons-material";
import API from "../../api/axios";
import { motion } from "framer-motion";

const Login = () => {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError(""); // clear error when typing
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    
    try {
      const res = await API.post("/auth/login", form);
      localStorage.setItem("token", res.data.token);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="min-h-screen bg-background flex"
    >
      {/* Left Pane - Image Context */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-[#0F0F10] items-center justify-center">
        {/* Abstract Dark Luxury Mesh/Blur for context */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-white/5 rounded-full blur-[80px]"></div>
        
        <div className="relative z-10 p-20 max-w-2xl text-center">
            <h1 className="text-6xl font-heading text-white tracking-wide mb-6">
                Outfitly<span className="text-primary">.</span>
            </h1>
            <p className="text-xl text-text-secondary font-light leading-relaxed">
                Elevate your digital wardrobe. Curate, organize, and discover algorithmic 
                perfection with our Quantum-inspired AI fashion studio.
            </p>
        </div>
        
        {/* Optional overlay graphic / grid if needed */}
        <div className="absolute inset-0 border-r border-[#2C2C2E]/50 pointer-events-none"></div>
      </div>

      {/* Right Pane - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 xl:p-24 relative">
        <div className="w-full max-w-md">
          
          <div className="lg:hidden mb-12">
            <h1 className="text-4xl font-heading text-white tracking-wide">
                Outfitly<span className="text-primary">.</span>
            </h1>
          </div>

          <h2 className="text-3xl font-heading text-white mb-2">Welcome Back</h2>
          <p className="text-text-secondary mb-10 text-sm">Sign in to access your digital wardrobe.</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-4 bg-[#FF3B30]/10 border border-[#FF3B30]/30 rounded-xl flex items-center gap-3 text-[#FF3B30] text-sm font-medium animate-fade-in">
                <ErrorOutline fontSize="small" />
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-text-secondary font-medium">Email Address</label>
              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="Enter your email"
                className="w-full bg-surface border border-[#2C2C2E] text-white rounded-xl px-4 py-4 outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-text-secondary/50"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-text-secondary font-medium block">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  required
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className="w-full bg-surface border border-[#2C2C2E] text-white rounded-xl px-4 py-4 outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-text-secondary/50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary hover:text-white transition-colors"
                >
                  {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-primary text-background font-medium rounded-xl hover:bg-primary/90 transition-all flex justify-center items-center mt-8 disabled:opacity-70"
            >
              {isLoading ? "Authenticating..." : "Sign In"}
            </button>
          </form>

          <p className="text-sm text-text-secondary mt-8 text-center">
            New to Outfitly?{" "}
            <Link to="/register" className="text-primary hover:underline font-medium">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default Login;
