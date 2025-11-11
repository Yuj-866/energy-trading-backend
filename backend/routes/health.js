import express from 'express';
import web3Service from '../services/web3Service.js';

const router = express.Router();

/**
 * GET /api/health
 * Health check endpoint
 */
router.get('/', async (req, res) => {
  try {
    const networkInfo = await web3Service.getNetworkInfo();

    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      server: {
        environment: process.env.NODE_ENV || 'development',
        uptime: process.uptime()
      },
      blockchain: {
        network: networkInfo.network,
        chainId: networkInfo.chainId,
        rpcUrl: networkInfo.rpcUrl,
        signer: networkInfo.signerAddress,
        signerBalance: networkInfo.signerBalance
      },
      contracts: {
        energyToken: process.env.ENERGY_TOKEN_ADDRESS,
        dataRegistry: process.env.ENERGY_DATA_REGISTRY_ADDRESS,
        priceOracle: process.env.PRICE_ORACLE_ADDRESS,
        marketplace: process.env.ENERGY_MARKETPLACE_ADDRESS
      }
    });
  } catch (error) {
    console.error('Health check failed:', error);
    res.status(503).json({
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

export default router;