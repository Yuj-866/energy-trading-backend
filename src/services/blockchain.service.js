import fs from 'fs';
import { ethers } from 'ethers';
import dotenv from 'dotenv';
dotenv.config();

const EnergyDataRegistryJSON = JSON.parse(fs.readFileSync('./src/contracts/EnergyDataRegistry.json'));
const EnergyTokenJSON = JSON.parse(fs.readFileSync('./src/contracts/EnergyToken.json'));
const EnergyMarketplaceJSON = JSON.parse(fs.readFileSync('./src/contracts/EnergyMarketplace.json'));
const PriceOracleJSON = JSON.parse(fs.readFileSync('./src/contracts/PriceOracle.json'));

const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);

const energyDataRegistry = new ethers.Contract(process.env.ENERGY_DATA_REGISTRY_ADDRESS, EnergyDataRegistryJSON.abi, wallet);
const energyToken = new ethers.Contract(process.env.ENERGY_TOKEN_ADDRESS, EnergyTokenJSON.abi, wallet);
const energyMarketplace = new ethers.Contract(process.env.ENERGY_MARKETPLACE_ADDRESS, EnergyMarketplaceJSON.abi, wallet);
const priceOracle = new ethers.Contract(process.env.PRICE_ORACLE_ADDRESS, PriceOracleJSON.abi, wallet);

export const storeEnergyData = async (houseId, consumed, produced, surplus) => {
  const tx = await energyDataRegistry.storeEnergyData(
    houseId,
    ethers.parseUnits(consumed.toString(), 18),
    ethers.parseUnits(produced.toString(), 18),
    ethers.parseUnits(surplus.toString(), 18)
  );
  return await tx.wait();
};

export { energyDataRegistry, energyToken, energyMarketplace, priceOracle, provider, wallet };
