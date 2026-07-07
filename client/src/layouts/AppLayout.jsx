import { Link, useLocation, useNavigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../supabaseClient";
import { Button } from "../components/ui/button";
import { 
  ChefHat, LayoutDashboard, Sparkles, Apple, Globe, Activity, LogOut 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AppLayout() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "AI Generator", path: "/generate", icon: Sparkles },
    { name: "Smart Pantry", path: "/pantry", icon: Apple },
  ];

  const ecosystemItems = [
    { name: "Global Feed", path: "/community", icon: Globe },
    { name: "Impact Nexus", path: "/impact", icon: Activity },
  ];

  return (
    <div className="min-h-screen bg-[#030712] text-white flex overflow-hidden selection:bg-emerald-500/30">
      {/* Global Cinematic Noise */}
      <div className="bg-noise"></div>
      
      {/* Persistent Background Engine */}
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-0"></div>
      <motion.div animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }} transition={{ duration: 25, repeat: Infinity, ease: "linear" }} className="fixed top-[-10%] left-[20%] w-[800px] h-[800px] bg-emerald-900/10 rounded-full blur-[150px] pointer-events-none z-0" />
      <motion.div animate={{ scale: [1, 1.3, 1], rotate: [0, -90, 0] }} transition={{ duration: 30, repeat: Infinity, ease: "linear" }} className="fixed bottom-[-10%] right-[-5%] w-[600px] h-[600px] bg-cyan-900/10 rounded-full blur-[120px] pointer-events-none z-0" />

      {/* Persistent Sidebar */}
      <aside className="w-72 hidden lg:flex flex-col border-r border-white/5 bg-zinc-950/40 backdrop-blur-3xl relative z-20 h-screen">
        <div className="p-8 flex items-center gap-3 border-b border-white/5">
          <div className="p-2.5 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl shadow-[0_0_20px_rgba(16,185,129,0.3)]">
            <ChefHat className="text-white" size={24} />
          </div>
          <span className="text-2xl font-black tracking-tight text-white">ZeroWaste</span>
        </div>

        <div className="flex-1 py-8 px-4 space-y-2">
          <p className="px-4 text-xs font-bold text-zinc-500 uppercase tracking-wider mb-4">Main Menu</p>
          {navItems.map((item) => (
            <Link key={item.path} to={item.path} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${location.pathname === item.path ? "bg-white/10 text-emerald-400 shadow-[inset_0_0_20px_rgba(255,255,255,0.02)]" : "text-zinc-400 hover:text-white hover:bg-white/5"}`}>
              <item.icon size={20} className={location.pathname === item.path ? "drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]" : ""} /> {item.name}
            </Link>
          ))}

          <p className="px-4 text-xs font-bold text-zinc-500 uppercase tracking-wider mb-4 mt-8 block">Ecosystem</p>
          {ecosystemItems.map((item) => (
            <Link key={item.path} to={item.path} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all ${location.pathname === item.path ? "bg-white/10 text-fuchsia-400 shadow-[inset_0_0_20px_rgba(255,255,255,0.02)]" : "text-zinc-400 hover:text-white hover:bg-white/5"}`}>
              <item.icon size={20} className={location.pathname === item.path ? "drop-shadow-[0_0_8px_rgba(232,121,249,0.8)]" : ""} /> {item.name}
            </Link>
          ))}
        </div>

        <div className="p-6 border-t border-white/5">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-4">
            <p className="text-xs text-zinc-400 truncate mb-1">Logged in as</p>
            <p className="text-sm font-bold text-white truncate">{user?.email}</p>
          </div>
          <Button onClick={handleLogout} className="w-full bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 rounded-xl font-bold border border-red-500/20 transition-all">
            <LogOut size={18} className="mr-2" /> Secure Logout
          </Button>
        </div>
      </aside>

      {/* Fluid Page Content Router */}
      <main className="flex-1 relative z-10 h-screen overflow-y-auto custom-scrollbar">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 15, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -15, filter: "blur(8px)" }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="min-h-full"
          >
            {/* The <Outlet /> is where your individual pages (Dashboard, Generator, etc.) are injected */}
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}