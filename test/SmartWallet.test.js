const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("SmartWallet", function () {
  let smartWallet;
  let owner;
  let guardian1, guardian2, guardian3;
  let recipient;
  let addr1;

  beforeEach(async function () {
    [owner, guardian1, guardian2, guardian3, recipient, addr1] = await ethers.getSigners();

    const SmartWallet = await ethers.getContractFactory("SmartWallet");
    smartWallet = await SmartWallet.deploy();
    await smartWallet.waitForDeployment();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await smartWallet.owner()).to.equal(owner.address);
    });
  });

  describe("Guardian Management", function () {
    it("Should allow owner to set guardians", async function () {
      await smartWallet.setGuardian(guardian1.address, true);
      expect(await smartWallet.guardians(guardian1.address)).to.equal(true);
    });

    it("Should revert if non-owner tries to set guardian", async function () {
      await expect(
        smartWallet.connect(addr1).setGuardian(guardian1.address, true)
      ).to.be.revertedWith("You are not the owner, Aborting");
    });
  });

  describe("Allowance Management", function () {
    it("Should allow owner to set allowance", async function () {
      const amount = ethers.parseEther("1");
      await smartWallet.setAllowance(addr1.address, amount);
      expect(await smartWallet.allowance(addr1.address)).to.equal(amount);
      expect(await smartWallet.isAllowedToSend(addr1.address)).to.equal(true);
    });

    it("Should revoke allowance when set to 0", async function () {
      const amount = ethers.parseEther("1");
      await smartWallet.setAllowance(addr1.address, amount);
      await smartWallet.setAllowance(addr1.address, 0);
      expect(await smartWallet.isAllowedToSend(addr1.address)).to.equal(false);
    });
  });

  describe("Transfers", function () {
    it("Should allow owner to transfer funds", async function () {
      const amount = ethers.parseEther("1");
      await owner.sendTransaction({
        to: await smartWallet.getAddress(),
        value: amount,
      });

      const recipientBalanceBefore = await ethers.provider.getBalance(recipient.address);
      await smartWallet.transfer(recipient.address, amount, "0x");
      const recipientBalanceAfter = await ethers.provider.getBalance(recipient.address);

      expect(recipientBalanceAfter - recipientBalanceBefore).to.equal(amount);
    });

    it("Should allow delegated address to transfer within allowance", async function () {
      const amount = ethers.parseEther("1");
      await owner.sendTransaction({
        to: await smartWallet.getAddress(),
        value: amount,
      });

      await smartWallet.setAllowance(addr1.address, amount);

      const recipientBalanceBefore = await ethers.provider.getBalance(recipient.address);
      await smartWallet.connect(addr1).transfer(recipient.address, amount, "0x");
      const recipientBalanceAfter = await ethers.provider.getBalance(recipient.address);

      expect(recipientBalanceAfter - recipientBalanceBefore).to.equal(amount);
      expect(await smartWallet.allowance(addr1.address)).to.equal(0);
    });
  });

  describe("Owner Recovery", function () {
    beforeEach(async function () {
      await smartWallet.setGuardian(guardian1.address, true);
      await smartWallet.setGuardian(guardian2.address, true);
      await smartWallet.setGuardian(guardian3.address, true);
    });

    it("Should transfer ownership after 3 guardian confirmations", async function () {
      const newOwner = addr1.address;
      
      await smartWallet.connect(guardian1).proposeNewOwner(newOwner);
      await smartWallet.connect(guardian2).proposeNewOwner(newOwner);
      await smartWallet.connect(guardian3).proposeNewOwner(newOwner);

      expect(await smartWallet.owner()).to.equal(newOwner);
    });
  });
});

