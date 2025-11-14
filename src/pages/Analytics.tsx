import React, { useState, useEffect } from "react";
import { API_BASE_URL } from "../api/config"; 
import axios from "axios";
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useNavigate } from "react-router-dom";

const Analytics: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [chartData, setChartData] = useState<any[]>([]);
  const [isPolling, setIsPolling] = useState(true);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchData = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/energy/matlab-stats`);
      if (res.data?.success && res.data.stats) {
        const stats = res.data.stats;
        setData(stats);
        setChartData((prev) => [
          ...prev.slice(-9),
          {
            time: new Date(stats.time).toLocaleTimeString(),
            produced: parseFloat(stats.totalProduced),
            consumed: parseFloat(stats.totalConsumed),
          },
        ]);
        setLoading(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!isPolling) return;
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [isPolling]);

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">⚡ Live Energy Analytics</h1>
        <div className="flex gap-3">
          <button
            onClick={() => setIsPolling((p) => !p)}
            className={`px-4 py-2 rounded-md border font-medium transition ${
              isPolling
                ? "bg-green-100 hover:bg-green-200 border-green-300 text-green-700"
                : "bg-red-100 hover:bg-red-200 border-red-300 text-red-700"
            }`}
          >
            {isPolling ? "⏸️ Pause Live Feed" : "▶️ Resume Live Feed"}
          </button>

          <button
            onClick={() => navigate("/")}
            className="px-4 py-2 rounded-md border border-blue-300 bg-blue-100 hover:bg-blue-200 text-blue-700 font-medium"
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center h-64 text-gray-500 text-lg">
          ⏳ Waiting for live data from MATLAB...
        </div>
      ) : (
        <>
          {/* Summary Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 bg-blue-50 rounded-xl shadow text-center">
              <h2 className="text-gray-600 font-semibold">Total Produced</h2>
              <p className="text-2xl font-bold text-blue-600">
                {data?.totalProduced ?? "--"} kW
              </p>
            </div>

            <div className="p-5 bg-orange-50 rounded-xl shadow text-center">
              <h2 className="text-gray-600 font-semibold">Total Consumed</h2>
              <p className="text-2xl font-bold text-orange-600">
                {data?.totalConsumed ?? "--"} kW
              </p>
            </div>

            <div className="p-5 bg-green-50 rounded-xl shadow text-center">
              <h2 className="text-gray-600 font-semibold">Total Surplus</h2>
              <p className="text-2xl font-bold text-green-600">
                {data?.totalSurplus ?? "--"} kW
              </p>
            </div>
          </div>

          {/* Chart Section */}
          <div className="p-5 bg-white rounded-xl shadow">
            <h2 className="font-semibold text-gray-800 mb-3">
              Energy Production vs Consumption
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="produced"
                  stroke="#2563EB"
                  strokeWidth={2}
                  name="Produced (kW)"
                />
                <Line
                  type="monotone"
                  dataKey="consumed"
                  stroke="#F97316"
                  strokeWidth={2}
                  name="Consumed (kW)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  );
};

export default Analytics;
