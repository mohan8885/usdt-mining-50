import React, { useEffect, useState } from "react";
import { Contract, formatUnits, getDefaultProvider } from "ethers";
import USDT_ABI from "../abi/USDT.json";

export default function Wallet({ setWalletAddress, setUsdtBalance }) {
  const [walletAddress, setAddress] = useState("");
  const [provider, setProvider] = useState(null);

  useEffect(() => {
    if (window.ethereum) {
      const provider = getDefaultProvider("goerli"); // or mainnet / bsc
      setProvider(provider);
    }
  }, []);

  const connectWallet = async () => {
    if (!window.ethereum) return alert("Install MetaMask!");
    const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
    setAddress(accounts[0]);
    setWalletAddress(accounts[0]);

    const contract = new Contract(
      "0x22FC4171aef90D0A3A78D29Ff99DA0155CCc2130",
      USDT_ABI,
      provider
    );
    const balance = await contract.balanceOf(accounts[0]);
    setUsdtBalance(parseFloat(formatUnits(balance, 18)));
  };

  return (
    <div className="panel">
      <div className="info">
        <span className="label">Connected Wallet:</span>
        {walletAddress || "Not connected"}
      </div>
      <button onClick={connectWallet}>Reconnect Wallet</button>
    </div>
  );
}
