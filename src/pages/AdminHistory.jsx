import { useState, useEffect } from "react";
import { ethers } from "ethers";
import { CONTRACT_ADDRESS, ADMIN_ADDRESS } from "../config";
import abi from "../contract/USDTMining50.json";

export default function AdminHistory() {
  const [account, setAccount] = useState(null);
  const [allHistory, setAllHistory] = useState([]);

  async function connectWallet() {
    if (window.ethereum) {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const addr = await signer.getAddress();
      setAccount(addr);

      if (addr.toLowerCase() !== ADMIN_ADDRESS.toLowerCase()) {
        alert("Access denied! Admin only.");
        return;
      }

      const contract = new ethers.Contract(CONTRACT_ADDRESS, abi, provider);

      const deposits = await contract.queryFilter(contract.filters.Deposit());
      const withdrawals = await contract.queryFilter(contract.filters.Withdraw());

      const allTx = await Promise.all(
        [...deposits, ...withdrawals].map(async (e) => {
          const block = await provider.getBlock(e.blockNumber);

          // Example: fixed component profit = 50%
          const profitPercent = e.event === "Withdraw" ? "50%" : "-";

          return {
            type: e.event,
            user: e.args[0],
            amount: ethers.formatUnits(e.args[1], 6),
            txHash: e.transactionHash,
            blockNumber: e.blockNumber,
            timestamp: new Date(block.timestamp * 1000).toLocaleString(),
            profitPercent,
          };
        })
      );

      allTx.sort((a, b) => (a.blockNumber > b.blockNumber ? -1 : 1));
      setAllHistory(allTx);
    }
  }

  // 🔹 Export to CSV
  function exportCSV() {
    const header = ["User", "Type", "Amount (USDT)", "Profit %", "Date & Time", "Tx Hash"];
    const rows = allHistory.map((tx) => [
      tx.user,
      tx.type,
      tx.amount,
      tx.profitPercent,
      tx.timestamp,
      tx.txHash
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [header, ...rows].map((e) => e.join(",")).join("\n");

    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", "admin_history.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div className="p-8">
      <h2 className="text-xl font-bold mb-4">Admin Transaction History</h2>
      {account ? (
        <>
          <button
            onClick={exportCSV}
            className="mb-4 bg-green-600 px-4 py-2 text-white rounded"
          >
            Export CSV
          </button>
          <table className="w-full border">
            <thead>
              <tr className="bg-gray-200">
                <th className="p-2 text-left">User</th>
                <th className="p-2 text-left">Type</th>
                <th className="p-2 text-left">Amount (USDT)</th>
                <th className="p-2 text-left">Profit %</th>
                <th className="p-2 text-left">Date & Time</th>
                <th className="p-2 text-left">Tx Hash</th>
              </tr>
            </thead>
            <tbody>
              {allHistory.map((tx, idx) => (
                <tr key={idx} className="border-b">
                  <td className="p-2">{tx.user}</td>
                  <td className="p-2">{tx.type}</td>
                  <td className="p-2">{tx.amount}</td>
                  <td className="p-2">{tx.profitPercent}</td>
                  <td className="p-2">{tx.timestamp}</td>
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
        </>
      ) : (
        <button
          onClick={connectWallet}
          className="bg-blue-600 px-4 py-2 text-white rounded"
        >
          Connect Wallet
        </button>
      )}
    </div>
  );
}
