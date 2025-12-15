// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/SimpleTransfer.sol";

contract DeploySimpleTransfer is Script {
    function run() external {
        vm.startBroadcast();
        new SimpleTransfer();
        vm.stopBroadcast();
    }
}