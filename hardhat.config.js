import "@nomicfoundation/hardhat-ethers";
import "@nomicfoundation/hardhat-chai-matchers";
import dotenv from "dotenv";

dotenv.config();

/** @type import('hardhat/config').HardhatUserConfig */
export default {
  solidity: {
    version: "0.8.28",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    hardhat: {
      chainId: 31337,
      // ✅ Allow unlimited contract size for local testing
      allowUnlimitedContractSize: true,
      // ✅ Set high gas limits
      gas: 30000000,
      gasPrice: "auto",
      // ✅ Enable mining for faster deployments
      mining: {
        auto: true,
        interval: 0,
      },
    },
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 31337,
      // ✅ Allow unlimited contract size
      allowUnlimitedContractSize: true,
      // ✅ Set high gas limits
      gas: 30000000,
      gasPrice: "auto",
    },
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL || "https://eth-sepolia.g.alchemy.com/v2/your-api-key",
      accounts: process.env.SEPOLIA_PRIVATE_KEY ? [process.env.SEPOLIA_PRIVATE_KEY] : [],
      chainId: 11155111,
      // ✅ For testnet, use reasonable gas limits
      gas: 5500000,
      gasPrice: "auto",
    },
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts",
  },
  // @ts-ignore
  defaultNetwork: "hardhat",
};