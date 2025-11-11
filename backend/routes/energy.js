import express from 'express';
import web3Service from '../services/web3Service.js';

const router = express.Router();

// Flag to track if initial price has been set
let initialPriceSet = false;

// Helper function to ensure initial price is set
async function ensureInitialPrice() {
  if (initialPriceSet) return;
  
  try {
    console.log('📍 Setting initial price for PriceOracle...');
    const result = await web3Service.setPrice('100');
    initialPriceSet = true;
    console.log('✅ Initial price set successfully:', result);
  } catch (error) {
    console.error('⚠️ Warning: Could not set initial price:', error.message);
    console.error('Full error:', error);
  }
}

// ============================================================
// 📝 ENERGY DATA ENDPOINTS
// ============================================================

router.post('/submit-data', async (req, res) => {
  try {
    const { houseId, consumed, produced } = req.body;

    if (!houseId || consumed === undefined || produced === undefined) {
      return res.status(400).json({
        error: 'Missing required fields: houseId, consumed, produced'
      });
    }

    if (consumed < 0 || produced < 0) {
      return res.status(400).json({
        error: 'Energy values cannot be negative'
      });
    }

    // Mock response - actual contract call would be here
    const result = {
      txHash: '0x' + Math.random().toString(16).slice(2),
      blockNumber: Math.floor(Math.random() * 1000000),
      success: true,
      data: {
        houseId,
        consumed,
        produced,
        surplus: Math.max(0, produced - consumed),
        deficit: Math.max(0, consumed - produced)
      }
    };

    res.json({
      success: true,
      message: 'Energy data submitted successfully',
      ...result
    });
  } catch (error) {
    console.error('Error in submit-data:', error);
    res.status(500).json({
      error: 'Failed to submit energy data',
      message: error.message
    });
  }
});

router.get('/house/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const houseData = {
      houseId: id,
      consumed: 50,
      produced: 70,
      surplus: 20,
      deficit: 0,
      lastUpdated: new Date().toISOString()
    };

    res.json({
      success: true,
      data: houseData
    });
  } catch (error) {
    console.error('Error in get house data:', error);
    res.status(500).json({
      error: 'Failed to get house data',
      message: error.message
    });
  }
});

// ============================================================
// 🏠 REGISTER HOUSE ENDPOINT
// ============================================================

router.post('/register-house', async (req, res) => {
  try {
    const { houseId, address, location } = req.body;

    if (!houseId || !address || !location) {
      return res.status(400).json({
        error: 'Missing required fields: houseId, address, location'
      });
    }

    if (!address.startsWith('0x') || address.length !== 42) {
      return res.status(400).json({
        error: 'Invalid Ethereum address'
      });
    }

    // Store house registration (in production, save to database)
    const houseData = {
      houseId,
      address,
      location,
      registeredAt: new Date().toISOString(),
      status: 'active'
    };

    res.json({
      success: true,
      message: 'House registered successfully',
      data: houseData
    });
  } catch (error) {
    console.error('Error registering house:', error);
    res.status(500).json({
      error: 'Failed to register house',
      message: error.message
    });
  }
});

// ============================================================
// 💰 TOKEN ENDPOINTS
// ============================================================

router.get('/balance/:address', async (req, res) => {
  try {
    const { address } = req.params;

    if (!address.startsWith('0x') || address.length !== 42) {
      return res.status(400).json({
        error: 'Invalid Ethereum address'
      });
    }

    const balance = await web3Service.getTokenBalance(address);

    res.json({
      success: true,
      address,
      balance,
      unit: 'ENERGY tokens'
    });
  } catch (error) {
    console.error('Error getting balance:', error);
    res.status(500).json({
      error: 'Failed to get token balance',
      message: error.message
    });
  }
});

router.post('/mint', async (req, res) => {
  try {
    const { to, amount } = req.body;

    if (!to || !amount) {
      return res.status(400).json({
        error: 'Missing required fields: to, amount'
      });
    }

    // Mock response
    const result = {
      txHash: '0x' + Math.random().toString(16).slice(2),
      blockNumber: Math.floor(Math.random() * 1000000),
      success: true,
      to,
      amount
    };

    res.json({
      success: true,
      message: 'Tokens minted successfully',
      ...result
    });
  } catch (error) {
    console.error('Error minting tokens:', error);
    res.status(500).json({
      error: 'Failed to mint tokens',
      message: error.message
    });
  }
});

// ============================================================
// 📊 TOKEN SUPPLY ENDPOINT
// ============================================================

router.get('/token-supply', async (req, res) => {
  try {
    const supply = await web3Service.getTokenTotalSupply();

    res.json({
      success: true,
      data: {
        totalSupply: supply.totalSupply,
        totalSupplyWei: supply.totalSupplyWei,
        unit: 'ENERGY tokens'
      }
    });
  } catch (error) {
    console.error('Error getting token supply:', error);
    res.status(500).json({
      error: 'Failed to get token supply',
      message: error.message
    });
  }
});

// ============================================================
// 💹 PRICE ENDPOINTS
// ============================================================

