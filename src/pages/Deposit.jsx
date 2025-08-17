import { useState } from "react";
import { ethers } from "ethers";
import { CONTRACT_ADDRESS } from "../config";
import abi from "../contract/USDTMining50.json";

export default function Deposit() {
  const [account, setAccount] = useState(null);
  const [amount, setAmount] = useState("");

  async function connectWallet() {
    if (window.ethereum) {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      setAccount(await signer.getAddress());
    }
  }

  async function depositUSDT() {
    if (!amount) return alert("Enter amount");

    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const contract = new ethers.Contract(CONTRACT_ADDRESS, abi, signer);

    // convert USDT amount to 6 decimals
    const value = ethers.parseUnits(amount, 6);

    // approve and deposit (2 transactions)
    const usdt = new ethers.Contract(
      await contract.usdtToken(),
      [
        "function approve(address spender, uint256 amount) public returns (bool)"
      ],
      signer
    );
    await usdt.approve(CONTRACT_ADDRESS, value);

    const tx = await contract.deposit(value);
    await tx.wait();
    alert("Deposit successful!");
  }

  return (
    <div className="p-8">
      <h2 className="text-xl font-bold mb-4">Deposit USDT</h2>
      {account ? (
        <div>
          <p><strong>Wallet:</strong> {account}</p>
          <input
            type="number"
            placeholder="Amount (min 10 USDT)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="border p-2 rounded mr-2"
          />
          <button onClick={depositUSDT} className="bg-green-600 px-4 py-2 text-white rounded">
            Deposit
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
