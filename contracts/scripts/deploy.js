const hre = require("hardhat");

async function main() {
  console.log("Deploying BatchDistributor contract...");

  // Get the contract factory
  const BatchDistributor = await hre.ethers.getContractFactory("BatchDistributor");
  
  // Deploy the contract
  const batchDistributor = await BatchDistributor.deploy();
  
  await batchDistributor.waitForDeployment();
  
  const address = await batchDistributor.getAddress();

  console.log("BatchDistributor deployed to:", address);
  console.log("\nSave this address in your .env file:");
  console.log(`CONTRACT_ADDRESS=${address}`);
  
  // Wait for block confirmations
  console.log("\nWaiting for block confirmations...");
  await batchDistributor.deploymentTransaction().wait(5);
  
  console.log("\nVerifying contract on Etherscan...");
  try {
    await hre.run("verify:verify", {
      address: address,
      constructorArguments: [],
    });
    console.log("Contract verified successfully!");
  } catch (error) {
    console.log("Verification failed:", error.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
