import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../supabaseClient";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { 
  Leaf, Flame, TrendingUp, ChefHat, Sparkles, 
  Cloud, Droplets, Loader2, ArrowRight
} from "lucide-react";
import { motion, useMotionTemplate, useMotionValue, useSpring, useInView } from "framer-motion";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';

// 🔥 ANIMATION 1: Kinetic Number Roller
function AnimatedNumber({ value, prefix = "" }) {
  const ref = useRef(null);
  const motionValue = useMotionValue(0);
  const springValue = useSpring(motionValue, { damping: 50, stiffness: 100 });
  const isInView = useInView(ref, { once: true, margin: "-10px" });

  useEffect(() => {
    if (isInView) {
      motionValue.set(parseFloat(value));
    }
  }, [motionValue, isInView, value]);

  useEffect(() => {
    springValue.on("change", (latest) => {
      if (ref.current) {
        // Format with 2 decimals if it's the savings stat
        const isDecimal = value.toString().includes(".");
        ref.current.textContent = prefix + latest.toFixed(isDecimal ? 2 : 0);
      }
    });
  }, [springValue, prefix, value]);

  return <span ref={ref}>{prefix}0</span>;
}

// 🔥 ANIMATION 2: Mouse Spotlight Tracker
function SpotlightCard({ children, className = "" }) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove({ currentTarget, clientX, clientY }) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  return (
    <motion.div
      className={`relative group overflow-hidden ${className}`}
      onMouseMove={handleMouseMove}
    >
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-[2rem] opacity-0 transition duration-300 group-hover:opacity-100 z-20"
        style={{
          background: useMotionTemplate`
            radial-gradient(
              400px circle at ${mouseX}px ${mouseY}px,
              rgba(255,255,255,0.1),
              transparent 80%
            )
          `,
        }}
      />
      {children}
    </motion.div>
  );
}

// --- PREMIUM TOOLTIPS ---
const AreaTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-zinc-950/90 backdrop-blur-3xl border border-white/10 p-4 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.5)]">
        <p className="text-white font-black mb-2">{label}</p>
        <p className="text-emerald-400 text-sm flex items-center gap-2 font-medium">
          <Leaf size={14} /> Impact Score: {payload[0].value}
        </p>
        <p className="text-teal-400 text-sm flex items-center gap-2 font-medium mt-1">
          <TrendingUp size={14} /> $ Saved: {payload[1].value}
        </p>
      </div>
    );
  }
  return null;
};

const BarTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-zinc-950/90 backdrop-blur-3xl border border-white/10 p-3 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.5)]">
        <p className="text-cyan-400 text-sm flex items-center gap-2 font-bold">
          <Cloud size={14} /> {payload[0].value} kg CO₂ Offset
        </p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const { user } = useAuth();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ diverted: 0, water: 0, meals: 0, savings: "0.00" });
  const [impactChart, setImpactChart] = useState([]);
  const [carbonChart, setCarbonChart] = useState([]);

  useEffect(() => {
    const fetchRealData = async () => {
      if (!user) return;
      try {
        const { data, error } = await supabase
          .from('recipes')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        
        if (data) {
          setRecipes(data);
          const totalMeals = data.length;
          setStats({ 
            diverted: totalMeals * 4, 
            water: totalMeals * 150, 
            meals: totalMeals, 
            savings: (totalMeals * 12.50).toFixed(2) 
          });

          const last7Days = [...Array(7)].map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (6 - i));
            return d.toISOString().split('T')[0];
          });
          
          setImpactChart(last7Days.map(dateStr => {
             const dayMeals = data.filter(r => r.created_at.startsWith(dateStr)).length;
             return {
               name: new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short' }),
               impact: dayMeals * 4,
               savings: dayMeals * 12.5
             };
          }));

          setCarbonChart([
            { name: 'Week 1', offset: totalMeals > 0 ? 12 : 0 },
            { name: 'Week 2', offset: totalMeals > 1 ? 25 : 0 },
            { name: 'Week 3', offset: totalMeals > 2 ? 18 : 0 },
            { name: 'Week 4', offset: totalMeals * 5 },
          ]);
        }
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRealData();
  }, [user]);

  const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
  const itemVariants = { hidden: { opacity: 0, y: 30, filter: "blur(10px)" }, show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { type: "spring", stiffness: 80, damping: 20 } } };

  if (loading) return <div className="flex-1 h-screen flex items-center justify-center"><Loader2 className="animate-spin w-12 h-12 text-emerald-500 opacity-50" /></div>;

  return (
    <div className="p-6 md:p-10 max-w-[1600px] mx-auto pt-12 lg:pt-16">
      <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-10">
        
        {/* Header & CTA */}
        <motion.div variants={itemVariants} className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 bg-zinc-950/40 backdrop-blur-3xl border border-white/5 p-10 rounded-[2.5rem] relative overflow-hidden shadow-2xl group">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-emerald-500/10 to-teal-500/10 rounded-full blur-[100px] group-hover:opacity-100 opacity-60 transition-opacity duration-1000 pointer-events-none" />
          
          <div className="relative z-10">
            <h1 className="text-4xl md:text-6xl font-black tracking-tighter mb-3 text-white">Command Center.</h1>
            <p className="text-zinc-400 text-lg md:text-xl font-medium tracking-wide">Your global environmental impact and financial savings.</p>
          </div>
          
          <Link to="/generate" className="relative z-10">
            <Button className="h-14 px-8 bg-white text-zinc-950 hover:bg-zinc-200 rounded-2xl font-black text-lg transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_40px_rgba(255,255,255,0.3)] hover:-translate-y-1 group/btn">
              <Sparkles className="mr-3 w-5 h-5 text-emerald-600 group-hover/btn:rotate-12 transition-transform" /> 
              Initiate AI Vision
            </Button>
          </Link>
        </motion.div>

        {/* Dynamic 4-Column Stats Grid */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {[
            { label: "Items Diverted", value: stats.diverted, prefix: "", icon: Leaf, color: "text-emerald-400", bg: "from-emerald-400 to-teal-600", shadow: "shadow-emerald-500/10" },
            { label: "Water Saved (L)", value: stats.water, prefix: "", icon: Droplets, color: "text-blue-400", bg: "from-blue-400 to-cyan-600", shadow: "shadow-blue-500/10" },
            { label: "Meals Generated", value: stats.meals, prefix: "", icon: Flame, color: "text-orange-400", bg: "from-orange-400 to-red-600", shadow: "shadow-orange-500/10" },
            { label: "Net Savings", value: stats.savings, prefix: "$", icon: TrendingUp, color: "text-purple-400", bg: "from-fuchsia-400 to-purple-600", shadow: "shadow-purple-500/10" }
          ].map((stat, i) => (
            <SpotlightCard key={i}>
              <Card className="bg-zinc-950/40 backdrop-blur-3xl border-white/5 p-8 rounded-[2rem] relative h-full group-hover:bg-white/[0.02] transition-colors duration-500 shadow-xl">
                
                {/* 🔥 ANIMATION 3: Zero-Gravity Floating Background Icon */}
                <motion.div 
                  animate={{ y: [0, -15, 0] }} 
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: i * 0.2 }}
                  className="absolute -top-10 -right-10 p-8 opacity-[0.03] group-hover:scale-110 group-hover:opacity-[0.06] transition-all duration-700 pointer-events-none"
                >
                  <stat.icon size={160} />
                </motion.div>

                <div className="flex items-center gap-4 mb-6 relative z-10">
                  <div className={`p-3 bg-white/5 rounded-xl border border-white/10 ${stat.color} shadow-lg ${stat.shadow}`}>
                    <stat.icon size={22} />
                  </div>
                  <p className="text-zinc-400 font-bold text-xs uppercase tracking-widest">{stat.label}</p>
                </div>

                <h3 className={`text-5xl lg:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-br ${stat.bg} relative z-10 tracking-tighter`}>
                  <AnimatedNumber value={stat.value} prefix={stat.prefix} />
                </h3>
              </Card>
            </SpotlightCard>
          ))}
        </motion.div>

        {/* Dynamic Charts Row */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <SpotlightCard className="xl:col-span-2 rounded-[2.5rem]">
            <Card className="h-full bg-zinc-950/40 backdrop-blur-3xl border-white/5 p-8 md:p-10 shadow-2xl flex flex-col group hover:border-white/10 transition-colors relative z-10">
              <div className="mb-10">
                <h2 className="text-3xl font-black tracking-tighter mb-2 text-white">Growth Trajectory</h2>
                <p className="text-zinc-400 text-sm font-medium">Your dynamic efficiency rating over the last 7 days.</p>
              </div>
              <div className="flex-1 min-h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={impactChart} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorImpact" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorSavings" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2dd4bf" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#2dd4bf" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" vertical={false} />
                    <XAxis dataKey="name" stroke="rgba(255,255,255,0.2)" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} dy={10} />
                    <YAxis stroke="rgba(255,255,255,0.2)" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} dx={-10} />
                    <Tooltip content={<AreaTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 2, fill: 'transparent' }} />
                    <Area type="monotone" dataKey="impact" stroke="#10b981" strokeWidth={4} fillOpacity={1} fill="url(#colorImpact)" />
                    <Area type="monotone" dataKey="savings" stroke="#2dd4bf" strokeWidth={4} fillOpacity={1} fill="url(#colorSavings)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </SpotlightCard>

          <SpotlightCard className="rounded-[2.5rem]">
            <Card className="h-full bg-zinc-950/40 backdrop-blur-3xl border-white/5 p-8 md:p-10 shadow-2xl flex flex-col group hover:border-white/10 transition-colors relative z-10">
              <div className="mb-10">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-cyan-500/10 rounded-lg border border-cyan-500/20"><Cloud className="text-cyan-400" size={20} /></div>
                  <h2 className="text-3xl font-black tracking-tighter text-white">CO₂ Offset</h2>
                </div>
                <p className="text-zinc-400 text-sm font-medium">Monthly carbon reduction based on meals.</p>
              </div>
              <div className="flex-1 min-h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={carbonChart} margin={{ top: 10, right: 0, left: -20, bottom: 0 }} barSize={32}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" vertical={false} />
                    <XAxis dataKey="name" stroke="rgba(255,255,255,0.2)" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} dy={10} />
                    <YAxis stroke="rgba(255,255,255,0.2)" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12, fontWeight: 600 }} axisLine={false} tickLine={false} dx={-10} />
                    <Tooltip content={<BarTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
                    <Bar dataKey="offset" fill="#06b6d4" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </SpotlightCard>
        </motion.div>

        {/* Dynamic Data Table */}
        <motion.div variants={itemVariants}>
          <Card className="bg-zinc-950/40 backdrop-blur-3xl border-white/5 rounded-[2.5rem] overflow-hidden shadow-2xl">
            <div className="p-8 md:p-10 border-b border-white/5 flex justify-between items-center bg-black/20">
              <div>
                <h2 className="text-3xl font-black tracking-tighter mb-2 text-white">Recent AI Recipes</h2>
                <p className="text-zinc-400 text-sm font-medium">Your historical database log.</p>
              </div>
              {recipes.length > 0 && (
                <Link to="/community" className="hidden sm:flex items-center text-sm font-bold text-emerald-400 hover:text-emerald-300 transition-colors">
                  View Public Network <ArrowRight size={16} className="ml-2" />
                </Link>
              )}
            </div>
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white/[0.02] text-zinc-500 text-xs uppercase tracking-widest">
                    <th className="px-10 py-5 font-bold">Recipe Title</th>
                    <th className="px-10 py-5 font-bold">Date Generated</th>
                    <th className="px-10 py-5 font-bold">Ingredients Used</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {recipes.length === 0 ? (
                    <tr>
                      <td colSpan="3" className="px-10 py-16 text-center">
                        <ChefHat size={40} className="mx-auto mb-4 text-zinc-700" />
                        <p className="text-zinc-400 font-bold">No recipes generated yet. Go make some magic!</p>
                      </td>
                    </tr>
                  ) : (
                    recipes.map((recipe) => (
                      <tr key={recipe.id} className="hover:bg-white/[0.03] transition-colors group cursor-default">
                        <td className="px-10 py-6 font-black text-white flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl flex-shrink-0 bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20 group-hover:scale-105 transition-transform">
                            <ChefHat size={20} />
                          </div>
                          <span className="truncate max-w-[200px] md:max-w-[300px] block">{recipe.recipe_title}</span>
                        </td>
                        <td className="px-10 py-6 text-zinc-400 text-sm font-medium whitespace-nowrap">
                          {new Date(recipe.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                        <td className="px-10 py-6 text-zinc-500 text-sm font-medium truncate max-w-[300px]">
                          {recipe.detected_ingredients}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </motion.div>

      </motion.div>
    </div>
  );
}