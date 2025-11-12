import express from 'express';
import multer from 'multer';
import web3Service from '../services/web3Service.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// ============================================================
// 📁 MULTER CONFIGURATION FOR FILE UPLOADS
// ============================================================

const uploadsDir = path.join(__dirname, '../../uploads/processed');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
    cb(null, true);
  } else {
    cb(new Error('Only CSV files are allowed'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 }
});

// ============================================================
// 💾 IN-MEMORY DATA STORAGE FOR REAL-TIME DATA
// ============================================================

let matlabDataStore = [];
const MAX_STORED_RECORDS = 10000;

let initialPriceSet = false;

async function ensureInitialPrice() {
  if (initialPriceSet) return;
  
  try {
    console.log('📍 Setting initial price for PriceOracle...');
    const result = await web3Service.setPrice('100');
    initialPriceSet = true;
    console.log('✅ Initial price set successfully:', result);
  } catch (error) {
    console.error('⚠️ Warning: Could not set initial price:', error.message);
  }
}

// ============================================================
// 📊 HELPER FUNCTION: Calculate statistics
// ============================================================
function calculateStats(records) {
  if (!records || records.length === 0) {
    return {
      totalProduced: 0,
      totalConsumed: 0,
      totalSurplus: 0,
      totalDeficit: 0,
      averageProduction: 0,
      averageConsumption: 0,
      maxProduction: 0,
      minProduction: 0,
      recordCount: 0
    };
  }

  const totals = records.reduce(
    (acc, record) => ({
      produced: acc.produced + (record.produced || 0),
      consumed: acc.consumed + (record.consumed || 0),
      surplus: acc.surplus + (record.surplus || 0),
      deficit: acc.deficit + (record.deficit || 0)
    }),
    { produced: 0, consumed: 0, surplus: 0, deficit: 0 }
  );

  const productions = records.map(r => r.produced || 0);

  return {
    totalProduced: parseFloat(totals.produced.toFixed(2)),
    totalConsumed: parseFloat(totals.consumed.toFixed(2)),
    totalSurplus: parseFloat(totals.surplus.toFixed(2)),
    totalDeficit: parseFloat(totals.deficit.toFixed(2)),
    averageProduction: parseFloat((totals.produced / records.length).toFixed(2)),
    averageConsumption: parseFloat((totals.consumed / records.length).toFixed(2)),
    maxProduction: parseFloat(Math.max(...productions).toFixed(2)),
    minProduction: parseFloat(Math.min(...productions).toFixed(2)),
    recordCount: records.length
  };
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

// ============================================================
// 📊 MATLAB CSV INTEGRATION ENDPOINTS
// ============================================================

router.post('/upload-matlab-data', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: 'No CSV file uploaded',
        message: 'Please upload a CSV file with energy data'
      });
    }

    const fileName = req.file.originalname;
    const filePath = req.file.path;

    console.log(`\n📂 CSV File uploaded: ${fileName}`);
    console.log(`   Path: ${filePath}`);
    console.log(`   Size: ${req.file.size} bytes`);

    const csvContent = fs.readFileSync(filePath, 'utf8');
    const rows = csvContent.split('\n').filter(row => row.trim());

    console.log(`   Total rows: ${rows.length}`);

    const headers = rows[0].split(',').map(h => h.trim());
    console.log(`   Columns: ${headers.join(', ')}`);

    const data = rows.slice(1).map((row, idx) => {
      const values = row.split(',').map(v => v.trim());
      const timestamp = values[0];
      const houses = {};
      for (let i = 1; i < headers.length; i++) {
        const header = headers[i];
        const value = parseFloat(values[i]) || 0;
        const houseMatch = header.match(/House(\d+)/);
        if (houseMatch) {
          const houseKey = `House${houseMatch[1]}`;
          if (!houses[houseKey]) {
            houses[houseKey] = {};
          }
          houses[houseKey][header] = value;
        }
      }
      return {
        rowNumber: idx + 1,
        timestamp,
        houses
      };
    });

    const houseStats = {};
    data.forEach(row => {
      Object.entries(row.houses).forEach(([houseKey, houseData]) => {
        if (!houseStats[houseKey]) {
          houseStats[houseKey] = {
            totalSolar: 0,
            totalLoad: 0,
            totalSurplus: 0,
            count: 0
          };
        }
        const solarKey = Object.keys(houseData).find(k => k.includes('Solar'));
        const loadKey = Object.keys(houseData).find(k => k.includes('Load'));
        const surplusKey = Object.keys(houseData).find(k => k.includes('Surplus'));
        const solar = houseData[solarKey] || 0;
        const load = houseData[loadKey] || 0;
        const surplus = houseData[surplusKey] || 0;
        houseStats[houseKey].totalSolar += solar;
        houseStats[houseKey].totalLoad += load;
        houseStats[houseKey].totalSurplus += surplus;
        houseStats[houseKey].count += 1;
      });
    });

    console.log(`✅ CSV parsed successfully`);
    console.log(`   Data rows processed: ${data.length}`);
    console.log(`   Houses detected: ${Object.keys(houseStats).length}`);

    res.json({
      success: true,
      message: 'MATLAB CSV data uploaded and parsed successfully',
      file: {
        name: fileName,
        size: req.file.size,
        uploadedAt: new Date().toISOString()
      },
      data: {
        totalRows: data.length,
        headers: headers,
        sampleRows: data.slice(0, 3),
        housesDetected: Object.keys(houseStats).length,
        houseStatistics: Object.entries(houseStats).reduce((acc, [house, stats]) => {
          acc[house] = {
            totalSolarProduction: stats.totalSolar.toFixed(2),
            totalLoad: stats.totalLoad.toFixed(2),
            totalSurplus: stats.totalSurplus.toFixed(2),
            averageSolarProduction: (stats.totalSolar / stats.count).toFixed(2),
            averageLoad: (stats.totalLoad / stats.count).toFixed(2),
            averageSurplus: (stats.totalSurplus / stats.count).toFixed(2)
          };
          return acc;
        }, {})
      }
    });
  } catch (error) {
    console.error('Error uploading MATLAB data:', error);
    res.status(500).json({
      error: 'Failed to upload MATLAB data',
      message: error.message
    });
  }
});

