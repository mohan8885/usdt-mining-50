import React, { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";

const CONTRACT_ADDRESS = "0x22FC4171aef90D0A3A78D29Ff99DA0155CCc2130";

// ✅ ABI from your contract
const CONTRACT_ABI = [
  { "inputs": [], "name": "claimProfit", "outputs": [], "stateMutability": "nonpayable", "type": "function" },
  { "inputs": [{ "internalType": "uint256", "name": "_amount", "type": "uint256" }], "name": "deposit", "outputs": [], "stateMutability": "nonpayable", "type": "function" },
  { "inputs": [{ "internalType": "uint256", "name": "_amount", "type": "uint256" }], "name": "withdraw", "outputs": [], "stateMutability": "nonpayable", "type": "function" },
  { "inputs": [{ "internalType": "address", "name": "_user", "type": "address" }], "name": "balanceOf", "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }], "stateMutability": "view", "type": "function" },
  { "inputs": [{ "internalType": "address", "name": "_user", "type": "address" }], "name": "miningBalance", "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }], "stateMutability": "view", "type": "function" },
  { "inputs": [{ "internalType": "address", "name": "_user", "type": "address" }], "name": "calculateProfit", "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }], "stateMutability": "view", "type": "function" }
];

const MiningPanel = ({ walletAddress }) => {
  const [miningBalance, setMiningBalance] = useState("0");
  const [profit, setProfit] = useState("0");
  const [walletBalance, setWalletBalance] = useState("0");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  const getContract = async () => {
    if (!window.ethereum) return null;
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    return new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
  };

  // ✅ Fetch balances wrapped in useCallback
  const fetchBalances = useCallback(async () => {
    try {
      const contract = await getContract();
      if (!contract) return;

      const walletBal = await contract.balanceOf(walletAddress);
      const miningBal = await contract.miningBalance(walletAddress);
      const profitBal = await contract.calculateProfit(walletAddress);

      setWalletBalance(ethers.formatUnits(walletBal, 18));
      setMiningBalance(ethers.formatUnits(miningBal, 18));
      setProfit(ethers.formatUnits(profitBal, 18));
    } catch (error) {
      console.error("Error fetching balances:", error);
    }
  }, [walletAddress]);

  // ✅ Start Mining
  const startMining = async () => {
    try {
      setLoading(true);
      const contract = await getContract();
      if (!contract) return;

      const amount = ethers.parseUnits("10", 18);
      const tx = await contract.deposit(amount);
      await tx.wait();

      fetchBalances();
    } catch (error) {
      console.error("Deposit error:", error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Stop Mining
  const stopMining = async () => {
    try {
      setLoading(true);
      const contract = await getContract();
      if (!contract) return;

      const withdrawAmount = ethers.parseUnits(miningBalance, 18);
      if (withdrawAmount > 0n) {
        const tx = await contract.withdraw(withdrawAmount);
        await tx.wait();
      }

      fetchBalances();
    } catch (error) {
      console.error("Withdraw error:", error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Claim profit & log history
  const claimIncome = async () => {
    try {
      setLoading(true);
      const contract = await getContract();
      if (!contract) return;

      const claimAmount = profit;
      if (parseFloat(claimAmount) <= 0) return;

      const tx = await contract.claimProfit();
      await tx.wait();

      const timestamp = new Date().toLocaleString();
      setHistory((prev) => [...prev, { amount: claimAmount, time: timestamp }]);

      fetchBalances();
    } catch (error) {
      console.error("Claim error:", error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ useEffect now safe with fetchBalances dependency
  useEffect(() => {
    if (walletAddress) {
      fetchBalances();
      const interval = setInterval(fetchBalances, 10000);
      return () => clearInterval(interval);
    }
  }, [walletAddress, fetchBalances]);

  return (
    <div className="bg-gray-900 text-white p-6 rounded-2xl shadow-lg mt-4">
      <h2 className="text-2xl font-bold mb-4">⚡ Mining Panel</h2>
      <p><strong>Wallet Balance:</strong> {walletBalance} USDT</p>
      <p><strong>Mining Balance:</strong> {miningBalance} USDT</p>
      <p><strong>Income generated:</strong> {profit} USDT</p>

      <div className="flex space-x-3 mt-4">
        <button
          onClick={startMining}
          disabled={loading || parseFloat(walletBalance) < 10}
          className={`px-4 py-2 rounded-lg ${
            parseFloat(walletBalance) < 10
              ? "bg-gray-600 cursor-not-allowed"
              : "bg-green-600 hover:bg-green-700"
          }`}
        >
          Start Mining
        </button>

        <button
          onClick={stopMining}
          disabled={loading || parseFloat(miningBalance) <= 0}
          className={`px-4 py-2 rounded-lg ${
            parseFloat(miningBalance) <= 0
              ? "bg-gray-600 cursor-not-allowed"
              : "bg-red-600 hover:bg-red-700"
          }`}
        >
          Stop Mining
        </button>

        <button
          onClick={claimIncome}
          disabled={loading || parseFloat(profit) <= 0}
          className={`px-4 py-2 rounded-lg ${
            parseFloat(profit) <= 0
              ? "bg-gray-600 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          Withdraw
        </button>
      </div>

      {parseFloat(walletBalance) < 10 && (
        <p className="text-red-400 mt-2">⚠️ You need at least 10 USDT to start mining.</p>
      )}

      <div className="mt-6">
        <h3 className="text-xl font-semibold mb-2">📜 Claimed Income History</h3>
        {history.length === 0 ? (
          <p className="text-gray-400">No claims yet.</p>
        ) : (
          <ul className="space-y-2">
            {history.map((entry, index) => (
              <li key={index} className="bg-gray-800 p-2 rounded-lg">
                <span className="text-green-400">+{entry.amount} USDT</span> 
                <span className="text-gray-400 ml-2">({entry.time})</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default MiningPanel;
