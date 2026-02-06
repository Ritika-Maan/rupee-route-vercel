const hre = require("hardhat");

async function main() {
  console.log("Deploying BatchDistributor contract...");

  // Get the contract factory
  const BatchDistributor = await hre.ethers.getContractFactory("BatchDistributor");

  // Deploy the contract
  const batchDistributor = await BatchDistributor.deploy();

  await batchDistributor.deployed();

  console.log("✅ BatchDistributor deployed to:", batchDistributor.address);
  console.log("📝 Save this address to your frontend .env file!");
  console.log("");
  console.log("Contract Details:");
  console.log("- Network:", hre.network.name);
  console.log("- Chain ID:", (await hre.ethers.provider.getNetwork()).chainId);
  console.log("- Deployer:", (await hre.ethers.getSigners())[0].address);
  console.log("");
  console.log("Next steps:");
  console.log("1. Update frontend/.env with:");
  console.log(`   REACT_APP_CONTRACT_ADDRESS=${batchDistributor.address}`);
  console.log("2. Verify contract on Etherscan (if on testnet/mainnet):");
  console.log(`   npx hardhat verify --network ${hre.network.name} ${batchDistributor.address}`);
  console.log("");

  // Wait for a few block confirmations
  if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
    console.log("Waiting for block confirmations...");
    await batchDistributor.deployTransaction.wait(5);
    console.log("✅ Confirmed!");
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
