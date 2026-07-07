import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/AuthContext";
import { Card } from "../components/ui/card";
import { TreePine, Car, Droplets, Zap, Activity, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

// Custom Glowing Radial Progress Ring - Ascended
const RadialProgress = ({ progress, size = 350, strokeWidth = 24, color = "#22d3ee" }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      
      {/* Dynamic Background Aura */}
      <motion.div 
        animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="absolute inset-0 rounded-full blur-[60px] pointer-events-none"
        style={{ backgroundColor: color }}
      />

      <svg width={size} height={size} className="transform -rotate-90 absolute z-10">
        {/* Background Track */}
        <circle cx={size / 2} cy={size / 2} r={radius} stroke="rgba(255,255,255,0.05)" strokeWidth={strokeWidth} fill="none" />
        
        {/* Animated Neon Progress Ring */}
        <motion.circle
          cx={size / 2} cy={size / 2} r={radius}
          stroke={color} strokeWidth={strokeWidth} fill="none"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 2.5, ease: "easeOut", delay: 0.5 }}
          strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 15px ${color})` }}
        />
      </svg>
      
      {/* Inner Data Readout */}
      <div className="absolute text-center z-20 flex flex-col items-center">
        <motion.p 
          initial={{ opacity: 0, scale: 0.8, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ delay: 1.5, type: "spring" }}
          className="text-7xl font-black text-white tracking-tighter"
        >
          {progress}<span className="text-3xl text-zinc-500 font-bold ml-1">%</span>
        </motion.p>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}>
          <p className="text-sm font-black text-cyan-400 uppercase tracking-[0.2em] mt-3">Eco-Efficiency</p>
        </motion.div>
      </div>
    </div>
  );
};

export default function Impact() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ meals: 0, carbon: 0, water: 0, trees: 0, miles: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRealData = async () => {
      const { data } = await supabase.from('recipes').select('*').eq('user_id', user.id);
      if (data) {
        const meals = data.length;
        setStats({
          meals: meals,
          carbon: (meals * 2.5).toFixed(1), // 2.5kg CO2 saved per zero-waste meal
          water: meals * 150, // 150L water saved
          trees: (meals * 0.1).toFixed(1), // 1 tree offsets ~25kg a year
          miles: meals * 6 // equivalent miles driven in a gas car
        });
      }
      setLoading(false);
    };
    fetchRealData();
  }, [user]);

  // Premium Animation Variants
  const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.15 } } };
  const headerVariants = { hidden: { opacity: 0, y: -20 }, show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 80 } } };
  
  // Independent floating physics for the cards
  const generateFloat = (delay) => ({
    y: [0, -12, 0],
    transition: { duration: 5, repeat: Infinity, ease: "easeInOut", delay: delay }
  });

  if (loading) {
    return (
      <div className="flex-1 h-screen flex items-center justify-center">
        <Loader2 className="animate-spin w-12 h-12 text-cyan-500 opacity-50" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 max-w-[1600px] mx-auto pt-12 lg:pt-16">
      
      <motion.div variants={containerVariants} initial="hidden" animate="show">
        
        {/* Header Section */}
        <motion.div variants={headerVariants} className="mb-16 relative">
          <div className="absolute top-1/2 left-[10%] -translate-y-1/2 w-[300px] h-[300px] bg-cyan-500/20 rounded-full blur-[120px] pointer-events-none" />
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 mb-6 shadow-[0_0_20px_rgba(34,211,238,0.15)]">
              <Activity size={16} />
              <span className="text-sm font-bold tracking-widest uppercase">Telemetry Active</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-4 text-white">
              The <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-emerald-400 drop-shadow-[0_0_30px_rgba(52,211,153,0.4)]">Impact Nexus.</span>
            </h1>
            <p className="text-zinc-400 text-xl max-w-2xl font-medium tracking-wide">Your lifetime environmental statistics dynamically translated into real-world equivalents.</p>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-16 items-center">
          
          {/* Left Side: The Glowing Radial Engine */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.8, rotate: -5 }} 
            animate={{ opacity: 1, scale: 1, rotate: 0 }} 
            transition={{ duration: 1.5, type: "spring", bounce: 0.4 }} 
            className="flex justify-center relative"
          >
            <div className="relative z-10 bg-zinc-950/40 backdrop-blur-3xl p-12 md:p-16 rounded-full border border-white/10 shadow-[0_20px_80px_rgba(0,0,0,0.8),inset_0_0_40px_rgba(34,211,238,0.1)]">
              {/* Note: The Math.min ensures the visual ring never breaks past 100% */}
              <RadialProgress progress={Math.min(stats.meals * 5, 99)} size={350} strokeWidth={24} color="#2dd4bf" />
            </div>
          </motion.div>

          {/* Right Side: 3D Floating Equivalency Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Card 1: Trees */}
            <motion.div variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }} animate={generateFloat(0)}>
              <Card className="bg-zinc-950/40 backdrop-blur-3xl border-emerald-500/20 p-8 rounded-[2.5rem] relative overflow-hidden group shadow-[0_10px_40px_rgba(0,0,0,0.4)] hover:shadow-[0_20px_60px_rgba(16,185,129,0.15)] transition-shadow duration-500 h-full">
                <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:scale-125 group-hover:opacity-[0.08] transition-all duration-700 pointer-events-none"><TreePine size={120} /></div>
                <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-2xl w-fit mb-6 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.2)]"><TreePine size={24} /></div>
                <h3 className="text-6xl font-black text-white mb-2 tracking-tighter">{stats.trees}</h3>
                <p className="text-zinc-400 font-bold uppercase tracking-wider text-xs">Trees Planted Equivalent</p>
              </Card>
            </motion.div>

            {/* Card 2: Miles Driven */}
            <motion.div variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }} animate={generateFloat(0.5)}>
              <Card className="bg-zinc-950/40 backdrop-blur-3xl border-cyan-500/20 p-8 rounded-[2.5rem] relative overflow-hidden group shadow-[0_10px_40px_rgba(0,0,0,0.4)] hover:shadow-[0_20px_60px_rgba(6,182,212,0.15)] transition-shadow duration-500 h-full">
                <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:scale-125 group-hover:opacity-[0.08] transition-all duration-700 pointer-events-none"><Car size={120} /></div>
                <div className="p-3 bg-cyan-500/10 text-cyan-400 rounded-2xl w-fit mb-6 border border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.2)]"><Car size={24} /></div>
                <h3 className="text-6xl font-black text-white mb-2 tracking-tighter">{stats.miles}</h3>
                <p className="text-zinc-400 font-bold uppercase tracking-wider text-xs">Miles of Emissions Avoided</p>
              </Card>
            </motion.div>

            {/* Card 3: Water Saved */}
            <motion.div variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }} animate={generateFloat(1.0)}>
              <Card className="bg-zinc-950/40 backdrop-blur-3xl border-blue-500/20 p-8 rounded-[2.5rem] relative overflow-hidden group shadow-[0_10px_40px_rgba(0,0,0,0.4)] hover:shadow-[0_20px_60px_rgba(59,130,246,0.15)] transition-shadow duration-500 h-full">
                <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:scale-125 group-hover:opacity-[0.08] transition-all duration-700 pointer-events-none"><Droplets size={120} /></div>
                <div className="p-3 bg-blue-500/10 text-blue-400 rounded-2xl w-fit mb-6 border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.2)]"><Droplets size={24} /></div>
                <h3 className="text-6xl font-black text-white mb-2 tracking-tighter">{stats.water}<span className="text-3xl text-zinc-500 ml-1">L</span></h3>
                <p className="text-zinc-400 font-bold uppercase tracking-wider text-xs">Liters of Water Conserved</p>
              </Card>
            </motion.div>

            {/* Card 4: Energy Saved */}
            <motion.div variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }} animate={generateFloat(1.5)}>
              <Card className="bg-zinc-950/40 backdrop-blur-3xl border-yellow-500/20 p-8 rounded-[2.5rem] relative overflow-hidden group shadow-[0_10px_40px_rgba(0,0,0,0.4)] hover:shadow-[0_20px_60px_rgba(234,179,8,0.15)] transition-shadow duration-500 h-full">
                <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:scale-125 group-hover:opacity-[0.08] transition-all duration-700 pointer-events-none"><Zap size={120} /></div>
                <div className="p-3 bg-yellow-500/10 text-yellow-400 rounded-2xl w-fit mb-6 border border-yellow-500/20 shadow-[0_0_15px_rgba(234,179,8,0.2)]"><Zap size={24} /></div>
                <h3 className="text-6xl font-black text-white mb-2 tracking-tighter">{stats.carbon}<span className="text-3xl text-zinc-500 ml-1">kg</span></h3>
                <p className="text-zinc-400 font-bold uppercase tracking-wider text-xs">Raw CO₂ Offset</p>
              </Card>
            </motion.div>

          </div>
        </div>
      </motion.div>
    </div>
  );
}