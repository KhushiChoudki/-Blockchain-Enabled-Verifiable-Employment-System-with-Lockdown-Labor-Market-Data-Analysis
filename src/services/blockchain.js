import { ethers } from 'ethers';
import contractABI from '../EmploymentCredentialsABI.json';
const CONTRACT_ADDRESS = '0xf559b2d6c7682e2ba86ac5fc0c4a6ac6f5b09fea';
const POLYGON_AMOY_CHAIN_ID = 80002;

async function ensurePolygonAmoy() {
  if (!window.ethereum) throw new Error('MetaMask extension not installed.');
  const provider = new ethers.providers.Web3Provider(window.ethereum);
  const network = await provider.getNetwork();
  if (network.chainId !== POLYGON_AMOY_CHAIN_ID) {
    throw new Error(`Wrong network: detected ${network.chainId}. Switch to POL Amoy (80002).`);
  }
  return provider;
}

function getContract(signerOrProvider) {
  return new ethers.Contract(CONTRACT_ADDRESS, contractABI, signerOrProvider);
}

export async function connectWallet() {
  const provider = await ensurePolygonAmoy();
  const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
  return accounts[0];
}

export async function fetchCredentials(address) {
  const provider = await ensurePolygonAmoy();
  const contract = getContract(provider);
  const count = await contract.getCredentialCount(address);
  let creds = [];
  for (let i = 0; i < count; i++) {
    const [
      _employee, employerName, jobTitle, startDate, endDate, metadataURI, employer
    ] = await contract.getCredential(address, i);
    creds.push({
      employerName,
      jobTitle,
      startDate: new Date(Number(startDate) * 1000),
      endDate: new Date(Number(endDate) * 1000),
      metadataURI,
      employer,
      txHash: null // Only available from event logs
    });
  }
  return creds;
}

// Improved: Fetch ALL logs and filter manually for employer (robust to event/ABI bugs)
export async function fetchEmployerCredentials(employerAddress) {
  const provider = await ensurePolygonAmoy();
  const contract = getContract(provider);

  // Get all logs, regardless of indexed employer
  const logs = await contract.queryFilter('CredentialIssuedDetailed');
  // Debug display:
  console.log('Fetched logs:', logs);

  // Filter for matching employer address
  const creds = logs.filter(log =>
    log.args.employer.toLowerCase() === employerAddress.toLowerCase()
  );
  console.log('Filtered logs for employer:', creds);

  return creds.map(log => ({
    employee: log.args.employee,
    employerName: log.args.employerName,
    jobTitle: log.args.jobTitle,
    startDate: new Date(Number(log.args.startDate) * 1000),
    endDate: new Date(Number(log.args.endDate) * 1000),
    metadataURI: log.args.metadataURI,
    txHash: log.transactionHash
  }));
}

export async function issueCredential(
  employeeAddress,
  employerName,
  jobTitle,
  startDate,
  endDate,
  metadataURI
) {
  const provider = await ensurePolygonAmoy();
  const signer = provider.getSigner();
  const contract = getContract(signer);

  const startTs = Math.floor(new Date(startDate).getTime() / 1000);
  const endTs = Math.floor(new Date(endDate).getTime() / 1000);
  const tx = await contract.issueCredential(
    employeeAddress, employerName, jobTitle, startTs, endTs, metadataURI
  );
  await tx.wait();
  return tx;
}
