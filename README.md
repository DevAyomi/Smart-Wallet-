# Smart Wallet Contract

A secure, multi-signature smart wallet contract built on Ethereum that provides owner management, guardian-based recovery, and delegated spending capabilities.

## Overview

The Smart Wallet contract is a Solidity-based wallet solution that enhances security through a guardian system and allows for flexible fund management. It supports owner recovery, spending allowances, and generic transaction execution with arbitrary payloads.

## Features

- **Owner Management**: Single owner control with the ability to transfer ownership
- **Guardian System**: Multi-signature recovery mechanism requiring 3 guardian confirmations to change ownership
- **Allowance System**: Delegate spending permissions to other addresses with specific allowance amounts
- **Generic Transfers**: Execute transactions with arbitrary payloads to interact with other contracts
- **ETH Reception**: Receive and store Ether in the wallet

## Contract Structure

### State Variables

- `owner`: The current owner of the wallet (payable address)
- `nextOwner`: Proposed new owner address (payable address)
- `guardianResetCount`: Number of guardians who have voted for the current `nextOwner`
- `confirmationsFromGuarddiansForReset`: Constant value (3) - required guardian confirmations for ownership transfer
- `allowance`: Mapping of addresses to their spending allowance amounts
- `isAllowedToSend`: Mapping indicating if an address has permission to send funds
- `guardians`: Mapping of addresses to their guardian status
- `nextOwnwerGuardianVotedBool`: Mapping tracking which guardians have voted for which proposed owner

## Functions

### Constructor

```solidity
constructor()
```

- Initializes the contract with `msg.sender` as the owner

### Owner Functions

#### `setGuardian(address _guardian, bool _isGuardian)`
- **Access**: Owner only
- **Description**: Sets or removes a guardian address
- **Parameters**:
  - `_guardian`: Address to set as guardian
  - `_isGuardian`: `true` to add, `false` to remove

#### `setAllowance(address _for, uint _amount)`
- **Access**: Owner only
- **Description**: Sets spending allowance for a delegated address
- **Parameters**:
  - `_for`: Address to grant allowance to
  - `_amount`: Maximum amount the address can spend
- **Note**: Setting `_amount` to 0 revokes the spending permission

#### `transfer(address payable _to, uint _amount, bytes memory _payload)`
- **Access**: Owner or addresses with allowance
- **Description**: Transfers funds and optionally executes a contract call
- **Parameters**:
  - `_to`: Recipient address
  - `_amount`: Amount of Ether to send (in wei)
  - `_payload`: Optional calldata for contract interactions
- **Returns**: Return data from the external call
- **Behavior**:
  - Owner can transfer unlimited amounts
  - Delegated addresses can only transfer up to their allowance
  - Automatically deducts from allowance for non-owner senders

### Guardian Functions

#### `proposeNewOwner(address payable _newOwner)`
- **Access**: Guardians only
- **Description**: Proposes a new owner and votes for ownership transfer
- **Parameters**:
  - `_newOwner`: Address of the proposed new owner
- **Behavior**:
  - Requires guardian status
  - Each guardian can only vote once per proposed owner
  - If a new owner is proposed, the vote count resets
  - When 3 guardians vote for the same owner, ownership is transferred automatically

### Fallback Function

#### `receive() external payable`
- Allows the contract to receive Ether through direct transfers

## Usage Examples

### Setting Up Guardians

```solidity
// Owner adds guardians
smartWallet.setGuardian(guardianAddress1, true);
smartWallet.setGuardian(guardianAddress2, true);
smartWallet.setGuardian(guardianAddress3, true);
```

### Granting Spending Allowance

```solidity
// Owner grants allowance to a delegated address
smartWallet.setAllowance(delegatedAddress, 1 ether);
```

### Making a Transfer

```solidity
// Owner transfer (unlimited)
smartWallet.transfer(recipient, 1 ether, "");

// Delegated address transfer (limited by allowance)
smartWallet.transfer(recipient, 0.5 ether, "");
```

### Recovery Process

```solidity
// Guardian 1 proposes new owner
smartWallet.proposeNewOwner(newOwnerAddress);

// Guardian 2 votes for the same owner
smartWallet.proposeNewOwner(newOwnerAddress);

// Guardian 3 votes - ownership transfers automatically
smartWallet.proposeNewOwner(newOwnerAddress);
```

## Security Considerations

⚠️ **Important Security Notes:**

1. **Guardian Trust**: Guardians have significant power - only add trusted addresses as guardians
2. **Owner Security**: Protect the owner's private key - loss means relying on guardian recovery
3. **Reentrancy**: Consider additional protection for production use
4. **Allowance Management**: Regularly review and revoke allowances when no longer needed
5. **Recovery Threshold**: The 3 guardian requirement is hardcoded - ensure you have enough guardians
6. **Testing**: Thoroughly test all scenarios before deploying with real funds

## Development Setup

This project uses [Hardhat](https://hardhat.org/) as the development environment.

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Compile the contracts:
```bash
npm run compile
```

3. Run tests:
```bash
npm run test
```

4. Start a local Hardhat node:
```bash
npm run node
```

5. Deploy to local network:
```bash
npm run deploy
```

### Project Structure

```
smart-wallet/
├── contracts/          # Smart contract source files
│   └── SmartWallet.sol
├── scripts/            # Deployment and utility scripts
│   └── deploy.js
├── test/              # Test files
│   └── SmartWallet.test.js
├── hardhat.config.js  # Hardhat configuration
└── package.json       # Project dependencies
```

## Deployment

### Prerequisites

- Solidity compiler version 0.8.30
- Ethereum-compatible network (Ethereum, Polygon, etc.)
- Deployment wallet with sufficient ETH for gas

### Deployment Steps

1. Configure your network in `hardhat.config.js` (add your RPC URL and private key)
2. Compile the contract:
```bash
npm run compile
```
3. Deploy the contract:
```bash
npm run deploy -- --network <network-name>
```
4. The deployer becomes the initial owner
5. Set up guardians using `setGuardian()`
6. Fund the wallet by sending ETH to the contract address

## License

MIT License - See the SPDX-License-Identifier in the contract file.

## Version

- Solidity: 0.8.30
- Contract: SmartWallet v1.0

## Author

Smart Wallet Contract - Multi-signature wallet with guardian-based recovery

