# Lab 14 — MyToken (Sepolia)

| Deliverable | Value |
|-------------|--------|
| **Token** | `Lab 14 Token` (`L14`) |
| **Contract (Sepolia)** | _Deploy and paste your address here_ |
| **DApp (live URL)** | _Vercel / Netlify / GitHub Pages_ |

## What this repo is

- **Hardhat 3** + **viem** toolbox: compile, deploy, and verify a small ERC-20–style token with **1% fee** (burned on transfer), **allowances** (`approve` / `transferFrom`), and **owner-only pause** for transfers.
- **Frontend** (`frontend/`): plain HTML + **ethers.js v6** (MetaMask, Sepolia, balance, transfer, approve, `transferFrom`, owner pause / unpause, friendly error text for `EnforcedPause` and custom errors).

## Secrets (not committed)

Set Hardhat’s encrypted keystore (no `.env` in the repo):

```bash
npx hardhat vars set SEPOLIA_RPC_URL
npx hardhat vars set SEPOLIA_PRIVATE_KEY
npx hardhat vars set ETHERSCAN_API_KEY
```

Get the RPC from [Alchemy](https://www.alchemy.com/) or [Infura](https://app.infura.io), Sepolia ETH from a [faucet](https://sepoliafaucet.com), and an Etherscan API key at [etherscan.io](https://etherscan.io) for verification.

## Commands

```bash
npm run compile
npm run deploy:sepolia
```

After `compile`, keep `frontend/abi.json` in sync (if you change the contract):

```bash
npm run copy-abi
```

### Verify on Etherscan (Sepolia)

After deployment:

```text
npx hardhat verify --network sepolia <CONTRACT> "Lab 14 Token" "L14" 1000000000000000000000000
```

(Constructor args: name, symbol, initial supply = 1,000,000 × 10¹⁸.)

## Pause design (override in `MyToken` vs. changing `MyTokenBase`)

**Choice:** `whenNotPause` is applied in **`MyToken` only**, by **overriding** `transfer` and `transferFrom` and calling `super`, while `MyTokenBase` holds shared math and approvals.

**Reason:** The abstract layer stays free of `owner` / `paused` and stays easy to test or reuse. Access control and pausing are policies of the *concrete* token, not of generic transfer/allowance mechanics.

## Frontend

Serve `frontend` over **HTTP** (so `import` and `abi.json` load correctly), for example:

```bash
npx --yes serve frontend -l 3000
```

Point MetaMask to **Sepolia**, paste your **deployed contract address** into the field, then connect. Use **1e18**-style amounts in the forms (e.g. `10` = 10 whole tokens with 18 decimals).

## DApp URL

Build the `frontend` folder to any static host (drag-and-drop on Netlify, or GitHub Pages with `frontend` as root). Add the public URL in the table at the top when done.
