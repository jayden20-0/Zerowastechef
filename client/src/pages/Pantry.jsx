import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Plus, Trash2, AlertCircle, CheckCircle2, Clock, Apple, Wheat, Beef, Loader2, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Pantry() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [newItem, setNewItem] = useState({ name: "", category: "Produce", days: 7 });
  const [loading, setLoading] = useState(true);

  // Fetch Pantry Items
  useEffect(() => {
    const fetchPantry = async () => {
      if (!user) return;
      const { data } = await supabase
        .from('pantry_items')
        .select('*')
        .eq('user_id', user.id)
        .order('expires_at', { ascending: true });
      if (data) setItems(data);
      setLoading(false);
    };
    fetchPantry();
  }, [user]);

  // Add Item
  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!newItem.name) return;

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + parseInt(newItem.days));

    const { data, error } = await supabase
      .from('pantry_items')
      .insert([{ 
        user_id: user.id, 
        item_name: newItem.name, 
        category: newItem.category, 
        expires_at: expiresAt.toISOString().split('T')[0] 
      }])
      .select();

    if (!error && data) {
      setItems([...items, data[0]].sort((a, b) => new Date(a.expires_at) - new Date(b.expires_at)));
      setNewItem({ ...newItem, name: "" }); // Reset input
    }
  };

  // Delete Item
  const handleDelete = async (id) => {
    await supabase.from('pantry_items').delete().eq('id', id);
    setItems(items.filter(item => item.id !== id));
  };

  // Logic to calculate days remaining and color codes
  const getStatus = (expiryDate) => {
    const days = Math.ceil((new Date(expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
    if (days < 0) return { text: "Expired", color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/20", glow: "shadow-[0_0_15px_rgba(239,68,68,0.15)]" };
    if (days <= 3) return { text: `${days} Days Left`, color: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/20", glow: "shadow-[0_0_15px_rgba(249,115,22,0.15)]" };
    return { text: `${days} Days Left`, color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20", glow: "shadow-[0_0_15px_rgba(16,185,129,0.15)]" };
  };

  const getCategoryIcon = (category) => {
    if (category === "Meat/Dairy") return <Beef size={18} />;
    if (category === "Pantry") return <Wheat size={18} />;
    return <Apple size={18} />;
  };

  const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
  const itemVariants = { hidden: { opacity: 0, y: 20, filter: "blur(10px)" }, show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { type: "spring", stiffness: 80, damping: 20 } } };

  if (loading) {
    return (
      <div className="flex-1 h-screen flex items-center justify-center">
        <Loader2 className="animate-spin w-12 h-12 text-indigo-500 opacity-50" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 max-w-[1400px] mx-auto pt-12 lg:pt-16">
      <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-10">
        
        {/* Header Section */}
        <motion.div variants={itemVariants} className="relative mb-12">
          {/* Localized Indigo Glow */}
          <div className="absolute top-1/2 left-0 -translate-y-1/2 w-[300px] h-[300px] bg-indigo-500/20 rounded-full blur-[120px] pointer-events-none" />
          
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 mb-6 shadow-[0_0_20px_rgba(99,102,241,0.15)]">
              <Sparkles size={16} />
              <span className="text-sm font-bold tracking-widest uppercase">Inventory Tracker Active</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-black tracking-tighter mb-4 text-white">
              Smart <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400 drop-shadow-[0_0_30px_rgba(99,102,241,0.4)]">Pantry.</span>
            </h1>
            <p className="text-zinc-400 text-lg font-medium">Track your ingredients. Stop food waste before it happens.</p>
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8 items-start">
          
          {/* Add Item Form */}
          <motion.div variants={itemVariants} className="lg:sticky lg:top-10 z-20">
            <Card className="bg-zinc-950/40 backdrop-blur-3xl border-white/5 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
              
              <h2 className="text-2xl font-black tracking-tighter mb-8 flex items-center gap-3 text-white">
                <div className="p-2.5 bg-indigo-500/10 rounded-xl border border-indigo-500/20 text-indigo-400">
                  <Plus size={20} />
                </div>
                Log Ingredient
              </h2>
              
              <form onSubmit={handleAddItem} className="space-y-6 relative z-10">
                <div>
                  <label className="text-xs font-black text-zinc-500 uppercase tracking-widest mb-3 block">Item Name</label>
                  <input 
                    type="text"
                    value={newItem.name} 
                    onChange={(e) => setNewItem({...newItem, name: e.target.value})} 
                    placeholder="e.g., Organic Spinach" 
                    className="w-full bg-black/40 border border-white/10 text-white h-14 rounded-2xl px-5 outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all shadow-inner font-medium placeholder:text-zinc-600" 
                    required 
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-black text-zinc-500 uppercase tracking-widest mb-3 block">Category</label>
                    <div className="relative">
                      <select 
                        value={newItem.category} 
                        onChange={(e) => setNewItem({...newItem, category: e.target.value})}
                        className="w-full bg-black/40 border border-white/10 text-white h-14 rounded-2xl px-5 outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all shadow-inner font-medium appearance-none cursor-pointer"
                      >
                        <option className="bg-zinc-900 text-white">Produce</option>
                        <option className="bg-zinc-900 text-white">Meat/Dairy</option>
                        <option className="bg-zinc-900 text-white">Pantry</option>
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">▼</div>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-black text-zinc-500 uppercase tracking-widest mb-3 block">Shelf Life</label>
                    <div className="relative">
                      <select 
                        value={newItem.days} 
                        onChange={(e) => setNewItem({...newItem, days: e.target.value})}
                        className="w-full bg-black/40 border border-white/10 text-white h-14 rounded-2xl px-5 outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all shadow-inner font-medium appearance-none cursor-pointer"
                      >
                        <option value="3" className="bg-zinc-900 text-white">3 Days</option>
                        <option value="7" className="bg-zinc-900 text-white">1 Week</option>
                        <option value="14" className="bg-zinc-900 text-white">2 Weeks</option>
                        <option value="30" className="bg-zinc-900 text-white">1 Month+</option>
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">▼</div>
                    </div>
                  </div>
                </div>
                
                <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-black text-lg h-14 rounded-2xl mt-4 shadow-[0_0_20px_rgba(79,70,229,0.3)] hover:shadow-[0_0_30px_rgba(79,70,229,0.5)] transition-all hover:-translate-y-1">
                  Add to Inventory
                </Button>
              </form>
            </Card>
          </motion.div>

          {/* Inventory List */}
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence mode="popLayout">
              {items.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }} 
                  animate={{ opacity: 1, scale: 1 }} 
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="text-center p-16 bg-zinc-950/40 backdrop-blur-3xl border border-white/5 rounded-[2.5rem] shadow-2xl flex flex-col items-center justify-center h-full min-h-[400px]"
                >
                  <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-6 border border-white/10">
                    <Clock size={40} className="text-zinc-600" />
                  </div>
                  <p className="text-2xl font-black tracking-tighter text-white mb-2">Your pantry is empty.</p>
                  <p className="text-zinc-400 font-medium">Log some ingredients to start tracking your food waste.</p>
                </motion.div>
              ) : (
                items.map((item) => {
                  const status = getStatus(item.expires_at);
                  return (
                    <motion.div 
                      layout
                      key={item.id}
                      initial={{ opacity: 0, y: 20, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, x: -50, scale: 0.95 }}
                      transition={{ type: "spring", stiffness: 100, damping: 20 }}
                      className="group"
                    >
                      <Card className={`flex items-center justify-between p-6 rounded-[2rem] bg-zinc-950/40 backdrop-blur-3xl border border-white/5 hover:bg-white/[0.02] transition-colors ${status.glow} shadow-xl`}>
                        <div className="flex items-center gap-5">
                          <div className={`p-4 rounded-2xl ${status.bg} ${status.color} border ${status.border}`}>
                            {getCategoryIcon(item.category)}
                          </div>
                          <div>
                            <h3 className="font-black text-xl text-white tracking-tight">{item.item_name}</h3>
                            <p className="text-sm font-medium text-zinc-500 mt-1">{item.category}</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-6">
                          <div className={`hidden sm:flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm border ${status.bg} ${status.color} ${status.border}`}>
                            {status.text === "Expired" ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
                            {status.text}
                          </div>
                          
                          <button 
                            onClick={() => handleDelete(item.id)} 
                            className="p-3 rounded-xl bg-white/5 text-zinc-500 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20 border border-transparent transition-all"
                            aria-label="Delete item"
                          >
                            <Trash2 size={20} />
                          </button>
                        </div>
                      </Card>
                    </motion.div>
                  )
                })
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
}