// ===============================
// 📦 Import Dependencies
// ===============================
import fs from 'fs';
import { ethers } from 'ethers';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// ===============================
// 📁 Load Contract ABIs
// ===============================
const loadABI = (path) => JSON.parse(fs.readFileSync(path, 'utf8'));

const EnergyDataRegistryABI = loadABI('./src/contracts/EnergyDataRegistry.json').abi;
const EnergyTokenABI = loadABI('./src/contracts/EnergyToken.json').abi;
const EnergyMarketplaceABI = loadABI('./src/contracts/EnergyMarketplace.json').abi;
const PriceOracleABI = loadABI('./src/contracts/PriceOracle.json').abi;

// ===============================
// 🔗 Blockchain Provider & Wallet
// ===============================
export const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);

if (!process.env.PRIVATE_KEY) {
  throw new Error('❌ PRIVATE_KEY not set in .env');
}

export const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

// ===============================
// 🧩 Smart Contract Instances
// ===============================
const getContract = (address, abi) => {
  if (!address) throw new Error('❌ Contract address missing in .env');
  return new ethers.Contract(address, abi, wallet);
};

export const energyDataRegistry = getContract(
  process.env.ENERGY_DATA_REGISTRY_ADDRESS,
  EnergyDataRegistryABI
);

export const energyToken = getContract(
  process.env.ENERGY_TOKEN_ADDRESS,
  EnergyTokenABI
);

export const energyMarketplace = getContract(
  process.env.ENERGY_MARKETPLACE_ADDRESS,
  EnergyMarketplaceABI
);

export const priceOracle = getContract(
  process.env.PRICE_ORACLE_ADDRESS,
  PriceOracleABI
);

// ===============================
// ✅ Optional: Test Connection
// ===============================
export const testBlockchainConnection = async () => {
  try {
    const network = await provider.getNetwork();
    console.log('✅ Connected to network:', network.name, `(${network.chainId})`);
    console.log('Wallet Address:', wallet.address);
  } catch (error) {
    console.error('❌ Failed to connect to blockchain:', error.message);
  }
};
