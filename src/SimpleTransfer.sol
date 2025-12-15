// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract SimpleTransfer {
    string public tokenName = "SimpleToken";
    string public tokenSymbol = "STK";
    
    mapping(address => uint256) public balances;
    
    event Transfer(address indexed from, address indexed to, uint256 amount);
    
    constructor() {
        balances[msg.sender] = 1000 * 10**18;
    }
    
    function transfer(address to, uint256 amount) public returns (bool) {
        require(balances[msg.sender] >= amount, "Insufficient tokens");
        require(to != address(0), "Invalid recipient address");
        
        balances[msg.sender] -= amount;
        balances[to] += amount;
        
        emit Transfer(msg.sender, to, amount);
        return true;
    }
    
    function balanceOf(address account) public view returns (uint256) {
        return balances[account];
    }
    
    function getTokenInfo() public view returns (string memory, string memory) {
        return (tokenName, tokenSymbol);
    }
}