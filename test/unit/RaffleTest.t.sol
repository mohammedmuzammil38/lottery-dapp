// SPDX-License-Identifier: MIT

pragma solidity ^0.8.19;

import {DeployRaffle} from "../../script/DeployRaffle.s.sol";
import {Raffle} from "../../src/Raffle.sol";
import {HelperConfig} from "../../script/HelperConfig.s.sol";
import {Test, console2} from "forge-std/Test.sol";
import {Vm} from "forge-std/Vm.sol";
import {VRFCoordinatorV2_5Mock} from "@chainlink/contracts/src/v0.8/vrf/mocks/VRFCoordinatorV2_5Mock.sol";
import {LinkToken} from "../../test/mocks/LinkToken.sol";
import {CodeConstants} from "../../script/HelperConfig.s.sol";

/*//////////////////////////////////////////////////////////////
                  TEST-ONLY AUXILIARY CONTRACTS
//////////////////////////////////////////////////////////////*/
contract BadWinner {
    Raffle private immutable raffle;
    constructor(Raffle _raffle) {
        raffle = _raffle;
    }
    function enter() external payable {
        raffle.enterRaffle{value: msg.value}();
    }
    receive() external payable {
        revert();
    }
}

contract RaffleTest is Test, CodeConstants {
    /*//////////////////////////////////////////////////////////////
                                 EVENTS
    //////////////////////////////////////////////////////////////*/
    event RequestedRaffleWinner(uint256 indexed requestId);
    event RaffleEnter(address indexed player);
    event WinnerPicked(address indexed player);

    Raffle public raffle;
    HelperConfig public helperConfig;

    uint256 subscriptionId;
    bytes32 gasLane;
    uint256 automationUpdateInterval;
    uint256 raffleEntranceFee;
    uint32 callbackGasLimit;
    address vrfCoordinatorV2_5;
    LinkToken link;

    address public PLAYER = makeAddr("player");
    uint256 public constant STARTING_USER_BALANCE = 10 ether;
    uint256 public constant LINK_BALANCE = 100 ether;

    function setUp() external {
        DeployRaffle deployer = new DeployRaffle();
        (raffle, helperConfig) = deployer.run();
        vm.deal(PLAYER, STARTING_USER_BALANCE);

        HelperConfig.NetworkConfig memory config = helperConfig.getConfig();
        subscriptionId = config.subscriptionId;
        gasLane = config.gasLane;
        automationUpdateInterval = config.automationUpdateInterval;
        raffleEntranceFee = config.raffleEntranceFee;
        callbackGasLimit = config.callbackGasLimit;
        vrfCoordinatorV2_5 = config.vrfCoordinatorV2_5;
        link = LinkToken(config.link);

        vm.startPrank(msg.sender);
        if (block.chainid == LOCAL_CHAIN_ID) {
            link.mint(msg.sender, LINK_BALANCE);
            VRFCoordinatorV2_5Mock(vrfCoordinatorV2_5).fundSubscription(subscriptionId, LINK_BALANCE);
        }
        link.approve(vrfCoordinatorV2_5, LINK_BALANCE);
        vm.stopPrank();
    }

    function testRaffleInitializesInOpenState() public view {
        assert(raffle.getRaffleState() == Raffle.RaffleState.OPEN);
    }

    /*//////////////////////////////////////////////////////////////
                              ENTER RAFFLE
    //////////////////////////////////////////////////////////////*/
    function testRaffleRevertsWHenYouDontPayEnough() public {
        // Arrange
        vm.prank(PLAYER);
        // Act / Assert
        vm.expectRevert(Raffle.Raffle__SendMoreToEnterRaffle.selector);
        raffle.enterRaffle();
    }

    function testRaffleRecordsPlayerWhenTheyEnter() public {
        // Arrange
        vm.prank(PLAYER);
        // Act
        raffle.enterRaffle{value: raffleEntranceFee}();
        // Assert
        address playerRecorded = raffle.getPlayer(0);
        assert(playerRecorded == PLAYER);
    }

    function testEmitsEventOnEntrance() public {
        // Arrange
        vm.prank(PLAYER);

        // Act / Assert
        vm.expectEmit(true, false, false, false, address(raffle));
        emit RaffleEnter(PLAYER);
        raffle.enterRaffle{value: raffleEntranceFee}();
    }

    function testDontAllowPlayersToEnterWhileRaffleIsCalculating() public {
        // Arrange
        vm.prank(PLAYER);
        raffle.enterRaffle{value: raffleEntranceFee}();
        vm.warp(block.timestamp + automationUpdateInterval + 1);
        vm.roll(block.number + 1);
        raffle.performUpkeep("");

        // Act / Assert
        vm.expectRevert(Raffle.Raffle__RaffleNotOpen.selector);
        vm.prank(PLAYER);
        raffle.enterRaffle{value: raffleEntranceFee}();
    }

    /*//////////////////////////////////////////////////////////////
                              CHECKUPKEEP
    //////////////////////////////////////////////////////////////*/
    function testCheckUpkeepReturnsFalseIfItHasNoBalance() public {
        // Arrange
        vm.warp(block.timestamp + automationUpdateInterval + 1);
        vm.roll(block.number + 1);

        // Act
        (bool upkeepNeeded,) = raffle.checkUpkeep("");

        // Assert
        assert(!upkeepNeeded);
    }

    function testCheckUpkeepReturnsFalseIfRaffleIsntOpen() public {
        // Arrange
        vm.prank(PLAYER);
        raffle.enterRaffle{value: raffleEntranceFee}();
        vm.warp(block.timestamp + automationUpdateInterval + 1);
        vm.roll(block.number + 1);
        raffle.performUpkeep("");
        Raffle.RaffleState raffleState = raffle.getRaffleState();
        // Act
        (bool upkeepNeeded,) = raffle.checkUpkeep("");
        // Assert
        assert(raffleState == Raffle.RaffleState.CALCULATING);
        assert(upkeepNeeded == false);
    }

    // Challenge 1. testCheckUpkeepReturnsFalseIfEnoughTimeHasntPassed
    function testCheckUpkeepReturnsFalseIfEnoughTimeHasntPassed() public {
        // Arrange
        vm.prank(PLAYER);
        raffle.enterRaffle{value: raffleEntranceFee}();

        // Act
        (bool upkeepNeeded,) = raffle.checkUpkeep("");

        // Assert
        assert(!upkeepNeeded);
    }

    // Challenge 2. testCheckUpkeepReturnsTrueWhenParametersGood
    function testCheckUpkeepReturnsTrueWhenParametersGood() public {
        // Arrange
        vm.prank(PLAYER);
        raffle.enterRaffle{value: raffleEntranceFee}();
        vm.warp(block.timestamp + automationUpdateInterval + 1);
        vm.roll(block.number + 1);

        // Act
        (bool upkeepNeeded,) = raffle.checkUpkeep("");

        // Assert
        assert(upkeepNeeded);
    }

    /*//////////////////////////////////////////////////////////////
                             PERFORMUPKEEP
    //////////////////////////////////////////////////////////////*/
    function testPerformUpkeepCanOnlyRunIfCheckUpkeepIsTrue() public {
        // Arrange
        vm.prank(PLAYER);
        raffle.enterRaffle{value: raffleEntranceFee}();
        vm.warp(block.timestamp + automationUpdateInterval + 1);
        vm.roll(block.number + 1);

        // Act / Assert
        // It doesnt revert
        raffle.performUpkeep("");
    }

    function testPerformUpkeepRevertsIfCheckUpkeepIsFalse() public {
        // Arrange
        uint256 currentBalance = 0;
        uint256 numPlayers = 0;
        Raffle.RaffleState rState = raffle.getRaffleState();
        // Act / Assert
        vm.expectRevert(
            abi.encodeWithSelector(Raffle.Raffle__UpkeepNotNeeded.selector, currentBalance, numPlayers, rState)
        );
        raffle.performUpkeep("");
    }

    function testPerformUpkeepUpdatesRaffleStateAndEmitsRequestId() public {
        // Arrange
        vm.prank(PLAYER);
        raffle.enterRaffle{value: raffleEntranceFee}();
        vm.warp(block.timestamp + automationUpdateInterval + 1);
        vm.roll(block.number + 1);

        // Act
        vm.recordLogs();
        raffle.performUpkeep(""); // emits requestId
        Vm.Log[] memory entries = vm.getRecordedLogs();
        bytes32 requestId = entries[1].topics[1];

        // Assert
        Raffle.RaffleState raffleState = raffle.getRaffleState();
        // requestId = raffle.getLastRequestId();
        assert(uint256(requestId) > 0);
        assert(uint256(raffleState) == 1); // 0 = open, 1 = calculating
    }

    /*//////////////////////////////////////////////////////////////
                           FULFILLRANDOMWORDS
    //////////////////////////////////////////////////////////////*/
    modifier raffleEntered() {
        vm.prank(PLAYER);
        raffle.enterRaffle{value: raffleEntranceFee}();
        vm.warp(block.timestamp + automationUpdateInterval + 1);
        vm.roll(block.number + 1);
        _;
    }

    modifier skipFork() {
        if (block.chainid != 31337) {
            return;
        }
        _;
    }

    function testFulfillRandomWordsCanOnlyBeCalledAfterPerformUpkeep() public raffleEntered skipFork {
        // Arrange
        // Act / Assert
        vm.expectRevert(VRFCoordinatorV2_5Mock.InvalidRequest.selector);
        // vm.mockCall could be used here...
        VRFCoordinatorV2_5Mock(vrfCoordinatorV2_5).fulfillRandomWords(0, address(raffle));

        vm.expectRevert(VRFCoordinatorV2_5Mock.InvalidRequest.selector);
        VRFCoordinatorV2_5Mock(vrfCoordinatorV2_5).fulfillRandomWords(1, address(raffle));
    }

    function testFulfillRandomWordsPicksAWinnerResetsAndSendsMoney() public raffleEntered skipFork {
        address expectedWinner = address(1);

        // Arrange
        uint256 additionalEntrances = 3;
        uint256 startingIndex = 1; // We have starting index be 1 so we can start with address(1) and not address(0)

        for (uint256 i = startingIndex; i < startingIndex + additionalEntrances; i++) {
            address player = address(uint160(i));
            hoax(player, 1 ether); // deal 1 eth to the player
            raffle.enterRaffle{value: raffleEntranceFee}();
        }

        uint256 startingTimeStamp = raffle.getLastTimeStamp();
        uint256 startingBalance = expectedWinner.balance;

        // Act
        vm.recordLogs();
        raffle.performUpkeep(""); // emits requestId
        Vm.Log[] memory entries = vm.getRecordedLogs();
        console2.logBytes32(entries[1].topics[1]);
        bytes32 requestId = entries[1].topics[1]; // get the requestId from the logs

        VRFCoordinatorV2_5Mock(vrfCoordinatorV2_5).fulfillRandomWords(uint256(requestId), address(raffle));

        // Assert
        address recentWinner = raffle.getRecentWinner();
        Raffle.RaffleState raffleState = raffle.getRaffleState();
        uint256 winnerBalance = recentWinner.balance;
        uint256 endingTimeStamp = raffle.getLastTimeStamp();
        uint256 totalPot = raffleEntranceFee * (additionalEntrances + 1);
        uint256 platformFee = (totalPot * raffle.getPlatformFee()) / 10000; // 5% = 500 basis points
        uint256 winnerPrize = totalPot - platformFee;
        address platformOwner = raffle.getPlatformOwner();
        uint256 platformOwnerBalance = platformOwner.balance;

        assert(recentWinner == expectedWinner);
        assert(uint256(raffleState) == 0);
        assert(winnerBalance == startingBalance + winnerPrize);
        assert(platformOwnerBalance >= platformFee); // Platform owner received the fee
        assert(endingTimeStamp > startingTimeStamp);
    }

    function testFulfillRandomWordsRevertsOnWinnerTransferFailure() public skipFork {
        // Deploy a receiver that reverts on receiving ETH
        BadWinner bad = new BadWinner(raffle);
        // Fund the bad winner and enter the raffle as the only player
        vm.deal(address(bad), raffleEntranceFee);
        bad.enter{value: raffleEntranceFee}();

        // Advance time to satisfy upkeep
        vm.warp(block.timestamp + automationUpdateInterval + 1);
        vm.roll(block.number + 1);

        // Kick off VRF request
        vm.recordLogs();
        raffle.performUpkeep("");
        Vm.Log[] memory entries = vm.getRecordedLogs();
        bytes32 requestId = entries[1].topics[1];

        // With a single player, indexOfWinner = randomWords[0] % 1 = 0 → bad
        // The VRF mock swallows consumer reverts; call will not bubble the revert
        VRFCoordinatorV2_5Mock(vrfCoordinatorV2_5).fulfillRandomWords(uint256(requestId), address(raffle));
        // State should not have changed in the raffle due to revert in consumer
        assertEq(raffle.getRecentWinner(), address(0));
        assert(raffle.getRaffleState() == Raffle.RaffleState.CALCULATING);
    }

    /*//////////////////////////////////////////////////////////////
                      PLATFORM FEE FUNCTIONALITY
    //////////////////////////////////////////////////////////////*/
    function testGetPlatformFeeReturnsCorrectValue() public view {
        uint256 platformFee = raffle.getPlatformFee();
        assertEq(platformFee, 500); // 5% = 500 basis points
    }

    function testGetPlatformOwnerReturnsCorrectAddress() public {
        address platformOwner = raffle.getPlatformOwner();
        HelperConfig.NetworkConfig memory config = helperConfig.getConfig();
        assertEq(platformOwner, config.platformOwner);
    }

    function testSetPlatformFeeUpdatesFee() public {
        address platformOwner = raffle.getPlatformOwner();
        uint256 newFee = 300; // 3%
        
        vm.prank(platformOwner);
        raffle.setPlatformFee(newFee);
        
        assertEq(raffle.getPlatformFee(), newFee);
    }

    function testSetPlatformFeeRevertsIfNotOwner() public {
        address notOwner = makeAddr("notOwner");
        uint256 newFee = 300;
        
        vm.prank(notOwner);
        vm.expectRevert(Raffle.Raffle__NotOwner.selector);
        raffle.setPlatformFee(newFee);
    }

    function testSetPlatformFeeRevertsIfFeeTooHigh() public {
        address platformOwner = raffle.getPlatformOwner();
        uint256 invalidFee = 1001; // > 10% max
        
        vm.prank(platformOwner);
        vm.expectRevert(Raffle.Raffle__InvalidFee.selector);
        raffle.setPlatformFee(invalidFee);
    }

    function testTransferPlatformOwnershipUpdatesOwner() public {
        address platformOwner = raffle.getPlatformOwner();
        address newOwner = makeAddr("newOwner");
        
        vm.prank(platformOwner);
        raffle.transferPlatformOwnership(newOwner);
        
        assertEq(raffle.getPlatformOwner(), newOwner);
    }

    function testTransferPlatformOwnershipRevertsIfNotOwner() public {
        address notOwner = makeAddr("notOwner");
        address newOwner = makeAddr("newOwner");
        
        vm.prank(notOwner);
        vm.expectRevert(Raffle.Raffle__NotOwner.selector);
        raffle.transferPlatformOwnership(newOwner);
    }

    function testTransferPlatformOwnershipRevertsIfZeroAddress() public {
        address platformOwner = raffle.getPlatformOwner();
        
        vm.prank(platformOwner);
        vm.expectRevert(Raffle.Raffle__NotOwner.selector);
        raffle.transferPlatformOwnership(address(0));
    }

    function testPlatformFeeIsCollectedOnWinnerPayout() public raffleEntered skipFork {
        // Arrange
        address platformOwner = raffle.getPlatformOwner();
        uint256 startingPlatformOwnerBalance = platformOwner.balance;
        uint256 additionalEntrances = 2;
        
        for (uint256 i = 1; i <= additionalEntrances; i++) {
            address player = address(uint160(i));
            hoax(player, 1 ether);
            raffle.enterRaffle{value: raffleEntranceFee}();
        }
        
        uint256 totalPot = raffleEntranceFee * (additionalEntrances + 1);
        uint256 expectedPlatformFee = (totalPot * raffle.getPlatformFee()) / 10000;
        
        // Act
        vm.recordLogs();
        raffle.performUpkeep("");
        Vm.Log[] memory entries = vm.getRecordedLogs();
        bytes32 requestId = entries[1].topics[1];
        
        VRFCoordinatorV2_5Mock(vrfCoordinatorV2_5).fulfillRandomWords(uint256(requestId), address(raffle));
        
        // Assert
        uint256 endingPlatformOwnerBalance = platformOwner.balance;
        uint256 actualFeeCollected = endingPlatformOwnerBalance - startingPlatformOwnerBalance;
        assertEq(actualFeeCollected, expectedPlatformFee);
        assertEq(raffle.getTotalPlatformFeesCollected(), expectedPlatformFee);
    }

    function testPlatformFeeCanBeZero() public {
        address platformOwner = raffle.getPlatformOwner();
        
        vm.prank(platformOwner);
        raffle.setPlatformFee(0);
        
        assertEq(raffle.getPlatformFee(), 0);
    }

    function testPlatformFeeCanBeMax() public {
        address platformOwner = raffle.getPlatformOwner();
        uint256 maxFee = 1000; // 10%
        
        vm.prank(platformOwner);
        raffle.setPlatformFee(maxFee);
        
        assertEq(raffle.getPlatformFee(), maxFee);
    }
}
