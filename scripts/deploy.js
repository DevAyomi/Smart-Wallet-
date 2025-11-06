const hre = require("hardhat");

async function main() {
  const SmartWallet = await hre.ethers.getContractFactory("SmartWallet");
  const smartWallet = await SmartWallet.deploy();

  await smartWallet.waitForDeployment();

  console.log("SmartWallet deployed to:", await smartWallet.getAddress());
  console.log("Owner:", await smartWallet.owner());
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

