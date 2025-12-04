// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title CourseToken
 * @author Divyansh Pramanick
 * @notice A simple ERC20 token with a faucet feature
 */
contract CourseToken is ERC20, Ownable {
    uint256 public constant MAX_SUPPLY = 1_000_000 * 10**18;
    uint256 public constant FAUCET_AMOUNT = 100 * 10**18;
    uint256 public constant FAUCET_COOLDOWN = 2 minutes; // 2 minute cooldown between faucet calls

    // Track when each address last used the faucet
    mapping(address => uint256) public lastFaucetTime;

    constructor() ERC20("CourseToken", "CRS") Ownable(msg.sender) {
        // Mint 10,000 tokens to the deployer
        _mint(msg.sender, 10000 * 10**18);
    }

    /**
     * @notice Anyone can call this to get 100 CRS tokens
     * @dev Enforces a cooldown period to prevent spam
     */
    function faucet() external {
        // Check if cooldown period has passed (or if first time using faucet)
        if (lastFaucetTime[msg.sender] > 0) {
            require(
                block.timestamp >= lastFaucetTime[msg.sender] + FAUCET_COOLDOWN,
                "Faucet: cooldown not passed"
            );
        }
        
        require(totalSupply() + FAUCET_AMOUNT <= MAX_SUPPLY, "Max supply reached");
        
        // Update last faucet time for this address
        lastFaucetTime[msg.sender] = block.timestamp;
        _mint(msg.sender, FAUCET_AMOUNT);
    }

    /**
     * @notice Owner can mint tokens to any address
     * @param to Address to send tokens to
     * @param amount Amount of tokens to mint
     */
    function mint(address to, uint256 amount) external onlyOwner {
        require(totalSupply() + amount <= MAX_SUPPLY, "Max supply reached");
        _mint(to, amount);
    }
}

