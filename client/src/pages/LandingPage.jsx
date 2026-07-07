import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Leaf, Sparkles, ChefHat, Camera, ArrowRight, Flame } from "lucide-react";
import { motion } from "framer-motion";

// Reusable floating element component for background magic
const FloatingIcon = ({ icon: Icon, delay, x, y, size = 24, color = "text-emerald-500" }) => (
  <motion.div
    animate={{ 
      y: [0, -30, 0], 
      x: [0, 15, 0], 
      rotate: [0, 10, -10, 0] 
    }}
    transition={{ 
      duration: 8, 
      repeat: Infinity, 
      delay, 
      ease: "easeInOut" 
    }}
    className={`absolute ${x} ${y} p-4 rounded-3xl bg-white/[0.02] backdrop-blur-2xl border border-white/[0.05] shadow-[0_0_30px_rgba(16,185,129,0.1)]`}
  >
    <Icon size={size} className={color} />
  </motion.div>
);

export default function LandingPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const navigate = useNavigate();
  const { user } = useAuth();

  // Safely redirect if the user is already logged in
  useEffect(() => {
    if (user) {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate("/dashboard");
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        navigate("/dashboard"); 
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Prevent rendering the login page while redirecting
  if (user) return null;

  // Staggered animation variants for the text
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30, filter: "blur(10px)" },
    show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { type: "spring", stiffness: 80 } }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#030712] selection:bg-emerald-500/30">
      
      {/* ==================================================== */}
      {/* 1. JAW-DROPPING BACKGROUND ENGINE                    */}
      {/* ==================================================== */}
      
      {/* Deep Space Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_20%,transparent_100%)]"></div>

      {/* Breathing Aurora Orbs */}
      <motion.div 
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3], rotate: [0, 90, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute -top-[20%] -left-[10%] w-[800px] h-[800px] bg-emerald-900/30 rounded-full blur-[150px] pointer-events-none"
      />
      <motion.div 
        animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.4, 0.2], rotate: [0, -90, 0] }}
        transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
        className="absolute -bottom-[20%] -right-[10%] w-[900px] h-[900px] bg-indigo-900/30 rounded-full blur-[150px] pointer-events-none"
      />
      <motion.div 
        animate={{ scale: [1, 1.1, 1], opacity: [0.1, 0.3, 0.1] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[20%] left-[40%] w-[600px] h-[600px] bg-teal-800/20 rounded-full blur-[120px] pointer-events-none"
      />

      {/* Floating 3D Elements */}
      <div className="hidden lg:block">
        <FloatingIcon icon={Camera} delay={0} x="left-[5%]" y="top-[20%]" size={36} color="text-teal-400/80" />
        <FloatingIcon icon={Leaf} delay={2} x="left-[45%]" y="top-[10%]" size={28} color="text-emerald-400/80" />
        <FloatingIcon icon={Flame} delay={4} x="left-[35%]" y="bottom-[15%]" size={40} color="text-orange-400/80" />
      </div>

      {/* ==================================================== */}
      {/* 2. FOREGROUND CONTENT & GLASSMORPHISM                */}
      {/* ==================================================== */}

      <div className="relative z-10 w-full max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center px-6 py-12">
        
        {/* Left Side - Cinematic Typography */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="flex flex-col justify-center"
        >
          <motion.div variants={itemVariants} className="mb-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.03] border border-white/[0.08] backdrop-blur-md shadow-[0_0_20px_rgba(255,255,255,0.02)]">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,1)]"></span>
              <span className="text-sm font-medium text-zinc-300 tracking-wide uppercase">Vision AI v2.0 Live</span>
            </div>
          </motion.div>
          
          <motion.h1 variants={itemVariants} className="text-6xl md:text-7xl font-black text-white tracking-tighter leading-[1.05] mb-6">
            Leftovers into <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 drop-shadow-[0_0_30px_rgba(16,185,129,0.3)]">
              Culinary Magic.
            </span>
          </motion.h1>
          
          <motion.p variants={itemVariants} className="text-xl text-zinc-400 mb-10 leading-relaxed max-w-lg font-light">
            Don't throw it away. Snap a photo of your fridge and let our hyper-advanced AI identify ingredients to generate Michelin-tier zero-waste recipes instantly.
          </motion.p>
          
          <motion.div variants={itemVariants} className="flex flex-wrap gap-4">
            <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-white/[0.02] border border-white/[0.05] backdrop-blur-sm">
              <Sparkles className="text-emerald-400" size={20} />
              <span className="text-zinc-200 font-medium">Groq AI Powered</span>
            </div>
            <div className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-white/[0.02] border border-white/[0.05] backdrop-blur-sm">
              <ChefHat className="text-cyan-400" size={20} />
              <span className="text-zinc-200 font-medium">Gourmet Output</span>
            </div>
          </motion.div>
        </motion.div>

        {/* Right Side - Ultra Premium Glass Card */}
        <motion.div 
          initial={{ opacity: 0, x: 50, rotateY: -15 }}
          animate={{ opacity: 1, x: 0, rotateY: 0 }}
          transition={{ duration: 1, delay: 0.4, type: "spring", stiffness: 50 }}
          style={{ perspective: "1000px" }}
          className="flex justify-center lg:justify-end"
        >
          <div className="w-full max-w-md p-8 sm:p-10 rounded-[2.5rem] bg-zinc-950/40 backdrop-blur-2xl border border-white/[0.08] shadow-[0_0_50px_rgba(0,0,0,0.5),inset_0_0_20px_rgba(255,255,255,0.02)] relative overflow-hidden">
            
            {/* Card inner glow */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent opacity-50"></div>

            <div className="mb-10">
              <h2 className="text-3xl font-bold text-white mb-3 tracking-tight">
                {isLogin ? "Access Portal" : "Join the Movement"}
              </h2>
              <p className="text-zinc-400 text-sm">
                {isLogin ? "Authenticate to access your recipe dashboard and analytics." : "Create a secure account to track your environmental impact."}
              </p>
            </div>

            <form onSubmit={handleAuth} className="space-y-6">
              <div className="space-y-3">
                <Label htmlFor="email" className="text-zinc-300 text-xs font-bold uppercase tracking-wider">Email Address</Label>
                <div className="relative">
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="chef@kitchen.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="bg-black/50 border-white/10 focus:border-emerald-500/50 focus:ring-emerald-500/20 h-14 text-white pl-4 rounded-2xl transition-all shadow-inner"
                  />
                </div>
              </div>
              <div className="space-y-3">
                <Label htmlFor="password" className="text-zinc-300 text-xs font-bold uppercase tracking-wider">Secure Password</Label>
                <Input 
                  id="password" 
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required 
                  className="bg-black/50 border-white/10 focus:border-emerald-500/50 focus:ring-emerald-500/20 h-14 text-white pl-4 rounded-2xl transition-all shadow-inner"
                />
              </div>
              
              {error && (
                <motion.p initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="text-xs text-red-400 font-bold bg-red-500/10 border border-red-500/20 p-3 rounded-xl">
                  {error}
                </motion.p>
              )}
              
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="pt-2">
                <Button 
                  type="submit" 
                  className="w-full h-14 text-base font-bold bg-white text-zinc-950 hover:bg-zinc-200 rounded-2xl shadow-[0_0_20px_rgba(255,255,255,0.1)] transition-all group"
                  disabled={loading}
                >
                  {loading ? "Authenticating..." : (isLogin ? "Sign In Securely" : "Create Account")}
                  {!loading && <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />}
                </Button>
              </motion.div>
            </form>

            <div className="mt-10 text-center">
              <p className="text-zinc-500 text-sm">
                {isLogin ? "New to ZeroWaste? " : "Already registered? "}
                <button 
                  onClick={() => setIsLogin(!isLogin)}
                  className="text-white font-bold hover:text-emerald-400 hover:underline transition-all"
                >
                  {isLogin ? "Create an account" : "Sign in here"}
                </button>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}