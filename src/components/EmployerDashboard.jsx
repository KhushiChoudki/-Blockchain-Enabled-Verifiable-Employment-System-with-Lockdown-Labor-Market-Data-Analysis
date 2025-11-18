import React, { useState } from 'react';
import { fetchEmployerCredentials } from '../services/blockchain';

function EmployerDashboard() {
  const [employerAddress, setEmployerAddress] = useState('');
  const [credentials, setCredentials] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSearch(e) {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const creds = await fetchEmployerCredentials(employerAddress);
      setCredentials(creds);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  return (
    <div style={{ maxWidth: '900px', margin: 'auto' }}>
      <h2>Employer Dashboard</h2>
      <form onSubmit={handleSearch}>
        <input
          placeholder="Enter your employer wallet address"
          value={employerAddress}
          onChange={e => setEmployerAddress(e.target.value)}
          style={{ width: '400px' }}
        />
        <button type="submit" disabled={loading}>
          Search
        </button>
      </form>
      {error && <div style={{color:'red'}}>{error}</div>}
      <table width="100%" border="1" cellPadding="6" style={{borderCollapse: 'collapse', marginTop: 20}}>
        <thead>
          <tr>
            <th>Employee Address</th>
            <th>Job Title</th>
            <th>Start Date</th>
            <th>End Date</th>
            <th>Txn Hash</th>
          </tr>
        </thead>
        <tbody>
          {credentials.map((cred, idx) => (
            <tr key={cred.txHash} style={{ cursor: 'pointer' }} onClick={() => setSelected(cred)}>
              <td>{cred.employee}</td>
              <td>{cred.jobTitle}</td>
              <td>{cred.startDate.toDateString()}</td>
              <td>{cred.endDate.toDateString()}</td>
              <td>
                <a href={`https://www.oklink.com/amoy/tx/${cred.txHash}`} target="_blank" rel="noopener noreferrer">
                  {cred.txHash.slice(0, 8)}...
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {selected && (
        <div style={{
          background: '#eee', padding: 20, marginTop: 20,
          border: '1px solid #ccc'
        }}>
          <h3>Credential Detail</h3>
          <p><b>Employee Address:</b> {selected.employee}</p>
          <p><b>Employer Name:</b> {selected.employerName}</p>
          <p><b>Job Title:</b> {selected.jobTitle}</p>
          <p><b>Period:</b> {selected.startDate.toDateString()} – {selected.endDate.toDateString()}</p>
          <p><b>Metadata:</b> <a href={selected.metadataURI} target="_blank">{selected.metadataURI}</a></p>
          <p><b>Txn Hash:</b> <a href={`https://www.oklink.com/amoy/tx/${selected.txHash}`} target="_blank">{selected.txHash}</a></p>
          <button onClick={() => setSelected(null)}>Close</button>
        </div>
      )}
    </div>
  );
}

export default EmployerDashboard;