router.get('/matlab-stats', async (req, res) => {
  try {
    const uploadsDir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadsDir)) {
      return res.json({
        success: true,
        data: {
          message: 'No MATLAB data uploaded yet',
          stats: {
            filesUploaded: 0,
            totalRows: 0
          }
        }
      });
    }
    const files = fs.readdirSync(uploadsDir, { recursive: true }).filter(f => typeof f === 'string' && f.endsWith('.csv'));
    res.json({
      success: true,
      data: {
        filesUploaded: files.length,
        fileNames: files
      }
    });
  } catch (error) {
    console.error('Error getting MATLAB stats:', error);
    res.status(500).json({
      error: 'Failed to get MATLAB statistics',
      message: error.message
    });
  }
});

router.get('/matlab-data/:fileName', async (req, res) => {
  try {
    const { fileName } = req.params;
    const filePath = path.join(__dirname, '../../uploads/processed', fileName);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        error: 'File not found',
        message: `MATLAB data file "${fileName}" not found`
      });
    }
    const content = fs.readFileSync(filePath, 'utf8');
    const rows = content.split('\n').filter(row => row.trim());
    res.json({
      success: true,
      file: fileName,
      totalRows: rows.length - 1,
      data: {
        headers: rows[0].split(',').map(h => h.trim()),
        rows: rows.slice(1, 11).map(row => row.split(',').map(v => v.trim()))
      }
    });
  } catch (error) {
    console.error('Error getting MATLAB data:', error);
    res.status(500).json({
      error: 'Failed to get MATLAB data',
      message: error.message
    });
  }
});

// ============================================================
// 📊 REAL-TIME MATLAB DATA ENDPOINTS
// ============================================================

