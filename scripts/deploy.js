const hre = require("hardhat");

async function main() {
  const [deployer] = await hre.ethers.getSigners();

  console.log("Deploying contracts with account:", deployer.address);
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", hre.ethers.formatEther(balance), "ETH");

  const CourseToken = await hre.ethers.getContractFactory("CourseToken");
  
  // Deploy and capture transaction
  console.log("\nDeploying CourseToken...");
  const courseToken = await CourseToken.deploy();
  const deployTx = courseToken.deploymentTransaction();
  const txHash = deployTx ? deployTx.hash : null;
  
  console.log("Waiting for deployment to be mined...");
  await courseToken.waitForDeployment();

  const address = await courseToken.getAddress();
  
  console.log("\n=== Deployment Successful ===");
  console.log("Network:", hre.network.name);
  console.log("Contract Address:", address);
  
  if (txHash) {
    console.log("Transaction Hash:", txHash);
    
    // Generate Etherscan URLs
    if (hre.network.name === "sepolia") {
      const txUrl = `https://sepolia.etherscan.io/tx/${txHash}`;
      const contractUrl = `https://sepolia.etherscan.io/address/${address}`;
      
      console.log("\n📄 View Transaction on Sepolia Etherscan:");
      console.log(txUrl);
      console.log("\n📄 View Contract on Sepolia Etherscan:");
      console.log(contractUrl);
    } else if (hre.network.name === "localhost" || hre.network.name === "hardhat") {
      console.log("\n(Note: Local network - no Etherscan available)");
    }
  }

  // Save deployment info
  const fs = require("fs");
  const deploymentInfo = {
    network: hre.network.name,
    contractAddress: address,
    deployer: deployer.address,
    transactionHash: txHash || "N/A",
    timestamp: new Date().toISOString()
  };

  if (txHash && hre.network.name === "sepolia") {
    deploymentInfo.transactionUrl = `https://sepolia.etherscan.io/tx/${txHash}`;
    deploymentInfo.contractUrl = `https://sepolia.etherscan.io/address/${address}`;
  }

  fs.writeFileSync(
    "./deployment.json",
    JSON.stringify(deploymentInfo, null, 2)
  );
  console.log("\n✅ Deployment info saved to deployment.json");
  
  if (hre.network.name === "localhost" || hre.network.name === "hardhat") {
    console.log("\n💡 Update CONTRACT_ADDRESS in frontend/src/main.js with:", address);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

