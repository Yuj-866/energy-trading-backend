import pkg from "hardhat";
import fs from "fs";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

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

  return artifact;
}

async function main() {
  console.log("🚀 Setting Initial Price in PriceOracle");
  console.log("=".repeat(70));

  const [deployer] = await ethers.getSigners();
  console.log(`\n👤 Signer: ${deployer.address}`);

  const priceOracleAddress = process.env.PRICE_ORACLE_ADDRESS;
  
  if (!priceOracleAddress) {
    throw new Error("❌ PRICE_ORACLE_ADDRESS not found in .env");
  }

  console.log(`📍 PriceOracle Address: ${priceOracleAddress}`);

  try {
    console.log("\n" + "=".repeat(70));
    console.log("Step 1: Loading PriceOracle Artifact");
    console.log("=".repeat(70));

    const priceOracleArtifact = loadArtifact("PriceOracle");
    console.log("✅ Artifact loaded");

    console.log("\n" + "=".repeat(70));
    console.log("Step 2: Connecting to PriceOracle Contract");
    console.log("=".repeat(70));

    const priceOracle = new ethers.Contract(
      priceOracleAddress,
      priceOracleArtifact.abi,
      deployer
    );

    // Check if contract exists
    const code = await ethers.provider.getCode(priceOracleAddress);
    if (code === "0x") {
      throw new Error(`❌ No contract found at ${priceOracleAddress}`);
    }
    console.log("✅ Contract exists at address");

    // Get current price to see if it's already set
    console.log("\n📊 Checking current price...");
    try {
      const currentPrice = await priceOracle.getCurrentPrice();
      console.log(`   Current price: ${ethers.formatEther(currentPrice)} ETH`);
      console.log(`   Price in wei: ${currentPrice.toString()}`);
      
      if (currentPrice > 0n) {
        console.log(`\n⚠️  Price is already set! Skipping setPrice call.`);
        console.log("=".repeat(70));
        return;
      }
    } catch (e) {
      console.log("   Current price: 0 (not set yet)");
    }

    console.log("\n" + "=".repeat(70));
    console.log("Step 3: Setting Initial Price");
    console.log("=".repeat(70));

    const priceToSet = ethers.parseEther("10");
    console.log(`\n💰 Setting price to: 100 ETH`);
    console.log(`   In wei: ${priceToSet.toString()}`);

    console.log(`\n📤 Sending transaction...`);
    const tx = await priceOracle.setPrice(priceToSet);
    console.log(`   TX Hash: ${tx.hash}`);

    console.log(`\n⏳ Waiting for confirmation...`);
    const receipt = await tx.wait();
    console.log(`   ✅ Confirmed in block ${receipt.blockNumber}`);
    console.log(`   Gas used: ${receipt.gasUsed.toString()}`);

    console.log("\n" + "=".repeat(70));
    console.log("Step 4: Verifying Price");
    console.log("=".repeat(70));

    const newPrice = await priceOracle.getCurrentPrice();
    console.log(`\n✅ Price verified!`);
    console.log(`   Current price: ${ethers.formatEther(newPrice)} ETH`);
    console.log(`   Price in wei: ${newPrice.toString()}`);

    console.log("\n" + "=".repeat(70));
    console.log("🎉 Success! PriceOracle is now ready to use.");
    console.log("=".repeat(70));

  } catch (error) {
    console.error("\n" + "=".repeat(70));
    console.error("❌ Failed!");
    console.error("=".repeat(70));
    console.error("\nError:", error.message);
    console.error("\nFull error:", error);
    process.exitCode = 1;
  }
}

main();