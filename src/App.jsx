import { Routes, Route } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Home from "./pages/Home";
import Payments from "./pages/Payments";
import SplitBills from "./pages/SplitBills";
import International from "./pages/International";
import Savings from "./pages/Savings";
import EmergencyFund from "./pages/EmergencyFund";
import History from "./pages/History";
import Settings from "./pages/Settings";

function App() {
  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <div className="prototype-notice">
          Prototype: All accounts, payments and rates are simulated.
          No real money moves. Never enter a real UPI PIN or OTP.
        </div>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/payments" element={<Payments />} />
          <Route path="/split-bills" element={<SplitBills />} />
          <Route path="/international" element={<International />} />
          <Route path="/savings" element={<Savings />} />
          <Route path="/emergency-fund" element={<EmergencyFund />} />
          <Route path="/history" element={<History />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
