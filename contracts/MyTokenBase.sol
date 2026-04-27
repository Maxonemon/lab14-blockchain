// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "./IMyToken.sol";

/// @dev Shared transfer math, 1% fee (implemented in `MyToken`), and allowance logic.
/// @dev Pause is enforced in the concrete `MyToken` by overriding and using `whenNotPause`
///     so the base stay reusable and does not need to know about `owner` / `paused`.
abstract contract MyTokenBase is IMyToken {
    mapping(address => uint256) public balances;
    mapping(address => mapping(address => uint256)) public allowances;

    function getBalance(address user) public view override returns (uint256) {
        return balances[user];
    }

    function allowance(address owner, address spender) public view override returns (uint256) {
        return allowances[owner][spender];
    }

    function approve(address spender, uint256 amount) public virtual override {
        allowances[msg.sender][spender] = amount;
        emit Approval(msg.sender, spender, amount);
    }

    function _calculateFee(uint256 amount) internal view virtual returns (uint256);

    function _transfer(address from, address to, uint256 amount) internal virtual {
        uint256 fee = _calculateFee(amount);
        uint256 totalDeduct = amount + fee;
        require(balances[from] >= totalDeduct, "Insufficient balance");

        balances[from] -= totalDeduct;
        balances[to] += amount;
        emit Transfer(from, to, amount);
    }

    function transfer(address to, uint256 amount) public virtual override {
        _transfer(msg.sender, to, amount);
    }

    function transferFrom(address from, address to, uint256 amount) public virtual override {
        uint256 fee = _calculateFee(amount);
        uint256 totalDeduct = amount + fee;
        require(allowances[from][msg.sender] >= totalDeduct, "Insufficient allowance");
        require(balances[from] >= totalDeduct, "Insufficient balance");

        allowances[from][msg.sender] -= totalDeduct;
        balances[from] -= totalDeduct;
        balances[to] += amount;
        emit Transfer(from, to, amount);
    }
}
