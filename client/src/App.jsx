import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';

// 🔥 THIS IS THE MISSING PIECE 🔥
import AppLayout from './layouts/AppLayout';

import LandingPage from './pages/LandingPage'; 
import Dashboard from './pages/Dashboard';
import MagicGenerator from './pages/MagicGenerator';
import Pantry from './pages/Pantry';
import Community from './pages/Community';
import Impact from './pages/Impact';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Landing page stays outside so it doesn't have a sidebar */}
          <Route path="/" element={<LandingPage />} />
          
          {/* THE MASTER SHELL WRAPPER - This injects the sidebar into every page below it */}
          <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/generate" element={<MagicGenerator />} />
            <Route path="/pantry" element={<Pantry />} />
            <Route path="/community" element={<Community />} />
            <Route path="/impact" element={<Impact />} />
          </Route>
          
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;