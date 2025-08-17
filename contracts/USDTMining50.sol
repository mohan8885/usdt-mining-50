// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IERC20 {
    function totalSupply() external view returns (uint256);
    function balanceOf(address account) external view returns (uint256);
    function transfer(address to, uint256 amount) external returns (bool);
    function allowance(address owner, address spender) external view returns (uint256);
    function approve(address spender, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    event Transfer(address indexed from, address indexed to, uint256 value);
    event Approval(address indexed owner, address indexed spender, uint256 value);
}

contract USDTMining50 is IERC20 {
    string public name = "USDTMining50";
    string public symbol = "USDTM50";
    uint8 public decimals = 18;
    uint256 private _totalSupply;
    address public owner;

    mapping(address => uint256) private _balances;
    mapping(address => mapping(address => uint256)) private _allowances;

    // Mining balances and profit tracking
    mapping(address => uint256) public miningBalance;
    mapping(address => uint256) public claimedProfit;
    uint256 public profitPercent = 50; // 50% profit calculation

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    // ERC20 Functions
    function totalSupply() external view override returns (uint256) {
        return _totalSupply;
    }

    function balanceOf(address account) external view override returns (uint256) {
        return _balances[account];
    }

    function transfer(address to, uint256 amount) external override returns (bool) {
        require(_balances[msg.sender] >= amount, "Insufficient balance");
        _balances[msg.sender] -= amount;
        _balances[to] += amount;
        emit Transfer(msg.sender, to, amount);
        return true;
    }

    function allowance(address owner_, address spender) external view override returns (uint256) {
        return _allowances[owner_][spender];
    }

    function approve(address spender, uint256 amount) external override returns (bool) {
        _allowances[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) external override returns (bool) {
        require(_balances[from] >= amount, "Insufficient balance");
        require(_allowances[from][msg.sender] >= amount, "Allowance exceeded");
        _balances[from] -= amount;
        _balances[to] += amount;
        _allowances[from][msg.sender] -= amount;
        emit Transfer(from, to, amount);
        return true;
    }

    // ----------------------------
    // Mining / Deposit / Withdrawal
    // ----------------------------

    function deposit(uint256 amount) external {
        require(amount >= 10 * (10 ** decimals), "Minimum deposit 10 USDTM50");
        _balances[msg.sender] += amount;
        miningBalance[msg.sender] += amount;
        _totalSupply += amount;
        emit Transfer(address(0), msg.sender, amount);
    }

    function calculateProfit(address user) public view returns (uint256) {
        uint256 profit = (miningBalance[user] * profitPercent) / 100;
        return profit - claimedProfit[user];
    }

    function claimProfit() external {
        uint256 profit = calculateProfit(msg.sender);
        require(profit > 0, "No profit available");
        claimedProfit[msg.sender] += profit;
        _balances[msg.sender] += profit;
        _totalSupply += profit;
        emit Transfer(address(0), msg.sender, profit);
    }

    function withdraw(uint256 amount) external {
        require(_balances[msg.sender] >= amount, "Insufficient balance");
        _balances[msg.sender] -= amount;
        payable(msg.sender).transfer(amount); // Send actual BNB/USDT if using wrapped tokens
        emit Transfer(msg.sender, address(0), amount);
    }

    // Admin can withdraw contract BNB/USDT
    function adminWithdraw(uint256 amount) external onlyOwner {
        payable(owner).transfer(amount);
    }

    // Allow contract to receive BNB
    receive() external payable {}
}
