import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [wallet, setWallet] = useState<string | null>(null);

  const connectWallet = async () => {
    if (typeof window !== "undefined" && (window as any).ethereum) {
      try {
        const accounts = await (window as any).ethereum.request({
          method: "eth_requestAccounts",
        });
        setWallet(accounts[0]);
      } catch (err: any) {
        alert(err.message || "Failed to connect wallet");
      }
    } else {
      alert("Please install MetaMask!");
    }
  };

  const cards = [
    { label: "Energy Balance", value: "71.61 kWh" },
    { label: "Current Surplus", value: "18.57 kWh" },
    { label: "Energy Tokens", value: "18.34" },
    { label: "Total Earnings", value: "$2.75" },
  ];

  return (
    <div className="bg-[#0f1116] text-white min-h-screen font-sans">
      {/* Navbar */}
     

<nav className="flex justify-between items-center py-4 px-6 md:px-12 bg-black/90 backdrop-blur-md text-[#ffb685] shadow-lg sticky top-0 z-50 border-b border-[#ffb685]/30">
  <h1 className="text-2xl md:text-3xl font-extrabold flex items-center gap-2">
    ⚡ EnergyTrade
  </h1>

  {/* 🔹 Navigation links */}
  <div className="hidden md:flex gap-6 text-[#ffb685]/90 font-medium">
    <Link to="/" className="hover:text-white transition text-sm tracking-wide">Dashboard</Link>
    <Link to="/marketplace" className="hover:text-white transition text-sm tracking-wide">Marketplace</Link>
    <Link to="/transactions" className="hover:text-white transition text-sm tracking-wide">Transactions</Link>
    <Link to="/analytics" className="hover:text-white transition text-sm tracking-wide">Analytics</Link>
    <Link to="/profile" className="hover:text-white transition text-sm tracking-wide">Profile</Link>
  </div>

  {/* 🔹 Auth & Wallet Buttons */}
  <div className="flex gap-3">
    <Link
      to="/login"
      className="bg-[#ffb685]/20 px-4 py-2 rounded-lg font-semibold hover:bg-[#ffb685]/40 transition"
    >
      Login
    </Link>
    <Link
      to="/signup"
      className="bg-[#ffb685]/30 px-4 py-2 rounded-lg font-semibold hover:bg-[#ffb685]/50 transition"
    >
      Sign Up
    </Link>
    <button
      onClick={connectWallet}
      className="bg-[#ffb685] text-black px-4 py-2 rounded-lg font-semibold hover:bg-orange-300 transition"
    >
      {wallet ? wallet.slice(0, 6) + "..." + wallet.slice(-4) : "Connect Wallet"}
    </button>
  </div>
</nav>


      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center text-center py-24 px-6 md:px-16 bg-gradient-to-b from-black to-[#1a1c22]">
        <motion.h2
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-4xl md:text-5xl font-extrabold text-[#ffb685] mb-6"
        >
          The Future of Decentralized Energy Trading
        </motion.h2>
        <p className="text-gray-300 max-w-2xl mb-10 leading-relaxed">
          Empowering communities to trade clean energy directly using blockchain
          transparency and smart contracts.
        </p>
        <motion.div
          className="flex gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <button className="bg-[#ffb685] text-black px-8 py-3 rounded-full font-semibold shadow-md hover:shadow-[#ffb685]/50 transition">
            Explore Platform
          </button>
          <button className="border border-[#ffb685] text-[#ffb685] px-8 py-3 rounded-full font-semibold hover:bg-[#ffb685]/20 transition">
            Learn More
          </button>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="px-6 md:px-16 py-16 bg-white text-black">
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-8">
          {cards.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-[#0f1116] text-white border border-[#ffb685]/30 rounded-2xl p-6 text-center shadow-lg hover:shadow-[#ffb685]/30 transition transform hover:-translate-y-1"
            >
              <h3 className="text-lg font-semibold text-[#ffb685]">{item.label}</h3>
              <p className="text-2xl font-bold mt-2">{item.value}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* About Section */}
      <section className="bg-[#0f1116] py-20 px-6 md:px-16 text-center">
        <motion.h3
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-3xl font-bold text-[#ffb685] mb-6"
        >
          About EnergyTrade
        </motion.h3>
        <p className="text-gray-300 max-w-3xl mx-auto mb-10 leading-relaxed">
          EnergyTrade bridges technology and sustainability by enabling
          peer-to-peer renewable energy trading. With blockchain integration,
          every transaction is transparent, secure, and efficient. Join a
          movement toward a smarter and greener grid.
        </p>
      </section>

      {/* Features Section */}
      <section className="bg-white text-black py-16 px-6 md:px-16">
        <div className="max-w-5xl mx-auto text-center">
          <h3 className="text-3xl font-bold text-[#ffb685] mb-10">
            Platform Highlights
          </h3>
          <div className="grid md:grid-cols-3 gap-10">
            {[
              {
                title: "Live Energy Analytics",
                text: "Visualize your energy generation, consumption, and trade statistics in real time.",
              },
              {
                title: "Smart Contract Security",
                text: "Automated, tamper-proof energy trades backed by Ethereum blockchain contracts.",
              },
              {
                title: "Community-Driven",
                text: "Connect with sustainable energy producers and buyers within a decentralized network.",
              },
            ].map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="p-6 rounded-2xl bg-[#0f1116] text-white border border-[#ffb685]/30 hover:-translate-y-1 transition transform"
              >
                <h4 className="text-xl font-semibold text-[#ffb685] mb-2">
                  {f.title}
                </h4>
                <p className="text-gray-300">{f.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center py-10 bg-black text-gray-400 border-t border-[#ffb685]/20">
        © 2025 EnergyTrade | Powered by Blockchain for Clean Energy
      </footer>
    </div>
  );
}
