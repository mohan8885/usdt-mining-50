import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { CONTRACT_ADDRESS } from "../config";
import abi from "../contract/USDTMining50.json";

export default function History() {
  const [account, setAccount] = useState(null);
  const [history, setHistory] = useState([]);

  async function connectWallet() {
    if (window.ethereum) {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const addr = await signer.getAddress();
      setAccount(addr);

      const contract = new ethers.Contract(CONTRACT_ADDRESS, abi, provider);

      // Fetch events
      const depositFilter = contract.filters.Deposit(addr);
      const withdrawFilter = contract.filters.Withdraw(addr);

      const deposits = await contract.queryFilter(depositFilter);
      const withdrawals = await contract.queryFilter(withdrawFilter);

      const allTx = [
        ...deposits.map(e => ({
          type: "Deposit",
          amount: ethers.formatUnits(e.args[1], 6),
          txHash: e.transactionHash
        })),
        ...withdrawals.map(e => ({
          type: "Withdraw",
          amount: ethers.formatUnits(e.args[1], 6),
          txHash: e.transactionHash
        }))
      ];

      // Sort by block number (latest first)
      allTx.sort((a, b) => (a.blockNumber > b.blockNumber ? -1 : 1));
      setHistory(allTx);
    }
  }

  return (
    <div className="p-8">
      <h2 className="text-xl font-bold mb-4">Transaction History</h2>
      {account ? (
        <table className="w-full border">
          <thead>
            <tr className="bg-gray-200">
              <th className="p-2 text-left">Type</th>
              <th className="p-2 text-left">Amount (USDT)</th>
              <th className="p-2 text-left">Tx Hash</th>
            </tr>
          </thead>
          <tbody>
            {history.map((tx, idx) => (
              <tr key={idx} className="border-b">
                <td className="p-2">{tx.type}</td>
                <td className="p-2">{tx.amount}</td>
                <td className="p-2">
                  <a
                    href={`https://etherscan.io/tx/${tx.txHash}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 underline"
                  >
                    View
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <button onClick={connectWallet} className="bg-blue-600 px-4 py-2 text-white rounded">
          Connect Wallet
        </button>
      )}
    </div>
  );
}
