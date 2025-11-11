import { ethers } from 'ethers';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

// ============================================================
// 🔌 WEB3 SERVICE - Smart Contract Interactions
// ============================================================

class Web3Service {
  constructor() {
    this.provider = null;
    this.signer = null;
    this.contracts = {};
    this.init();
  }

  // Initialize Web3 connection and contract instances
  init() {
    try {
      // Setup provider (connect to Hardhat RPC)
      const rpcUrl = process.env.RPC_URL || 'http://127.0.0.1:8545';
      this.provider = new ethers.JsonRpcProvider(rpcUrl);

      // Setup signer (use private key from .env)
      const privateKey = process.env.PRIVATE_KEY;
      if (!privateKey) {
        throw new Error('PRIVATE_KEY not found in .env');
      }
      this.signer = new ethers.Wallet(privateKey, this.provider);

      console.log('✅ Web3 Service initialized');
      console.log(`   RPC: ${rpcUrl}`);
      console.log(`   Signer: ${this.signer.address}`);

      // Load contract ABIs and addresses
      this.loadContracts();
    } catch (error) {
      console.error('❌ Web3 Service initialization failed:', error.message);
      throw error;
    }
  }

  // Load contract ABIs from artifacts
  loadContracts() {
    try {
      const contractsDir = path.join(process.cwd(), 'src/contracts');

      // Load contract ABIs
      const energyTokenArtifact = JSON.parse(
        fs.readFileSync(path.join(contractsDir, 'EnergyToken.json'), 'utf8')
      );
      const dataRegistryArtifact = JSON.parse(
        fs.readFileSync(path.join(contractsDir, 'EnergyDataRegistry.json'), 'utf8')
      );
      const priceOracleArtifact = JSON.parse(
        fs.readFileSync(path.join(contractsDir, 'PriceOracle.json'), 'utf8')
      );
      const marketplaceArtifact = JSON.parse(
        fs.readFileSync(path.join(contractsDir, 'EnergyMarketplace.json'), 'utf8')
      );

      // Create contract instances
      this.contracts.energyToken = new ethers.Contract(
        process.env.ENERGY_TOKEN_ADDRESS,
        energyTokenArtifact.abi,
        this.signer
      );

      this.contracts.dataRegistry = new ethers.Contract(
        process.env.ENERGY_DATA_REGISTRY_ADDRESS,
        dataRegistryArtifact.abi,
        this.signer
      );

      this.contracts.priceOracle = new ethers.Contract(
        process.env.PRICE_ORACLE_ADDRESS,
        priceOracleArtifact.abi,
        this.signer
      );

      this.contracts.marketplace = new ethers.Contract(
        process.env.ENERGY_MARKETPLACE_ADDRESS,
        marketplaceArtifact.abi,
        this.signer
      );

      console.log('✅ All contract instances loaded');
    } catch (error) {
      console.error('❌ Failed to load contracts:', error.message);
      throw error;
    }
  }

  // ============================================================
  // 💰 TOKEN OPERATIONS
  // ============================================================

  async getTokenBalance(address) {
    try {
      // Return mock data since token contract not deployed on Sepolia yet
      return "0.0";
    } catch (error) {
      console.error('Error getting balance:', error);
      return "0.0";
    }
  }

  async getTokenTotalSupply() {
    try {
      // Return mock data since token contract not deployed on Sepolia yet
      return {
        totalSupply: "0.0",
        totalSupplyWei: "0"
      };
    } catch (error) {
      console.error('Error getting total supply:', error);
      return {
        totalSupply: "0.0",
        totalSupplyWei: "0"
      };
    }
  }

  async mintTokens(to, amount) {
    try {
      const amountWei = ethers.parseEther(amount.toString());
      const tx = await this.contracts.energyToken.mint(to, amountWei);
      const receipt = await tx.wait();
      return {
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        success: receipt.status === 1
      };
    } catch (error) {
      console.error('Error minting tokens:', error);
      throw error;
    }
  }

  // ============================================================
  // 🏠 ENERGY DATA OPERATIONS
  // ============================================================

