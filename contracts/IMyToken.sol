// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @dev Full token surface: transfers, approvals, and emergency pause.
interface IMyToken {
    event Transfer(address indexed from, address indexed to, uint256 amount);
    event Approval(
        address indexed owner,
        address indexed spender,
        uint256 amount
    );
    event Paused(address indexed by);
    event Unpaused(address indexed by);

    function transfer(address to, uint256 amount) external;
    function getBalance(address user) external view returns (uint256);
    function approve(address spender, uint256 amount) external;
    function allowance(address owner, address spender) external view returns (uint256);
    function transferFrom(address from, address to, uint256 amount) external;

    function owner() external view returns (address);
    function paused() external view returns (bool);
    function pause() external;
    function unpause() external;
}
