import { network } from "hardhat";

const TOKEN_NAME = "Lab 14 Token";
const TOKEN_SYMBOL = "L14";
/** 1_000_000 * 1e18 — 18-decimal “whole token” supply */
const INITIAL_SUPPLY = 1_000_000n * 10n ** 18n;

/** Uses the network from the CLI, e.g. `hardhat run … --network sepolia` */
const { viem } = await network.getOrCreate({ chainType: "l1" });

const token = await viem.deployContract("MyToken", [TOKEN_NAME, TOKEN_SYMBOL, INITIAL_SUPPLY]);
const address = token.address;
console.log("MyToken deployed to:", address);
console.log();
console.log(
  "Verify on Sepolia (set ETHERSCAN_API_KEY: npx hardhat vars set ETHERSCAN_API_KEY):",
);
console.log(
  `npx hardhat verify --network sepolia ${address} "${TOKEN_NAME}" "${TOKEN_SYMBOL}" ${INITIAL_SUPPLY.toString()}`,
);
