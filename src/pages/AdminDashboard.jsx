import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { CONTRACT_ADDRESS, ADMIN_ADDRESS } from "../config";
import abi from "../contract/USDTMining50.json";

export default function AdminDashboard() {
  const [account, setAccount] = useState(null);
  const [profit, setProfit] = useState("0");
  const [isAdmin, setIsAdmin] = useState(false);

  async function connectWallet() {
    if (window.ethereum) {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const addr = await signer.getAddress();
      setAccount(addr);
      if (addr.toLowerCase() === ADMIN_ADDRESS.toLowerCase()) {
        setIsAdmin(true);
      }
    }
  }

  async function loadProfit() {
    if (!account || !isAdmin) return;
    const provider = new ethers.BrowserProvider(window.ethereum);
    const contract = new ethers.Contract(CONTRACT_ADDRESS, abi, provider);
    const profitValue = await contract.getAdminProfit();
    setProfit(ethers.formatUnits(profitValue, 6));
  }

  async function withdraw() {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const contract = new ethers.Contract(CONTRACT_ADDRESS, abi, signer);
    const tx = await contract.withdrawAdminProfit();
    await tx.wait();
    loadProfit();
  }

  useEffect(() => {
    if (account && isAdmin) loadProfit();
  }, [account, isAdmin]);

  return (
    <div className="p-8">
      <h2 className="text-xl font-bold mb-4">Admin Dashboard</h2>
      {account ? (
        isAdmin ? (
          <div>
            <p><strong>Admin Wallet:</strong> {account}</p>
            <p><strong>Admin Profit (40%):</strong> {profit} USDT</p>
            <button onClick={withdraw} className="bg-red-600 px-4 py-2 text-white rounded mt-2">
              Withdraw
            </button>
          </div>
        ) : (
          <p className="text-red-500">Access denied: Not an admin</p>
        )
      ) : (
        <button onClick={connectWallet} className="bg-blue-600 px-4 py-2 text-white rounded">
          Connect Wallet
        </button>
      )}
    </div>
  );
}