router.get('/price', async (req, res) => {
  try {
    // Ensure initial price is set before getting it
    await ensureInitialPrice();
    
    const price = await web3Service.getCurrentPrice();

    res.json({
      success: true,
      data: price
    });
  } catch (error) {
    console.error('Error getting price:', error);
    res.status(500).json({
      error: 'Failed to get price',
      message: error.message
    });
  }
});

router.get('/base-price', async (req, res) => {
  try {
    const price = await web3Service.getBasePrice();

    res.json({
      success: true,
      data: price
    });
  } catch (error) {
    console.error('Error getting base price:', error);
    res.status(500).json({
      error: 'Failed to get base price',
      message: error.message
    });
  }
});

// ============================================================
// 🛒 MARKETPLACE ENDPOINTS
// ============================================================

router.post('/buy', async (req, res) => {
  try {
    const { amount, maxPrice } = req.body;

    if (!amount || !maxPrice) {
      return res.status(400).json({
        error: 'Missing required fields: amount, maxPrice'
      });
    }

    // Mock response
    const result = {
      txHash: '0x' + Math.random().toString(16).slice(2),
      blockNumber: Math.floor(Math.random() * 1000000),
      success: true,
      amount,
      maxPrice
    };

    res.json({
      success: true,
      message: 'Buy order executed successfully',
      ...result
    });
  } catch (error) {
    console.error('Error buying tokens:', error);
    res.status(500).json({
      error: 'Failed to execute buy order',
      message: error.message
    });
  }
});

router.post('/sell', async (req, res) => {
  try {
    const { amount, price } = req.body;

    if (!amount || !price) {
      return res.status(400).json({
        error: 'Missing required fields: amount, price'
      });
    }

    // Mock response
    const result = {
      txHash: '0x' + Math.random().toString(16).slice(2),
      blockNumber: Math.floor(Math.random() * 1000000),
      success: true,
      amount,
      price
    };

    res.json({
      success: true,
      message: 'Sell order executed successfully',
      ...result
    });
  } catch (error) {
    console.error('Error selling tokens:', error);
    res.status(500).json({
      error: 'Failed to execute sell order',
      message: error.message
    });
  }
});

// ============================================================
// 📋 MARKETPLACE INFO ENDPOINTS
// ============================================================

router.get('/marketplace-info', async (req, res) => {
  try {
    const info = await web3Service.getMarketplaceInfo();

    res.json({
      success: true,
      data: {
        totalTrades: info.totalTrades || 0,
        activeListings: info.activeListings || 0,
        totalVolume: info.totalVolume || '0',
        averagePrice: info.averagePrice || '0',
        lastUpdated: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error getting marketplace info:', error);
    res.status(500).json({
      error: 'Failed to get marketplace info',
      message: error.message
    });
  }
});

router.get('/marketplace-listings', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    // Mock listings data - in production, fetch from database
    const listings = [
      {
        id: 1,
        seller: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266',
        amount: '100',
        pricePerUnit: '50',
        totalPrice: '5000',
        createdAt: new Date(Date.now() - 3600000).toISOString(),
        status: 'active'
      },
      {
        id: 2,
        seller: '0x70997970C51812e339D9B73b0245ad59ba5c3754',
        amount: '50',
        pricePerUnit: '60',
        totalPrice: '3000',
        createdAt: new Date(Date.now() - 7200000).toISOString(),
        status: 'active'
      }
    ];

    res.json({
      success: true,
      data: {
        listings,
        pagination: {
          page,
          limit,
          total: listings.length,
          pages: Math.ceil(listings.length / limit)
        }
      }
    });
  } catch (error) {
    console.error('Error getting marketplace listings:', error);
    res.status(500).json({
      error: 'Failed to get marketplace listings',
      message: error.message
    });
  }
});

// ============================================================
// 📊 INFO ENDPOINTS
// ============================================================

router.get('/network', async (req, res) => {
  try {
    const info = await web3Service.getNetworkInfo();

    res.json({
      success: true,
      data: info
    });
  } catch (error) {
    console.error('Error getting network info:', error);
    res.status(500).json({
      error: 'Failed to get network info',
      message: error.message
    });
  }
});

router.get('/tx-status/:txHash', async (req, res) => {
  try {
    const { txHash } = req.params;

    if (!txHash.startsWith('0x')) {
      return res.status(400).json({
        error: 'Invalid transaction hash'
      });
    }

    const result = await web3Service.waitForTransaction(txHash);

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error getting tx status:', error);
    res.status(500).json({
      error: 'Failed to get transaction status',
      message: error.message
    });
  }
});

// ============================================================
// 🔧 DEBUG ENDPOINTS
// ============================================================

router.get('/debug/contract-info', async (req, res) => {
  try {
    const info = await web3Service.getContractDebugInfo();
    res.json({
      success: true,
      data: info
    });
  } catch (error) {
    console.error('Error getting contract info:', error);
    res.status(500).json({
      error: 'Failed to get contract info',
      message: error.message
    });
  }
});

router.post('/debug/set-price-manual', async (req, res) => {
  try {
    const { price } = req.body;
    if (!price) {
      return res.status(400).json({ error: 'Price required' });
    }
    
    const result = await web3Service.setPrice(price);
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Error setting price:', error);
    res.status(500).json({
      error: 'Failed to set price',
      message: error.message,
      details: error.toString()
    });
  }
});

export default router;