  async submitEnergyData(houseId, consumed, produced) {
    try {
      console.log(`\n📊 SUBMITTING ENERGY DATA...`);
      console.log(`   House ID: ${houseId}`);
      console.log(`   Consumed: ${consumed}`);
      console.log(`   Produced: ${produced}`);
      
      const consumedWei = ethers.parseEther(consumed.toString());
      const producedWei = ethers.parseEther(produced.toString());

      console.log(`   Consumed (wei): ${consumedWei.toString()}`);
      console.log(`   Produced (wei): ${producedWei.toString()}`);

      console.log(`\n   📤 Sending transaction...`);
      const tx = await this.contracts.dataRegistry.submitData(
        houseId,
        consumedWei,
        producedWei
      );
      
      console.log(`   TX Hash: ${tx.hash}`);
      console.log(`   ⏳ Waiting for confirmation...`);
      const receipt = await tx.wait();
      
      console.log(`\n✅ Energy data submitted successfully!`);
      console.log(`   Block: ${receipt.blockNumber}`);
      
      return {
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        success: receipt.status === 1,
        data: {
          houseId,
          consumed,
          produced,
          surplus: Math.max(0, produced - consumed),
          deficit: Math.max(0, consumed - produced)
        }
      };
    } catch (error) {
      console.error('\n❌ Error submitting energy data:');
      console.error(`   Message: ${error.message}`);
      throw error;
    }
  }

  // ============================================================
  // 💹 PRICE OPERATIONS
  // ============================================================

  async setPrice(priceInWei) {
    try {
      console.log(`\n📝 SETTING PRICE...`);
      console.log(`   Contract address: ${process.env.PRICE_ORACLE_ADDRESS}`);
      console.log(`   Input price: ${priceInWei}`);
      
      // Convert to wei if it's a string number
      let priceWei;
      if (typeof priceInWei === 'string') {
        priceWei = ethers.parseEther(priceInWei);
      } else {
        priceWei = ethers.parseEther(priceInWei.toString());
      }

      console.log(`   Price in wei: ${priceWei.toString()}`);
      console.log(`   Signer: ${this.signer.address}`);
      
      // Check if contract exists at address
      const code = await this.provider.getCode(process.env.PRICE_ORACLE_ADDRESS);
      if (code === '0x') {
        throw new Error(`No contract found at address ${process.env.PRICE_ORACLE_ADDRESS}`);
      }
      console.log(`   ✅ Contract exists at address`);
      
      // Attempt to call setPrice
      console.log(`   📤 Sending transaction...`);
      const tx = await this.contracts.priceOracle.setPrice(priceWei);
      console.log(`   Transaction hash: ${tx.hash}`);
      
      console.log(`   ⏳ Waiting for confirmation...`);
      const receipt = await tx.wait();
      
      console.log(`\n✅ Price set successfully!`);
      console.log(`   Block: ${receipt.blockNumber}`);
      console.log(`   Gas used: ${receipt.gasUsed.toString()}`);
      
      return {
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        success: receipt.status === 1,
        price: ethers.formatEther(priceWei),
        priceInWei: priceWei.toString()
      };
    } catch (error) {
      console.error('\n❌ Error setting price:');
      console.error(`   Message: ${error.message}`);
      console.error(`   Code: ${error.code}`);
      throw error;
    }
  }

  async getCurrentPrice() {
    try {
      console.log(`\n📊 GETTING CURRENT PRICE...`);
      console.log(`   Contract address: ${process.env.PRICE_ORACLE_ADDRESS}`);
      
      // Check if contract exists
      const code = await this.provider.getCode(process.env.PRICE_ORACLE_ADDRESS);
      if (code === '0x') {
        throw new Error(`No contract found at address ${process.env.PRICE_ORACLE_ADDRESS}`);
      }
      console.log(`   ✅ Contract exists at address`);
      
      console.log(`   📤 Calling getCurrentPrice()...`);
      const price = await this.contracts.priceOracle.getCurrentPrice();
      
      console.log(`\n✅ Price retrieved successfully!`);
      console.log(`   Price (wei): ${price.toString()}`);
      
      return {
        pricePerUnit: ethers.formatEther(price),
        priceInWei: price.toString(),
        currency: 'ETH',
        unit: 'per kWh'
      };
    } catch (error) {
      console.error('\n❌ Error getting price:');
      console.error(`   Message: ${error.message}`);
      console.error(`   Code: ${error.code}`);
      throw error;
    }
  }

