import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../api/config";

interface Listing {
  type: "buy" | "sell";
  energy: number;
  price: number;
  date?: string;
}

export default function Marketplace() {
  const [orderType, setOrderType] = useState<"buy" | "sell">("buy");
  const [energy, setEnergy] = useState("");
  const [price, setPrice] = useState("");
  const [listings, setListings] = useState<Listing[]>([]);
  const [dateFilter, setDateFilter] = useState("");
  const navigate = useNavigate();

  // ✅ Fetch listings on mount
  useEffect(() => {
    fetchListings();
  }, []);

  const fetchListings = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/marketplace/listings`);
      const data = await res.json();
      if (data.success && Array.isArray(data.listings)) {
        setListings(data.listings as Listing[]);
      }
    } catch (err) {
      console.error("Error fetching listings:", err);
    }
  };

  // ✅ Create new order
  const handleCreateOrder = async () => {
    if (!energy || !price) {
      alert("Please enter both energy and price!");
      return;
    }

    const newOrder: Listing = {
      type: orderType,
      energy: Number(energy),
      price: Number(price),
      date: new Date().toISOString(),
    };

    try {
      const res = await fetch(`${API_BASE_URL}/api/marketplace/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newOrder),
      });

      const data = await res.json();
      if (data.success) {
        alert("✅ Order created successfully!");
        setEnergy("");
        setPrice("");
        fetchListings(); // 🔥 refresh listings after adding
      } else {
        alert("❌ Failed to create order: " + (data.message || "Unknown error"));
      }
    } catch (err) {
      console.error("⚠️ Error creating order:", err);
    }
  };

  // ✅ Trade simulation
  const handleTrade = async (order: Listing) => {
  try {
    const res = await fetch(`${API_BASE_URL}/api/transactions/add`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: order.type === "sell" ? "buy" : "sell", 
        energy: order.energy,
        price: order.price,
        date: new Date().toISOString(),
      }),
    });

    const data = await res.json();

    if (data.success) {
      alert("✅ Transaction recorded!");
    } else {
      alert("❌ Failed to add transaction");
    }
  } catch (err) {
    console.error("Transaction error:", err);
  }
};


  // ✅ Filter by date
  const filteredListings = listings.filter((l) =>
    dateFilter ? l.date?.startsWith(dateFilter) : true
  );

  // ✅ UI
  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black text-[#ffb685]">
      {/* Header */}
      <div className="flex justify-between items-center p-6 border-b border-[#ffb685]/30 backdrop-blur-md">
        <h1 className="text-3xl font-extrabold flex items-center gap-2">
          ⚡ Marketplace
        </h1>
        <button
          onClick={() => navigate("/")}
          className="bg-[#ffb685]/20 px-4 py-2 rounded-lg font-semibold hover:bg-[#ffb685]/40 transition"
        >
          ← Back to Dashboard
        </button>
      </div>

      {/* Main content */}
      <div className="p-6 max-w-6xl mx-auto">
        {/* Create Order */}
        <div className="bg-[#1a1a1a]/60 border border-[#ffb685]/20 rounded-2xl p-6 shadow-lg mb-8">
          <h2 className="text-xl font-semibold mb-4">Create New Order</h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <select
              className="bg-black/60 border border-[#ffb685]/40 rounded-lg px-3 py-2 focus:outline-none"
              value={orderType}
              onChange={(e) => setOrderType(e.target.value as "buy" | "sell")}
            >
              <option value="buy">Buy Energy</option>
              <option value="sell">Sell Energy</option>
            </select>

            <input
              type="number"
              placeholder="Energy (kWh)"
              className="bg-black/60 border border-[#ffb685]/40 rounded-lg px-3 py-2 focus:outline-none"
              value={energy}
              onChange={(e) => setEnergy(e.target.value)}
            />

            <input
              type="number"
              placeholder="Price (ETH/kWh)"
              className="bg-black/60 border border-[#ffb685]/40 rounded-lg px-3 py-2 focus:outline-none"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />

            <button
              onClick={handleCreateOrder}
              className="col-span-2 bg-[#ffb685] text-black px-4 py-2 rounded-lg font-bold hover:bg-orange-300 transition"
            >
              + Create Order
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
          <div className="flex items-center gap-3">
            <label className="font-semibold">Filter by Date:</label>
            <input
              type="date"
              className="bg-black/60 border border-[#ffb685]/40 px-3 py-2 rounded-lg text-white focus:outline-none"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
          </div>
        </div>

        {/* Listings */}
        <h2 className="text-2xl font-bold mb-4">Active Listings</h2>
        {filteredListings.length === 0 ? (
          <p className="text-gray-400">No active listings found.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredListings.map((order, i) => (
              <div
                key={i}
                className="bg-black/50 border border-[#ffb685]/30 p-5 rounded-2xl shadow-md hover:scale-[1.02] transition transform"
              >
                <div className="space-y-2">
                  <p>
                    <span className="font-semibold text-white">Type:</span>{" "}
                    <span
                      className={`${
                        order.type === "sell"
                          ? "text-red-400"
                          : "text-green-400"
                      }`}
                    >
                      {order.type.toUpperCase()}
                    </span>
                  </p>
                  <p>
                    <span className="font-semibold text-white">Energy:</span>{" "}
                    {order.energy} kWh
                  </p>
                  <p>
                    <span className="font-semibold text-white">Price:</span>{" "}
                    {order.price} ETH/kWh
                  </p>
                  {order.date && (
                    <p className="text-sm text-gray-400">
                      <span className="font-semibold text-white">Date:</span>{" "}
                      {order.date.split("T")[0]}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => handleTrade(order)}
                  className={`mt-4 w-full py-2 rounded-lg font-semibold text-black ${
                    order.type === "sell"
                      ? "bg-green-400 hover:bg-green-500"
                      : "bg-orange-400 hover:bg-orange-500"
                  } transition`}
                >
                  {order.type === "sell" ? "Buy Now" : "Sell to this Order"}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
