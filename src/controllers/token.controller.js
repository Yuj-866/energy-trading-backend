// controllers/token.controller.js
import { energyToken } from '../services/token.service.js';

/**
 * Get total supply of the EnergyToken
 */
export const getTokenSupply = async (req, res) => {
  try {
    const totalSupply = await energyToken.totalSupply();
    res.json({ success: true, data: { totalSupply: totalSupply.toString() } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 * Get token balance of a specific address
 */
export const getTokenBalance = async (req, res) => {
  try {
    const { address } = req.params;
    if (!address) return res.status(400).json({ success: false, error: 'Address is required' });

    const balance = await energyToken.balanceOf(address);
    res.json({ success: true, address, balance: balance.toString() });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
