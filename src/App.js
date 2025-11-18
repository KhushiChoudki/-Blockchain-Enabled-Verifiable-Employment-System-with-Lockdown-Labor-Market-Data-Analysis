import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import MicroCredentials from './components/MicroCredentials';
import EmployerDashboard from './components/EmployerDashboard';

function App() {
  return (
    <div style={{ padding: 24 }}>
      <nav style={{ marginBottom: 16 }}>
        <Link to="/" style={{ marginRight: 20 }}>Employee Credentials</Link>
        <Link to="/employer">Employer Dashboard</Link>
      </nav>
      <Routes>
        <Route path="/" element={<MicroCredentials />} />
        <Route path="/employer" element={<EmployerDashboard />} />
      </Routes>
    </div>
  );
}

export default App;