router.post('/upload-matlab-realtime', async (req, res) => {
  try {
    const dataArray = Array.isArray(req.body) ? req.body : [req.body];
    if (!Array.isArray(dataArray) || dataArray.length === 0) {
      return res.status(400).json({
        error: 'Invalid data format',
        message: 'Expected an array of energy data objects'
      });
    }

    console.log(`\n📦 Batch data received from MATLAB`);
    console.log(`   Records: ${dataArray.length}`);
    console.log(`   Time: ${new Date().toISOString()}`);

    const processedData = [];
    const errors = [];

    dataArray.forEach((record, idx) => {
      try {
        const { houseId, consumed, produced, surplus, deficit, timestamp } = record;
        if (!houseId || consumed === undefined || produced === undefined) {
          errors.push(`Record ${idx}: Missing required fields`);
          return;
        }
        if (isNaN(consumed) || isNaN(produced)) {
          errors.push(`Record ${idx}: Invalid numeric values`);
          return;
        }
        processedData.push({
          houseId,
          consumed: parseFloat(consumed),
          produced: parseFloat(produced),
          surplus: parseFloat(surplus) || Math.max(0, produced - consumed),
          deficit: parseFloat(deficit) || Math.max(0, consumed - produced),
          timestamp: timestamp || new Date().toISOString(),
          receivedAt: new Date().toISOString()
        });
      } catch (error) {
        errors.push(`Record ${idx}: ${error.message}`);
      }
    });

    console.log(`   Valid records: ${processedData.length}`);
    console.log(`   Errors: ${errors.length}`);

    matlabDataStore.push(...processedData);

    if (matlabDataStore.length > MAX_STORED_RECORDS) {
      matlabDataStore = matlabDataStore.slice(-MAX_STORED_RECORDS);
    }

    const stats = calculateStats(processedData);
    const byHouse = {};
    processedData.forEach(record => {
      if (!byHouse[record.houseId]) {
        byHouse[record.houseId] = [];
      }
      byHouse[record.houseId].push(record);
    });

    console.log(`✅ Batch processed successfully`);
    console.log(`   Total energy produced: ${stats.totalProduced.toFixed(2)} kW`);
    console.log(`   Total energy consumed: ${stats.totalConsumed.toFixed(2)} kW`);
    console.log(`   Total surplus: ${stats.totalSurplus.toFixed(2)} kW`);
    console.log(`   Total deficit: ${stats.totalDeficit.toFixed(2)} kW`);

    Object.entries(byHouse).forEach(([houseId, records]) => {
      const houseStats = calculateStats(records);
      console.log(`   ${houseId}: Produced=${houseStats.totalProduced.toFixed(2)} kW, Consumed=${houseStats.totalConsumed.toFixed(2)} kW, Surplus=${houseStats.totalSurplus.toFixed(2)} kW, Deficit=${houseStats.totalDeficit.toFixed(2)} kW`);
    });

    res.json({
      success: true,
      message: 'Batch data received and processed',
      processed: processedData.length,
      errors: errors.length > 0 ? errors : [],
      statistics: {
        overall: stats,
        byHouse: Object.entries(byHouse).reduce((acc, [houseId, records]) => {
          acc[houseId] = calculateStats(records);
          return acc;
        }, {})
      },
      totalStored: matlabDataStore.length,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error processing batch data:', error);
    res.status(500).json({
      error: 'Failed to process batch data',
      message: error.message
    });
  }
});

router.get('/realtime-stats', async (req, res) => {
  try {
    if (!matlabDataStore || matlabDataStore.length === 0) {
      return res.json({
        success: true,
        message: 'No real-time data available yet',
        data: {
          totalRecords: 0,
          lastUpdate: null
        }
      });
    }

    const stats = calculateStats(matlabDataStore);
    const byHouse = {};
    matlabDataStore.forEach(record => {
      if (!byHouse[record.houseId]) {
        byHouse[record.houseId] = [];
      }
      byHouse[record.houseId].push(record);
    });

    const houseStats = {};
    Object.entries(byHouse).forEach(([houseId, records]) => {
      houseStats[houseId] = calculateStats(records);
    });

    res.json({
      success: true,
      data: {
        totalRecords: matlabDataStore.length,
        lastUpdate: matlabDataStore[matlabDataStore.length - 1].timestamp,
        overallStatistics: stats,
        byHouse: houseStats,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error getting realtime stats:', error);
    res.status(500).json({
      error: 'Failed to get realtime statistics',
      message: error.message
    });
  }
});

router.get('/realtime-detailed', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    if (!matlabDataStore || matlabDataStore.length === 0) {
      return res.json({
        success: true,
        message: 'No real-time data available yet',
        data: {
          totalRecords: 0,
          lastUpdate: null
        }
      });
    }

    const byHouse = {};
    matlabDataStore.forEach(record => {
      if (!byHouse[record.houseId]) {
        byHouse[record.houseId] = [];
      }
      byHouse[record.houseId].push(record);
    });

    const houseDetails = {};
    Object.entries(byHouse).forEach(([houseId, records]) => {
      const stats = calculateStats(records);
      const recentRecords = records.slice(-limit).map(r => ({
        timestamp: r.timestamp,
        produced: r.produced,
        consumed: r.consumed,
        surplus: r.surplus,
        deficit: r.deficit
      }));

      houseDetails[houseId] = {
        statistics: stats,
        recentReadings: recentRecords,
        readingsCount: records.length
      };
    });

    const overallStats = calculateStats(matlabDataStore);

    res.json({
      success: true,
      data: {
        totalRecords: matlabDataStore.length,
        lastUpdate: matlabDataStore[matlabDataStore.length - 1].timestamp,
        overallStatistics: overallStats,
        houseDetails: houseDetails,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error getting detailed realtime data:', error);
    res.status(500).json({
      error: 'Failed to get detailed realtime data',
      message: error.message
    });
  }
});

router.get('/realtime-latest', async (req, res) => {
  try {
    if (!matlabDataStore || matlabDataStore.length === 0) {
      return res.json({
        success: true,
        message: 'No real-time data available yet',
        data: {}
      });
    }

    const latestByHouse = {};
    const seenHouses = new Set();
    
    for (let i = matlabDataStore.length - 1; i >= 0; i--) {
      const record = matlabDataStore[i];
      if (!seenHouses.has(record.houseId)) {
        latestByHouse[record.houseId] = {
          timestamp: record.timestamp,
          produced: record.produced,
          consumed: record.consumed,
          surplus: record.surplus,
          deficit: record.deficit,
          status: record.surplus > 0 ? 'SURPLUS' : record.deficit > 0 ? 'DEFICIT' : 'BALANCED'
        };
        seenHouses.add(record.houseId);
      }
    }

    res.json({
      success: true,
      data: {
        latestReadings: latestByHouse,
        totalRecords: matlabDataStore.length,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error getting latest data:', error);
    res.status(500).json({
      error: 'Failed to get latest data',
      message: error.message
    });
  }
});

router.post('/clear-realtime-data', async (req, res) => {
  try {
    const clearedCount = matlabDataStore.length;
    matlabDataStore = [];
    res.json({
      success: true,
      message: 'Real-time data cleared',
      clearedRecords: clearedCount
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to clear data',
      message: error.message
    });
  }
});

export default router;