import React, { useState } from "react";
import Wallet from "./components/Wallet";
import MiningPanel from "./components/MiningPanel";
import "./App.css";

function App() {
  const [walletAddress, setWalletAddress] = useState("");
  const [usdtBalance, setUsdtBalance] = useState(0);

  return (
    <div>
      <header>🚀 USDT Mining Dashboard</header>
      <Wallet setWalletAddress={setWalletAddress} setUsdtBalance={setUsdtBalance} />
      <MiningPanel walletAddress={walletAddress} usdtBalance={usdtBalance} setUsdtBalance={setUsdtBalance} />
    </div>
  );
}

export default App;
