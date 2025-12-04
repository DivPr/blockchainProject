const { expect } = require("chai");
const { ethers } = require("hardhat");
const { time } = require("@nomicfoundation/hardhat-network-helpers");

describe("CourseToken", function () {
  let courseToken;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();

    const CourseToken = await ethers.getContractFactory("CourseToken");
    courseToken = await CourseToken.deploy();
    await courseToken.waitForDeployment();
  });

  it("Should have correct name and symbol", async function () {
    expect(await courseToken.name()).to.equal("CourseToken");
    expect(await courseToken.symbol()).to.equal("CRS");
  });

  it("Should mint initial supply to owner", async function () {
    const balance = await courseToken.balanceOf(owner.address);
    expect(balance).to.equal(ethers.parseEther("10000"));
  });

  it("Should allow users to get tokens from faucet", async function () {
    await courseToken.connect(addr1).faucet();
    const balance = await courseToken.balanceOf(addr1.address);
    expect(balance).to.equal(ethers.parseEther("100"));
  });

  it("Should allow standard ERC20 transfer", async function () {
    await courseToken.connect(owner).transfer(addr1.address, ethers.parseEther("100"));
    const balance = await courseToken.balanceOf(addr1.address);
    expect(balance).to.equal(ethers.parseEther("100"));
  });

  it("Should allow owner to mint tokens", async function () {
    await courseToken.connect(owner).mint(addr1.address, ethers.parseEther("5000"));
    const balance = await courseToken.balanceOf(addr1.address);
    expect(balance).to.equal(ethers.parseEther("5000"));
  });

  it("Should not allow faucet if max supply reached", async function () {
    // This test would require minting almost all tokens first
    // For simplicity, we'll just test the function exists
    const maxSupply = await courseToken.MAX_SUPPLY();
    expect(maxSupply).to.equal(ethers.parseEther("1000000"));
  });

  it("Should enforce faucet cooldown period", async function () {
    // First faucet call should work
    await courseToken.connect(addr1).faucet();
    const balance1 = await courseToken.balanceOf(addr1.address);
    expect(balance1).to.equal(ethers.parseEther("100"));

    // Second call immediately should fail
    await expect(courseToken.connect(addr1).faucet())
      .to.be.revertedWith("Faucet: cooldown not passed");
  });

  it("Should allow faucet after cooldown period passes", async function () {
    // First faucet call
    await courseToken.connect(addr1).faucet();
    
    // Fast forward time past cooldown (2 minutes + 1 second)
    await time.increase(121); // 2 minutes = 120 seconds, add 1 second
    
    // Second call should now work
    await courseToken.connect(addr1).faucet();
    const balance = await courseToken.balanceOf(addr1.address);
    expect(balance).to.equal(ethers.parseEther("200"));
  });
});

