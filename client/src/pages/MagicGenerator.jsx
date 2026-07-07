import { useState, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../supabaseClient";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Camera, Sparkles, ChefHat, Mail, CheckCircle, Loader2, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function MagicGenerator() {
  const { user } = useAuth();
  const fileInputRef = useRef(null);
  
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [recipe, setRecipe] = useState(null);
  const [emailStatus, setEmailStatus] = useState("idle"); 
  const [error, setError] = useState(null);

  const handleImageChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setRecipe(null);
      setError(null);
      setEmailStatus("idle");
    }
  };

  // State Reset Function to avoid browser refreshing
  const handleReset = () => {
    setFile(null);
    setPreviewUrl(null);
    setRecipe(null);
    setEmailStatus("idle");
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const generateRecipe = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);

    try {
      const fileName = `${user.id}-${Date.now()}.jpg`;
      const { error: uploadError } = await supabase.storage
        .from('fridge_images')
        .upload(fileName, file);

      if (uploadError) throw new Error("Failed to upload image to Supabase.");

      const { data: { publicUrl } } = supabase.storage
        .from('fridge_images')
        .getPublicUrl(fileName);

      const response = await fetch('http://localhost:5001/api/generate-recipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: publicUrl })
      });

      if (!response.ok) throw new Error("AI generation failed. Check your backend terminal.");
      
      const result = await response.json();
      
      await supabase.from('recipes').insert([{
        user_id: user.id,
        image_url: publicUrl,
        detected_ingredients: result.ingredients,
        recipe_title: result.recipe.title,
        recipe_instructions: result.recipe.instructions
      }]);

      setRecipe({ ...result.recipe, ingredients: result.ingredients });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const sendEmail = async () => {
    setEmailStatus("sending");
    try {
      const response = await fetch('http://localhost:5001/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: user.email, 
          recipeTitle: recipe.title, 
          ingredients: recipe.ingredients,
          instructions: recipe.instructions
        })
      });

      if (!response.ok) throw new Error("Failed to send email");
      setEmailStatus("sent");
    } catch (err) {
      console.error(err);
      setEmailStatus("idle");
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] text-white selection:bg-emerald-500/30 py-12 px-6 relative overflow-hidden">
      <div className="absolute top-[10%] left-[20%] w-[600px] h-[600px] bg-emerald-900/20 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[10%] right-[20%] w-[600px] h-[600px] bg-teal-900/20 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="text-center mb-12">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 mb-6">
            <Sparkles size={16} />
            <span className="text-sm font-bold tracking-widest uppercase">Groq Engine Active</span>
          </motion.div>
          <h1 className="text-5xl font-black tracking-tight mb-4 text-white">
            Create <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-500">Magic.</span>
          </h1>
          <p className="text-zinc-400 text-lg">Upload a photo of your ingredients. We will handle the rest.</p>
        </div>

        <Card className="bg-zinc-950/50 backdrop-blur-2xl border-white/10 p-8 rounded-[2rem] shadow-2xl relative overflow-hidden">
          <div className="grid md:grid-cols-2 gap-10">
            {/* Upload Section */}
            <div className="space-y-6">
              <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageChange} />
              
              <div onClick={() => fileInputRef.current.click()} className={`relative w-full aspect-square rounded-3xl border-2 border-dashed flex flex-col items-center justify-center cursor-pointer overflow-hidden transition-all duration-300 ${previewUrl ? 'border-emerald-500/50 bg-black/50' : 'border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800/50 hover:border-zinc-700'}`}>
                {previewUrl ? (
                  <>
                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover opacity-60" />
                    {loading && (
                      <motion.div initial={{ top: 0 }} animate={{ top: "100%" }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }} className="absolute left-0 w-full h-1 bg-emerald-500 shadow-[0_0_20px_#10b981] z-20" />
                    )}
                  </>
                ) : (
                  <div className="text-center p-6 text-zinc-500">
                    <Camera size={48} className="mx-auto mb-4 opacity-50" />
                    <p className="font-medium text-white mb-1">Click to upload photo</p>
                  </div>
                )}
              </div>

              {!recipe ? (
                <Button onClick={generateRecipe} disabled={!file || loading} className="w-full h-14 rounded-2xl bg-white text-black font-bold text-lg hover:bg-zinc-200 disabled:opacity-50 transition-all">
                  {loading ? <><Loader2 className="mr-2 animate-spin" /> Analyzing Image...</> : <><ChefHat className="mr-2" /> Generate Recipe</>}
                </Button>
              ) : (
                <Button onClick={handleReset} variant="outline" className="w-full h-14 rounded-2xl bg-transparent border-white/20 text-white font-bold hover:bg-white/10 transition-all">
                  <RotateCcw className="mr-2 w-5 h-5" /> Start Fresh
                </Button>
              )}
              {error && <p className="text-red-400 text-sm font-bold text-center">{error}</p>}
            </div>

            {/* AI Output Section */}
            <div className="bg-black/40 rounded-3xl border border-white/5 p-6 flex flex-col h-full relative overflow-hidden">
              <AnimatePresence mode="wait">
                {!recipe ? (
                  <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center h-full text-zinc-600 space-y-4">
                    <Sparkles size={48} className="opacity-20" />
                    <p className="text-center">Your AI-generated recipe will appear here.</p>
                  </motion.div>
                ) : (
                  <motion.div key="recipe" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex flex-col h-full">
                    <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                      <h2 className="text-2xl font-bold text-emerald-400 mb-4">{recipe.title}</h2>
                      <div className="mb-6">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2">Detected Ingredients</h3>
                        <p className="text-zinc-300 text-sm leading-relaxed">{recipe.ingredients}</p>
                      </div>
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2">Instructions</h3>
                        <p className="text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap">{recipe.instructions}</p>
                      </div>
                    </div>
                    <div className="pt-6 mt-4 border-t border-white/10">
                      <Button onClick={sendEmail} disabled={emailStatus !== "idle"} className={`w-full h-12 rounded-xl font-bold transition-all ${emailStatus === "sent" ? "bg-emerald-500/20 text-emerald-400" : "bg-emerald-600 hover:bg-emerald-700 text-white"}`}>
                        {emailStatus === "idle" && <><Mail className="mr-2 w-5 h-5" /> Send to Email</>}
                        {emailStatus === "sending" && <><Loader2 className="mr-2 w-5 h-5 animate-spin" /> Sending...</>}
                        {emailStatus === "sent" && <><CheckCircle className="mr-2 w-5 h-5" /> Sent Successfully!</>}
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}