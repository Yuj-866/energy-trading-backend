import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../api/config";

interface Transaction {
  type: "buy" | "sell";
  energy: number;
  price: number;
  date: string;
}

export default function Transactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Fetch transactions on page load
  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/transactions/list`);
      const data = await res.json();

      if (data.success && Array.isArray(data.transactions)) {
        setTransactions(data.transactions);
      }

      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch transactions:", err);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-gray-900 to-black text-[#ffb685]">

      {/* Header */}
      <div className="flex justify-between items-center p-6 border-b border-[#ffb685]/30 backdrop-blur-md">
        <h1 className="text-3xl font-extrabold flex items-center gap-2">📑 Transactions</h1>

        <button
          onClick={() => navigate("/")}
          className="bg-[#ffb685]/20 px-4 py-2 rounded-lg font-semibold hover:bg-[#ffb685]/40 transition"
        >
          ← Back to Dashboard
        </button>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto p-6">

        {loading ? (
          <div className="text-center text-xl animate-pulse">Loading transactions...</div>
        ) : transactions.length === 0 ? (
          <p className="text-gray-400 text-center mt-10">No transactions found.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {transactions.map((tx, index) => (
              <div
                key={index}
                className="bg-black/50 border border-[#ffb685]/30 rounded-2xl p-5 shadow-md hover:scale-[1.02] transition"
              >
                <div className="space-y-2">
                  <p>
                    <span className="font-semibold text-white">Type:</span>{" "}
                    <span
                      className={`${
                        tx.type === "buy" ? "text-green-400" : "text-red-400"
                      }`}
                    >
                      {tx.type.toUpperCase()}
                    </span>
                  </p>

                  <p>
                    <span className="font-semibold text-white">Energy:</span>{" "}
                    {tx.energy} kWh
                  </p>

                  <p>
                    <span className="font-semibold text-white">Price:</span>{" "}
                    {tx.price} ETH/kWh
                  </p>

                  <p className="text-sm text-gray-400">
                    <span className="font-semibold text-white">Date:</span>{" "}
                    {tx.date.split("T")[0]}
                  </p>
                </div>
              </div>
            ))}

          </div>
        )}
      </div>
    </div>
  );
}
