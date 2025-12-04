const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("Faucet Cooldown Verification", function () {
  let courseToken;
  let owner;
  let addr1;

  beforeEach(async function () {
    [owner, addr1] = await ethers.getSigners();

    const CourseToken = await ethers.getContractFactory("CourseToken");
    courseToken = await CourseToken.deploy();
    await courseToken.waitForDeployment();
  });

  it("Should allow first faucet call immediately", async function () {
    // Check initial balance is 0 (addr1 is not the owner/deployer)
    const initialBalance = await courseToken.balanceOf(addr1.address);
    expect(initialBalance).to.equal(0);
    
    // First call should work immediately
    await courseToken.connect(addr1).faucet();
    const balance = await courseToken.balanceOf(addr1.address);
    expect(balance).to.equal(ethers.parseEther("100"));
  });

  it("Should block second call immediately after first", async function () {
    // First call
    await courseToken.connect(addr1).faucet();
    
    // Second call immediately should fail
    await expect(courseToken.connect(addr1).faucet())
      .to.be.revertedWith("Faucet: cooldown not passed");
  });

  it("Should allow faucet after exactly 2 minutes", async function () {
    // First call
    await courseToken.connect(addr1).faucet();
    const balance1 = await courseToken.balanceOf(addr1.address);
    expect(balance1).to.equal(ethers.parseEther("100"));
    
    // Fast forward exactly 2 minutes (120 seconds)
    await time.increase(120);
    
    // Should work now
    await courseToken.connect(addr1).faucet();
    const balance2 = await courseToken.balanceOf(addr1.address);
    expect(balance2).to.equal(ethers.parseEther("200"));
  });

  it("Should show correct lastFaucetTime", async function () {
    const beforeTime = await time.latest();
    await courseToken.connect(addr1).faucet();
    const afterTime = await time.latest();
    
    const lastFaucetTime = await courseToken.lastFaucetTime(addr1.address);
    expect(Number(lastFaucetTime)).to.be.gte(beforeTime);
    expect(Number(lastFaucetTime)).to.be.lte(afterTime);
  });
});

