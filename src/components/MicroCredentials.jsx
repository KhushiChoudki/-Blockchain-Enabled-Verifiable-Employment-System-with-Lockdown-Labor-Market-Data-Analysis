import React, { useState, useEffect } from 'react';
import { connectWallet, fetchCredentials, issueCredential } from '../services/blockchain';
import { useNavigate } from 'react-router-dom';

function MicroCredentials() {
  const [wallet, setWallet] = useState(null);
  const [credentials, setCredentials] = useState([]);
  const [networkError, setNetworkError] = useState('');
  const [showEmployerButton, setShowEmployerButton] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (wallet) {
      fetchCredentials(wallet)
        .then(setCredentials)
        .catch(err => setNetworkError(err.message));
    }
  }, [wallet]);

  async function handleConnect() {
    setNetworkError('');
    try {
      const addr = await connectWallet();
      setWallet(addr);
    } catch (err) {
      setNetworkError(err.message);
    }
  }

  async function handleIssue(e) {
    e.preventDefault();
    setNetworkError('');
    try {
      await issueCredential(
        e.target.employeeAddress.value,
        e.target.employerName.value,
        e.target.jobTitle.value,
        e.target.startDate.value,
        e.target.endDate.value,
        e.target.metadataURI.value
      );
      alert('Credential issued successfully!');
      setShowEmployerButton(true);

      if (wallet) {
        const updatedCreds = await fetchCredentials(wallet);
        setCredentials(updatedCreds);
      }
      e.target.reset();
    } catch (err) {
      setNetworkError(err.message);
    }
  }

  function goToEmployerDashboard() {
    navigate('/employer');
  }

  return (
    <div style={{ maxWidth: '600px', margin: 'auto' }}>
      {networkError && <div style={{ color: 'red', marginBottom: '1rem' }}>{networkError}</div>}
      {!wallet ? (
        <button onClick={handleConnect}>Connect Wallet</button>
      ) : (
        <>
          <h3>Connected Wallet: {wallet}</h3>
          <h4>Your Credentials</h4>
          <ul>
            {credentials.length === 0 && <li>No credentials found.</li>}
            {credentials.map((c, idx) => (
              <li key={idx} style={{ marginBottom: '1rem' }}>
                <strong>Employer:</strong> {c.employerName}<br />
                <strong>Job Title:</strong> {c.jobTitle}<br />
                <strong>Period:</strong> {c.startDate.toDateString()} - {c.endDate.toDateString()}<br />
                <strong>More Info:</strong> <a href={c.metadataURI} target="_blank" rel="noopener noreferrer">{c.metadataURI}</a>
              </li>
            ))}
          </ul>
          <form onSubmit={handleIssue} style={{ marginTop: '2rem' }}>
            <h4>Issue New Credential</h4>
            <input name="employeeAddress" placeholder="Employee Wallet Address" required style={{ width: '100%', marginBottom: '8px' }} />
            <input name="employerName" placeholder="Employer Name" required style={{ width: '100%', marginBottom: '8px' }} />
            <input name="jobTitle" placeholder="Job Title" required style={{ width: '100%', marginBottom: '8px' }} />
            <label>
              Start Date:
              <input type="date" name="startDate" required style={{ width: '100%', marginBottom: '8px' }} />
            </label>
            <label>
              End Date:
              <input type="date" name="endDate" required style={{ width: '100%', marginBottom: '8px' }} />
            </label>
            <input name="metadataURI" placeholder="Metadata URI (e.g., IPFS link)" required style={{ width: '100%', marginBottom: '8px' }} />
            <button type="submit" style={{ padding: '8px 16px' }}>Issue Credential</button>
          </form>
          {showEmployerButton && (
            <button onClick={goToEmployerDashboard} style={{ marginTop: '1rem' }}>
              View Employer Dashboard
            </button>
          )}
        </>
      )}
    </div>
  );
}

export default MicroCredentials;
