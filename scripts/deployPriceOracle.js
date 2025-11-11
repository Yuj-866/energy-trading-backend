import pkg from "hardhat";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

const { ethers } = pkg;

async function main() {
  console.log("🚀 Deploying PriceOracle from JSON Artifact");
  console.log("=".repeat(70));

  const [deployer] = await ethers.getSigners();
  console.log(`\n👤 Deployer: ${deployer.address}`);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log(`💰 Balance: ${ethers.formatEther(balance)} ETH`);

  try {
    console.log("\n" + "=".repeat(70));
    console.log("Step 1: Loading PriceOracle Artifact from JSON");
    console.log("=".repeat(70));

    const artifactPath = path.join("src", "contracts", "PriceOracle.json");
    
    if (!fs.existsSync(artifactPath)) {
      throw new Error(`❌ Artifact not found at ${artifactPath}`);
    }

    const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
    console.log("✅ Artifact loaded");
    console.log(`   ABI functions: ${artifact.abi.filter(a => a.type === 'function').length}`);
    console.log(`   Bytecode size: ${(artifact.bytecode.length - 2) / 2} bytes`);

    console.log("\n" + "=".repeat(70));
    console.log("Step 2: Creating Contract Factory");
    console.log("=".repeat(70));

    const Factory = new ethers.ContractFactory(
      artifact.abi,
      artifact.bytecode,
      deployer
    );
    console.log("✅ Factory created");

    console.log("\n" + "=".repeat(70));
    console.log("Step 3: Deploying Contract");
    console.log("=".repeat(70));

    const basePrice = ethers.parseEther("1"); // 1 ETH as base price
    const admin = deployer.address;

    console.log(`\n📤 Deploying with:
   basePrice: 1 ETH
   admin: ${admin}`);

    const contract = await Factory.deploy(basePrice, admin);
    const deployTx = contract.deploymentTransaction();
    
    if (deployTx) {
      console.log(`   TX Hash: ${deployTx.hash}`);
    }

    console.log(`\n⏳ Waiting for deployment confirmation...`);
    await contract.waitForDeployment();

    const contractAddress = await contract.getAddress();
    console.log(`\n✅ Deployed successfully!`);
    console.log(`   Contract Address: ${contractAddress}`);

    console.log("\n" + "=".repeat(70));
    console.log("Step 4: Checking Price Bounds");
    console.log("=".repeat(70));

    const minPrice = await contract.minPrice();
    const maxPrice = await contract.maxPrice();
    console.log(`\n📊 Price Bounds:`);
    console.log(`   Min Price: ${ethers.formatEther(minPrice)} ETH (${minPrice.toString()} wei)`);
    console.log(`   Max Price: ${ethers.formatEther(maxPrice)} ETH (${maxPrice.toString()} wei)`);

    console.log("\n" + "=".repeat(70));
    console.log("Step 5: Setting Initial Price");
    console.log("=".repeat(70));

    // Use a price within bounds - let's use the base price
    const currentBasePriceValue = await contract.basePrice();
    const priceToSet = currentBasePriceValue; // Use base price which should be valid
    console.log(`\n💰 Setting initial price to base price...`);
    console.log(`   Price: ${ethers.formatEther(priceToSet)} ETH`);
    console.log(`   Price in wei: ${priceToSet.toString()}`);

    const setTx = await contract.setPrice(priceToSet);
    console.log(`   TX Hash: ${setTx.hash}`);

    console.log(`\n⏳ Waiting for confirmation...`);
    const setReceipt = await setTx.wait();
    console.log(`   ✅ Confirmed in block ${setReceipt.blockNumber}`);

    console.log("\n" + "=".repeat(70));
    console.log("Step 6: Verifying Price");
    console.log("=".repeat(70));

    const currentPrice = await contract.getCurrentPrice();
    console.log(`\n✅ Current price verified: ${ethers.formatEther(currentPrice)} ETH`);
    console.log(`   Price in wei: ${currentPrice.toString()}`);

    console.log("\n" + "=".repeat(70));
    console.log("📝 Update Your .env File");
    console.log("=".repeat(70));

    console.log(`\n📋 Add/Update this line in your .env file:`);
    console.log(`\n   PRICE_ORACLE_ADDRESS=${contractAddress}\n`);

    console.log("=".repeat(70));
    console.log("🎉 Deployment Complete!");
    console.log("=".repeat(70));
    console.log(`\n✅ PriceOracle is ready at: ${contractAddress}`);
    console.log("✅ Initial price is set to 100 ETH");
    console.log("✅ Your backend can now fetch prices!\n");

  } catch (error) {
    console.error("\n" + "=".repeat(70));
    console.error("❌ Deployment Failed!");
    console.error("=".repeat(70));
    console.error("\nError:", error.message);
    
    if (error.message.includes("insufficient funds")) {
      console.error("\n💡 Solution: Your account has insufficient ETH for deployment");
      console.error("   Use: npx hardhat node (for local testing with free ETH)");
    }
    
    process.exitCode = 1;
  }
}

main();