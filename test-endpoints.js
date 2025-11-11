// test-endpoints.js
import fetch from "node-fetch";

const BASE_URL = "http://localhost:3000/api";

const endpoints = [
  // --- SYSTEM CHECK ---
  { name: "Health Check", url: `${BASE_URL}/health`, method: "GET" },

  // --- ENERGY DATA ---
  { name: "Get House1 Data", url: `${BASE_URL}/energy/house/House1`, method: "GET" },
  { name: "Get House Data", url: `${BASE_URL}/energy/house/house-1`, method: "GET" },
  { name: "Get Energy Price", url: `${BASE_URL}/energy/price`, method: "GET" },
  { name: "Get Base Price", url: `${BASE_URL}/energy/base-price`, method: "GET" },
  { name: "Get Network Info", url: `${BASE_URL}/energy/network`, method: "GET" },

  // --- TOKEN ENDPOINTS ---
  {
    name: "Get Balance",
    url: `${BASE_URL}/energy/balance/0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266`,
    method: "GET",
  },
  { name: "Token Supply", url: `${BASE_URL}/energy/token-supply`, method: "GET" },

  // --- MARKETPLACE / TRADING ---
  { name: "Marketplace Info", url: `${BASE_URL}/energy/marketplace-info`, method: "GET" },
  { name: "Marketplace Listings", url: `${BASE_URL}/energy/marketplace-listings`, method: "GET" },

  // --- DEBUG ---
  { name: "Contract Debug Info", url: `${BASE_URL}/energy/debug/contract-info`, method: "GET" },

  // --- POST ENDPOINTS ---
  {
    name: "Register House",
    url: `${BASE_URL}/energy/register-house`,
    method: "POST",
    body: {
      houseId: "house-1",
      address: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
      location: "NYC",
    },
  },
  {
    name: "Submit Energy Data",
    url: `${BASE_URL}/energy/submit-data`,
    method: "POST",
    body: { 
      houseId: "house-1", 
      consumed: 50, 
      produced: 70 
    },
  },
  {
    name: "Mint Tokens",
    url: `${BASE_URL}/energy/mint`,
    method: "POST",
    body: {
      to: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
      amount: "100",
    },
  },
  {
    name: "Buy Energy Tokens",
    url: `${BASE_URL}/energy/buy`,
    method: "POST",
    body: {
      amount: "10",
      maxPrice: "100",
    },
  },
  {
    name: "Sell Energy Tokens",
    url: `${BASE_URL}/energy/sell`,
    method: "POST",
    body: {
      amount: "10",
      price: "150",
    },
  },
];

let passed = 0;
let failed = 0;
let results = [];

console.log("\x1b[34m========================================\x1b[0m");
console.log("\x1b[34m🧪 Testing All Energy Trading API Endpoints\x1b[0m");
console.log("\x1b[34m========================================\x1b[0m\n");

for (const { name, url, method = "GET", body } of endpoints) {
  process.stdout.write(`\x1b[34m[•] Testing ${name}\x1b[0m `);
  const startTime = Date.now();

  try {
    const options = {
      method,
      headers: {
        "Content-Type": "application/json",
      },
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    const res = await fetch(url, options);
    const time = Date.now() - startTime;
    const status = res.status;
    let success = false;

    if (res.ok) {
      console.log(`\x1b[32m✅\x1b[0m (${status}) in ${time}ms`);
      success = true;
      passed++;

      try {
        const data = await res.json();
        console.log(`   Data: ${JSON.stringify(data).substring(0, 80)}...`);
      } catch {
        // Ignore JSON parse errors
      }
    } else {
      console.log(`\x1b[31m❌\x1b[0m (${status}) in ${time}ms`);
      failed++;
    }

    results.push({ name, status, time: `${time}ms`, result: success ? "✅" : "❌" });
  } catch (err) {
    console.log(`\x1b[31m❌ Error\x1b[0m: ${err.message}`);
    failed++;
    results.push({ name, status: "Error", time: "0ms", result: "❌" });
  }
}

console.log("\n\x1b[34m========================================\x1b[0m");
console.log(
  `\x1b[32m✅ Testing Complete!\x1b[0m  Passed: ${passed} | Failed: ${failed}`
);
console.log("\x1b[34m========================================\x1b[0m\n");

// --- SUMMARY TABLE ---
console.log("\x1b[33m📊 Test Summary:\x1b[0m");
console.table(results);

// --- SUMMARY STATS ---
console.log("\n\x1b[36m📈 Summary Statistics:\x1b[0m");
console.log(`   Total Tests: ${results.length}`);
console.log(`   ✅ Passed: ${passed}`);
console.log(`   ❌ Failed: ${failed}`);
console.log(
  `   Success Rate: ${((passed / results.length) * 100).toFixed(2)}%`
);

if (failed === 0) {
  console.log(
    "\n\x1b[32m🎉 All tests passed! Ready to deploy to Sepolia!\x1b[0m\n"
  );
} else {
  console.log(
    `\n\x1b[33m⚠️  ${failed} test(s) failed. Please check the API.\x1b[0m\n`
  );
}