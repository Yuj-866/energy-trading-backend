import express from 'express';
import multer from 'multer';
import {
  uploadCSV,
  processJSON,
  getPrice,
  getBasePrice,
  getNetworkInfo,
  getHouseData,
  getMatlabStats
} from '../controllers/energyData.controller.js';

import { getTokenSupply, getTokenBalance } from '../controllers/token.controller.js';
import { getMarketplaceInfo, getMarketplaceListings } from '../controllers/trading.controller.js';
import { energyToken, priceOracle, energyMarketplace } from '../config/blockchain.js';

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

// ===============================
// 🧾 Upload & Process Routes
// ===============================
router.post('/upload-csv', upload.single('file'), uploadCSV);
router.post('/process-json', processJSON);

// ===============================
// ⚡ Energy Data Routes
// ===============================
router.get('/energy/price', getPrice);
router.get('/energy/base-price', getBasePrice);
router.get('/energy/network', getNetworkInfo);
router.get('/energy/house/:id', getHouseData);
router.get('/energy/matlab-stats', getMatlabStats);

// ===============================
// 💰 Token Routes
// ===============================
router.get('/token/supply', getTokenSupply);
router.get('/token/balance/:address', getTokenBalance);

// ===============================
// 🏪 Marketplace Routes
// ===============================
router.get('/marketplace/info', getMarketplaceInfo);
router.get('/marketplace/listings', getMarketplaceListings);

// ===============================
// 🔗 Blockchain Connection Test
// ===============================
router.get('/test/blockchain', async (req, res) => {
  try {
    // Check if contracts exist
    if (!energyToken || !priceOracle || !energyMarketplace) {
      throw new Error('One or more contract instances are undefined');
    }

    const tokenName = await energyToken.name();
    const oracleAddress = await priceOracle.getAddress?.() || 'N/A';
    const marketplaceAddress = await energyMarketplace.getAddress?.() || 'N/A';

    res.json({
      success: true,
      message: '✅ Blockchain connection successful!',
      details: { tokenName, oracleAddress, marketplaceAddress },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '❌ Failed to connect to blockchain',
      error: error.message,
    });
  }
});

export default router;
