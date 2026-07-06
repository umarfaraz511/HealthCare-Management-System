import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ChatWidget from "./components/ChatWidget";
import Home from "./pages/Home";
import RegisterPatient from "./pages/RegisterPatient";
import SetupProfile from "./pages/SetupProfile";
import PatientLookup from "./pages/PatientLookup";
import PatientHistory from "./pages/PatientHistory";
import DoctorDashboard from "./pages/DoctorDashboard";
import PrescriptionView from "./pages/PrescriptionView";

export default function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<RegisterPatient />} />
          <Route path="/patient/:code/setup" element={<SetupProfile />} />
          <Route path="/lookup" element={<PatientLookup />} />
          <Route path="/patient/:code/history" element={<PatientHistory />} />
          <Route path="/doctor" element={<DoctorDashboard />} />
          <Route path="/visit/:visitId/prescription" element={<PrescriptionView />} />
        </Routes>
      </main>
      <ChatWidget />
    </div>
  );
}
