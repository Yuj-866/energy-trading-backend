import pkg from "hardhat";
import fs from "fs";
import path from "path";

const { ethers } = pkg;

function loadArtifact(contractName) {
  const filePath = path.join("src", "contracts", `${contractName}.json`);

  if (!fs.existsSync(filePath)) {
    throw new Error(`❌ Artifact not found: ${filePath}`);
  }

  const artifact = JSON.parse(fs.readFileSync(filePath, "utf8"));

  if (!artifact.abi) {
    throw new Error(`❌ Missing ABI in ${contractName}`);
  }

  let bytecode = artifact.bytecode;
  if (!bytecode?.startsWith("0x")) {
    bytecode = "0x" + (bytecode || "");
  }

  const bytecodeSize = (bytecode.length - 2) / 2;
  console.log(`   ✓ Bytecode: ${bytecodeSize} bytes`);

  return { abi: artifact.abi, bytecode };
}

async function deployContract(name, artifact, deployer, args = []) {
  console.log(`\n📦 Deploying ${name}...`);
  console.log(`   Args: ${args.length > 0 ? args.map((a, i) => `${i + 1}. ${a}`).join(", ") : "NONE"}`);

  const Factory = new ethers.ContractFactory(artifact.abi, artifact.bytecode, deployer);

  console.log(`   ⏳ Sending transaction...`);
  const contract = await Factory.deploy(...args);

  const deployTx = contract.deploymentTransaction();
  if (deployTx) {
    console.log(`   📝 TX Hash: ${deployTx.hash}`);
  }

  console.log(`   ⏳ Waiting for confirmation...`);
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log(`   ✅ Deployed to: ${address}`);

  return address;
}

async function main() {
  console.log("🚀 Energy Trading Platform - Deployment");
  console.log("=".repeat(70));

  const [deployer] = await ethers.getSigners();
  console.log(`\n👤 Deployer: ${deployer.address}`);

  const network = await ethers.provider.getNetwork();
  console.log(`🌐 Network: ${network.name} (Chain ID: ${network.chainId})`);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`💰 Balance: ${ethers.formatEther(balance)} ETH`);

  const deploymentAddresses = {};

  try {
    console.log("\n" + "=".repeat(70));
    console.log("Step 1: Loading Contract Artifacts");
    console.log("=".repeat(70));

    console.log("\n📋 EnergyToken:");
    const energyTokenArtifact = loadArtifact("EnergyToken");

    console.log("\n📋 EnergyDataRegistry:");
    const dataRegistryArtifact = loadArtifact("EnergyDataRegistry");

    console.log("\n📋 PriceOracle:");
    const priceOracleArtifact = loadArtifact("PriceOracle");

    console.log("\n📋 EnergyMarketplace:");
    const marketplaceArtifact = loadArtifact("EnergyMarketplace");

    // Deploy contracts in order
    console.log("\n" + "=".repeat(70));
    console.log("Step 2: Deploying Contracts");
    console.log("=".repeat(70));

    // 1. Deploy EnergyToken
    // Constructor: initialAdmin
    const energyTokenAddress = await deployContract(
      "EnergyToken",
      energyTokenArtifact,
      deployer,
      [deployer.address] // initialAdmin
    );
    deploymentAddresses.energyToken = energyTokenAddress;

    // 2. Deploy EnergyDataRegistry
    // Constructor: _energyToken, _admin
    const dataRegistryAddress = await deployContract(
      "EnergyDataRegistry",
      dataRegistryArtifact,
      deployer,
      [
        energyTokenAddress, // _energyToken
        deployer.address,   // _admin
      ]
    );
    deploymentAddresses.dataRegistry = dataRegistryAddress;

    // 3. Deploy PriceOracle
    // Constructor: _basePrice, _admin
    // Setting base price to 1 ETH (in wei)
    const basePrice = ethers.parseEther("1");
    const priceOracleAddress = await deployContract(
      "PriceOracle",
      priceOracleArtifact,
      deployer,
      [
        basePrice,           // _basePrice (1 ETH)
        deployer.address,    // _admin
      ]
    );
    deploymentAddresses.priceOracle = priceOracleAddress;

    // 4. Deploy EnergyMarketplace
    // Constructor: _energyToken, _dataRegistry, _priceOracle, _admin, _feeCollector
    const marketplaceAddress = await deployContract(
      "EnergyMarketplace",
      marketplaceArtifact,
      deployer,
      [
        energyTokenAddress,       // _energyToken
        dataRegistryAddress,      // _dataRegistry
        priceOracleAddress,       // _priceOracle
        deployer.address,         // _admin
        deployer.address,         // _feeCollector
      ]
    );
    deploymentAddresses.marketplace = marketplaceAddress;

    // Save deployment info
    console.log("\n" + "=".repeat(70));
    console.log("✨ Deployment Successful!");
    console.log("=".repeat(70));

    console.log("\n📋 Deployed Contracts:");
    Object.entries(deploymentAddresses).forEach(([name, address]) => {
      console.log(`   ${name.padEnd(20)}: ${address}`);
    });

    const deployDir = path.join("deployments");
    if (!fs.existsSync(deployDir)) {
      fs.mkdirSync(deployDir, { recursive: true });
    }

    const deploymentFile = path.join(deployDir, `${network.name}-deployment.json`);
    const deploymentData = {
      network: network.name,
      chainId: network.chainId.toString(), // Convert BigInt to string
      deployer: deployer.address,
      timestamp: new Date().toISOString(),
      contracts: deploymentAddresses,
    };

    // Custom JSON replacer to handle BigInt
    fs.writeFileSync(
      deploymentFile,
      JSON.stringify(deploymentData, (key, value) => {
        if (typeof value === "bigint") {
          return value.toString();
        }
        return value;
      }, 2)
    );
    console.log(`\n💾 Saved to: ${deploymentFile}`);

  } catch (error) {
    console.error("\n" + "=".repeat(70));
    console.error("❌ Deployment Failed!");
    console.error("=".repeat(70));
    console.error("\nError:", error.message);
    console.error("\nFull error:", error);
    process.exitCode = 1;
  }
}

main();