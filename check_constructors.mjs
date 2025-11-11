

import fs from "fs";

const contracts = ["EnergyToken", "EnergyDataRegistry", "PriceOracle", "EnergyMarketplace"];

console.log("🔍 Contract Constructor Analysis\n");
console.log("=".repeat(70));

contracts.forEach((name) => {
  try {
    const file = JSON.parse(fs.readFileSync(`src/contracts/${name}.json`, "utf8"));
    const ctor = file.abi.find(a => a.type === "constructor");
    const inputs = ctor?.inputs || [];
    
    console.log(`\n📋 ${name}:`);
    
    if (inputs.length === 0) {
      console.log("   ✓ Constructor takes NO arguments");
      console.log("   → Deploy with: NO ARGUMENTS");
    } else {
      console.log(`   ✓ Constructor takes ${inputs.length} argument(s):`);
      inputs.forEach((i, idx) => {
        console.log(`      ${idx + 1}. ${i.name}: ${i.internalType}`);
      });
      console.log(`   → Deploy with: ${inputs.map(i => i.name).join(", ")}`);
    }
  } catch (e) {
    console.log(`\n❌ ${name}: ERROR - ${e.message}`);
  }
});

console.log("\n" + "=".repeat(70));
