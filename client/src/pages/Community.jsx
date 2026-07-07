import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { 
  Apple, Globe, Heart, BookmarkPlus, Share2, Loader2, CheckCircle2, Sparkles 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Community() {
  const { user } = useAuth();
  const [feed, setFeed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);

  // Fetch Public Recipes
  useEffect(() => {
    const fetchCommunityFeed = async () => {
      const { data, error } = await supabase
        .from('recipes')
        .select('*')
        .eq('is_public', true)
        .order('created_at', { ascending: false });
        
      if (!error && data) setFeed(data);
      setLoading(false);
    };
    fetchCommunityFeed();
  }, []);

  const handleSaveRecipe = async (recipe) => {
    setSavingId(recipe.id);
    try {
      await supabase.from('recipes').insert([{
        user_id: user.id,
        image_url: recipe.image_url,
        detected_ingredients: recipe.detected_ingredients,
        recipe_title: recipe.recipe_title,
        recipe_instructions: recipe.recipe_instructions,
        is_public: false 
      }]);
      setTimeout(() => setSavingId(null), 1000);
    } catch (error) {
      console.error(error);
      setSavingId(null);
    }
  };

  const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
  const itemVariants = { hidden: { opacity: 0, y: 30, filter: "blur(10px)" }, show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { type: "spring", stiffness: 80, damping: 20 } } };

  if (loading) {
    return (
      <div className="flex-1 h-screen flex items-center justify-center">
        <Loader2 className="animate-spin w-12 h-12 text-fuchsia-500 opacity-50" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 max-w-[1600px] mx-auto pt-12 lg:pt-16">
      <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-10">
        
        {/* Header Section */}
        <motion.div variants={itemVariants} className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6 relative">
          {/* Localized Fuchsia Glow */}
          <div className="absolute top-1/2 left-[20%] -translate-y-1/2 w-[400px] h-[400px] bg-fuchsia-600/15 rounded-full blur-[120px] pointer-events-none" />
          
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-fuchsia-500/10 border border-fuchsia-500/20 text-fuchsia-400 mb-6 shadow-[0_0_20px_rgba(217,70,239,0.15)]">
              <Sparkles size={16} />
              <span className="text-sm font-bold tracking-widest uppercase">Global Network Active</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-black tracking-tighter mb-4">
              Global <span className="text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 to-purple-500 drop-shadow-[0_0_30px_rgba(217,70,239,0.4)]">Community.</span>
            </h1>
            <p className="text-zinc-400 text-lg font-medium">Discover and save zero-waste recipes from chefs around the world.</p>
          </div>
          
          <div className="relative z-10 flex gap-2">
            <span className="px-5 py-2.5 rounded-2xl bg-white/5 border border-white/10 text-zinc-300 text-sm font-bold flex items-center backdrop-blur-md shadow-xl">
              <Globe className="mr-2 text-fuchsia-400" size={18} /> Live Feed
            </span>
          </div>
        </motion.div>

        <AnimatePresence>
          {feed.length === 0 ? (
            <motion.div variants={itemVariants} className="text-center py-24 bg-zinc-950/40 backdrop-blur-3xl rounded-[2.5rem] border border-white/5 shadow-2xl">
              <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-6 border border-white/10">
                <Globe size={40} className="text-zinc-600" />
              </div>
              <h3 className="text-3xl font-black tracking-tighter mb-2 text-white">The feed is quiet</h3>
              <p className="text-zinc-400 font-medium">No public recipes have been shared yet. Be the first!</p>
            </motion.div>
          ) : (
            <motion.div 
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
              variants={containerVariants}
            >
              {feed.map((recipe) => {
                const dynamicImageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(
                  recipe.recipe_title + ", michelin star plating, gourmet food photography, cinematic lighting, 8k resolution"
                )}?width=800&height=600&nologo=true`;

                return (
                  <motion.div key={recipe.id} variants={itemVariants}>
                    <Card className="bg-zinc-950/40 backdrop-blur-3xl border-white/5 rounded-[2rem] overflow-hidden group hover:border-fuchsia-500/30 transition-all duration-500 shadow-2xl hover:shadow-[0_10px_40px_rgba(217,70,239,0.1)] flex flex-col h-full">
                      
                      {/* Recipe Image Header */}
                      <div className="relative h-64 overflow-hidden bg-zinc-900 border-b border-white/5">
                        <div className="absolute inset-0 animate-pulse bg-zinc-800" />
                        
                        <img 
                          src={dynamicImageUrl} 
                          alt={recipe.recipe_title}
                          loading="lazy"
                          className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 z-10 opacity-90 group-hover:opacity-100"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent z-20" />
                        
                        <div className="absolute bottom-0 left-0 p-6 w-full z-30">
                          <h3 className="text-2xl font-black text-white leading-tight mb-2 drop-shadow-md tracking-tight">
                            {recipe.recipe_title}
                          </h3>
                          <p className="text-zinc-300 text-sm line-clamp-1 flex items-center gap-2 font-medium">
                            <Apple size={14} className="text-emerald-400 flex-shrink-0" />
                            <span className="truncate">{recipe.detected_ingredients}</span>
                          </p>
                        </div>
                      </div>

                      {/* Card Footer Actions */}
                      <div className="p-4 flex items-center justify-between bg-black/20">
                        <div className="flex gap-2">
                          <button className="p-3 rounded-xl bg-white/5 hover:bg-pink-500/20 text-zinc-400 hover:text-pink-400 transition-colors border border-transparent hover:border-pink-500/30">
                            <Heart size={20} />
                          </button>
                          <button className="p-3 rounded-xl bg-white/5 hover:bg-blue-500/20 text-zinc-400 hover:text-blue-400 transition-colors border border-transparent hover:border-blue-500/30">
                            <Share2 size={20} />
                          </button>
                        </div>
                        
                        <Button 
                          onClick={() => handleSaveRecipe(recipe)}
                          disabled={savingId === recipe.id}
                          className={`rounded-xl font-bold shadow-lg transition-all ${
                            savingId === recipe.id 
                              ? "bg-fuchsia-500/20 text-fuchsia-400 border border-fuchsia-500/30" 
                              : "bg-fuchsia-600 hover:bg-fuchsia-500 text-white"
                          }`}
                        >
                          {savingId === recipe.id ? (
                            <><CheckCircle2 size={18} className="mr-2" /> Saved!</>
                          ) : (
                            <><BookmarkPlus size={18} className="mr-2" /> Save</>
                          )}
                        </Button>
                      </div>
                    </Card>
                  </motion.div>
                )
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}