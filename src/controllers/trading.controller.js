// controllers/trading.controller.js
import { energyMarketplace } from '../services/marketplace.service.js';

/**
 * Get general marketplace information
 */
export const getMarketplaceInfo = async (req, res) => {
  try {
    const info = await energyMarketplace.getInfo();
    res.json({ success: true, data: info });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * Get all marketplace listings
 */
export const getMarketplaceListings = async (req, res) => {
  try {
    const listings = await energyMarketplace.getAllListings();
    res.json({ success: true, data: listings });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