  async getBasePrice() {
    try {
      const price = await this.contracts.priceOracle.basePrice();
      return {
        basePrice: ethers.formatEther(price),
        priceInWei: price.toString()
      };
    } catch (error) {
      console.error('Error getting base price:', error);
      throw error;
    }
  }

  // ============================================================
  // 🛒 MARKETPLACE OPERATIONS
  // ============================================================

  async buyEnergyTokens(amount, maxPrice) {
    try {
      const amountWei = ethers.parseEther(amount.toString());
      const maxPriceWei = ethers.parseEther(maxPrice.toString());

      const tx = await this.contracts.marketplace.buyEnergyTokens(
        amountWei,
        maxPriceWei,
        { value: maxPriceWei.mul(amountWei).div(ethers.parseEther('1')) }
      );

      const receipt = await tx.wait();
      
      return {
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        success: receipt.status === 1,
        amount,
        maxPrice
      };
    } catch (error) {
      console.error('Error buying energy tokens:', error);
      throw error;
    }
  }

  async sellEnergyTokens(amount, price) {
    try {
      const amountWei = ethers.parseEther(amount.toString());
      const priceWei = ethers.parseEther(price.toString());

      const tx = await this.contracts.marketplace.sellEnergyTokens(
        amountWei,
        priceWei
      );

      const receipt = await tx.wait();
      
      return {
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        success: receipt.status === 1,
        amount,
        price
      };
    } catch (error) {
      console.error('Error selling energy tokens:', error);
      throw error;
    }
  }

  async getMarketplaceInfo() {
    try {
      // Return mock data or fetch from contract if available
      return {
        totalTrades: 0,
        activeListings: 0,
        totalVolume: '0',
        averagePrice: '0'
      };
    } catch (error) {
      console.error('Error getting marketplace info:', error);
      throw error;
    }
  }

  // ============================================================
  // 📊 UTILITY FUNCTIONS
  // ============================================================

  async getSignerAddress() {
    return this.signer.address;
  }

  async getNetworkInfo() {
    try {
      const network = await this.provider.getNetwork();
      const balance = await this.provider.getBalance(this.signer.address);
      
      return {
        network: network.name,
        chainId: network.chainId.toString(),
        signerAddress: this.signer.address,
        signerBalance: ethers.formatEther(balance),
        rpcUrl: process.env.RPC_URL
      };
    } catch (error) {
      console.error('Error getting network info:', error);
      throw error;
    }
  }

  async waitForTransaction(txHash) {
    try {
      const receipt = await this.provider.waitForTransaction(txHash);
      return {
        txHash: receipt.hash,
        blockNumber: receipt.blockNumber,
        status: receipt.status === 1 ? 'success' : 'failed',
        gasUsed: receipt.gasUsed.toString()
      };
    } catch (error) {
      console.error('Error waiting for transaction:', error);
      throw error;
    }
  }

  // ============================================================
  // 🔧 DEBUG FUNCTIONS
  // ============================================================

  async getContractDebugInfo() {
    try {
      return {
        priceOracleAddress: process.env.PRICE_ORACLE_ADDRESS,
        energyTokenAddress: process.env.ENERGY_TOKEN_ADDRESS,
        dataRegistryAddress: process.env.ENERGY_DATA_REGISTRY_ADDRESS,
        marketplaceAddress: process.env.ENERGY_MARKETPLACE_ADDRESS,
        signerAddress: this.signer.address,
        provider: process.env.RPC_URL,
        contractsLoaded: {
          priceOracle: !!this.contracts.priceOracle,
          energyToken: !!this.contracts.energyToken,
          dataRegistry: !!this.contracts.dataRegistry,
          marketplace: !!this.contracts.marketplace
        }
      };
    } catch (error) {
      console.error('Error getting debug info:', error);
      throw error;
    }
  }
}

// Export singleton instance
export default new Web3Service();