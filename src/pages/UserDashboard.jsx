import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { CONTRACT_ADDRESS } from "../config";
import abi from "../contract/USDTMining50.json";

export default function UserDashboard() {
  const [account, setAccount] = useState(null);
  const [profit, setProfit] = useState("0");

  async function connectWallet() {
    if (window.ethereum) {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      setAccount(await signer.getAddress());
    }
  }

  async function loadProfit() {
    if (!account) return;
    const provider = new ethers.BrowserProvider(window.ethereum);
    const contract = new ethers.Contract(CONTRACT_ADDRESS, abi, provider);
    const profitValue = await contract.getUserProfit(account);
    setProfit(ethers.formatUnits(profitValue, 6)); // USDT = 6 decimals
  }

  async function withdraw() {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const contract = new ethers.Contract(CONTRACT_ADDRESS, abi, signer);
    const tx = await contract.withdrawUserProfit();
    await tx.wait();
    loadProfit();
  }

  useEffect(() => {
    if (account) loadProfit();
  }, [account]);

  return (
    <div className="p-8">
      <h2 className="text-xl font-bold mb-4">User Dashboard</h2>
      {account ? (
        <div>
          <p><strong>Wallet:</strong> {account}</p>
          <p><strong>Daily Profit (10%):</strong> {profit} USDT</p>
          <button onClick={withdraw} className="bg-green-600 px-4 py-2 text-white rounded mt-2">
            Withdraw
          </button>
        </div>
      ) : (
        <button onClick={connectWallet} className="bg-blue-600 px-4 py-2 text-white rounded">
          Connect Wallet
        </button>
      )}
    </div>
  );
}
