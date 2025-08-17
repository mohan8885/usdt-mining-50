import React from "react";

const Navbar = ({ connectWallet, account }) => {
  return (
    <nav className="navbar">
      <div className="logo">USDT Mining DApp</div>
      <div>
        {account ? (
          <span className="account">Wallet: {account}</span>
        ) : (
          <button className="btn btn-primary" onClick={connectWallet}>
            Connect MetaMask
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
