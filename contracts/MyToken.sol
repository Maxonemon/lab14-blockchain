// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "./MyTokenBase.sol";

/// @dev Concrete token: 1% transfer fee, owner-controlled emergency pause.
/// @dev Pause is applied here (override) rather than in `MyTokenBase` so the base stays
///     free of access-control and pause state, and the same abstract layer can be reused
///     or unit-tested without owner wiring.
contract MyToken is MyTokenBase {
    string public name;
    string public symbol;
    address public override owner;
    bool public override paused;

    error NotOwner();
    error EnforcedPause();
    error ExpectedPause();

    constructor(string memory _name, string memory _symbol, uint256 initialSupply) {
        name = _name;
        symbol = _symbol;
        owner = msg.sender;
        balances[msg.sender] = initialSupply;
    }

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    modifier whenNotPaused() {
        if (paused) revert EnforcedPause();
        _;
    }

    modifier whenPaused() {
        if (!paused) revert ExpectedPause();
        _;
    }

    function _calculateFee(uint256 amount) internal pure override returns (uint256) {
        if (amount == 0) return 0;
        return (amount * 1) / 100;
    }

    function transfer(
        address to,
        uint256 amount
    ) public override whenNotPaused {
        super.transfer(to, amount);
    }

    function transferFrom(
        address from,
        address to,
        uint256 amount
    ) public override whenNotPaused {
        super.transferFrom(from, to, amount);
    }

    function pause() public onlyOwner {
        if (paused) return;
        paused = true;
        emit Paused(msg.sender);
    }

    function unpause() public onlyOwner whenPaused {
        paused = false;
        emit Unpaused(msg.sender);
    }
}
