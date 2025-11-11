// controllers/energy.controller.js
import { parseCSV, parseJSON, calculateEnergyBalance } from '../services/parser.service.js';
import { storeEnergyData } from '../services/blockchain.service.js';

/**
 * Upload CSV and process energy data
 */
export const uploadCSV = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded' });
    }

    // Parse CSV and calculate energy balance
    const energyData = await parseCSV(req.file.path);
    const balancedData = calculateEnergyBalance(energyData);

    // Store data on blockchain
    const txs = [];
    for (const house of balancedData) {
      const tx = await storeEnergyData(house.houseId, house.consumed, house.produced, house.surplus);
      txs.push(tx);
    }

    res.json({
      success: true,
      message: 'Energy data processed and stored',
      data: balancedData,
      transactions: txs.map(tx => tx.hash),
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * Process JSON payload and store energy data
 */
export const processJSON = async (req, res) => {
  try {
    if (!req.body.houses || !Array.isArray(req.body.houses)) {
      return res.status(400).json({ success: false, error: 'Invalid data format. Expected array of houses.' });
    }

    const energyData = parseJSON(req.body.houses);
    const balancedData = calculateEnergyBalance(energyData);

    const txs = [];
    for (const house of balancedData) {
      const tx = await storeEnergyData(house.houseId, house.consumed, house.produced, house.surplus);
      txs.push(tx);
    }

    res.json({
      success: true,
      message: 'Energy JSON processed and stored',
      data: balancedData,
      transactions: txs.map(tx => tx.hash),
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * Get MATLAB stats (CSV file info)
 */
export const getMatlabStats = async (req, res) => {
  try {
    // You can later implement reading CSV from disk if needed
    res.json({
      success: true,
      message: "MATLAB stats loaded successfully",
      file: "p2p_energy_results.csv",
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
