// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

/**
 * @title BatchDistributor
 * @dev Handles proportional distribution of cryptocurrency to batch participants
 * @notice This contract pools orders and distributes purchased crypto proportionally
 */
contract BatchDistributor is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    // Struct to represent a batch
    struct Batch {
        uint256 batchId;
        uint256 totalInrAmount;
        uint256 totalCryptoAmount;
        uint256 participantCount;
        uint256 executionPrice;
        uint256 timestamp;
        bool executed;
        bool distributed;
        address tokenAddress;
    }

    // Struct to represent a participant's contribution
    struct Participant {
        address userAddress;
        uint256 inrContribution;
        uint256 cryptoAllocation;
        bool claimed;
    }

    // State variables
    mapping(uint256 => Batch) public batches;
    mapping(uint256 => mapping(address => Participant)) public batchParticipants;
    mapping(uint256 => address[]) public batchParticipantList;
    
    uint256 public currentBatchId;
    uint256 public batchWindowDuration = 30 minutes;
    uint256 public batchStartTime;
    
    // Events
    event BatchCreated(uint256 indexed batchId, uint256 timestamp);
    event OrderAdded(uint256 indexed batchId, address indexed user, uint256 inrAmount);
    event BatchExecuted(uint256 indexed batchId, uint256 totalCrypto, uint256 executionPrice);
    event CryptoDistributed(uint256 indexed batchId, address indexed user, uint256 amount);
    event CryptoClaimed(uint256 indexed batchId, address indexed user, uint256 amount);
    event BatchWindowUpdated(uint256 newDuration);

    constructor() {
        currentBatchId = 1;
        batchStartTime = block.timestamp;
        batches[currentBatchId].batchId = currentBatchId;
        batches[currentBatchId].timestamp = block.timestamp;
        emit BatchCreated(currentBatchId, block.timestamp);
    }

    /**
     * @dev Add an order to the current batch
     * @param inrAmount Amount in INR (in wei units for precision)
     */
    function addOrder(uint256 inrAmount) external nonReentrant {
        require(inrAmount > 0, "Amount must be greater than 0");
        
        // Check if batch window expired, create new batch if needed
        if (block.timestamp >= batchStartTime + batchWindowDuration) {
            _startNewBatch();
        }

        Batch storage batch = batches[currentBatchId];
        require(!batch.executed, "Current batch already executed");

        // Add or update participant
        if (batchParticipants[currentBatchId][msg.sender].inrContribution == 0) {
            batchParticipantList[currentBatchId].push(msg.sender);
            batch.participantCount++;
        }

        batchParticipants[currentBatchId][msg.sender].userAddress = msg.sender;
        batchParticipants[currentBatchId][msg.sender].inrContribution += inrAmount;
        
        batch.totalInrAmount += inrAmount;

        emit OrderAdded(currentBatchId, msg.sender, inrAmount);
    }

    /**
     * @dev Execute the batch purchase (called by backend/admin)
     * @param batchId The batch to execute
     * @param totalCryptoAmount Total crypto purchased
     * @param executionPrice Price at which crypto was bought
     * @param tokenAddress Address of the ERC20 token (for ERC20 tokens)
     */
    function executeBatch(
        uint256 batchId,
        uint256 totalCryptoAmount,
        uint256 executionPrice,
        address tokenAddress
    ) external onlyOwner nonReentrant {
        Batch storage batch = batches[batchId];
        require(!batch.executed, "Batch already executed");
        require(batch.totalInrAmount > 0, "No orders in batch");

        batch.executed = true;
        batch.totalCryptoAmount = totalCryptoAmount;
        batch.executionPrice = executionPrice;
        batch.tokenAddress = tokenAddress;

        // Calculate allocations for each participant
        address[] memory participants = batchParticipantList[batchId];
        for (uint256 i = 0; i < participants.length; i++) {
            address participant = participants[i];
            Participant storage p = batchParticipants[batchId][participant];
            
            // Proportional allocation: (user's INR / total INR) * total crypto
            p.cryptoAllocation = (p.inrContribution * totalCryptoAmount) / batch.totalInrAmount;
        }

        emit BatchExecuted(batchId, totalCryptoAmount, executionPrice);
    }

    /**
     * @dev Distribute ERC20 tokens to participants
     * @param batchId The batch to distribute
     */
    function distributeTokens(uint256 batchId) external onlyOwner nonReentrant {
        Batch storage batch = batches[batchId];
        require(batch.executed, "Batch not executed yet");
        require(!batch.distributed, "Batch already distributed");
        require(batch.tokenAddress != address(0), "Invalid token address");

        IERC20 token = IERC20(batch.tokenAddress);
        require(
            token.balanceOf(address(this)) >= batch.totalCryptoAmount,
            "Insufficient token balance"
        );

        address[] memory participants = batchParticipantList[batchId];
        for (uint256 i = 0; i < participants.length; i++) {
            address participant = participants[i];
            Participant storage p = batchParticipants[batchId][participant];
            
            if (p.cryptoAllocation > 0 && !p.claimed) {
                p.claimed = true;
                token.safeTransfer(participant, p.cryptoAllocation);
                emit CryptoDistributed(batchId, participant, p.cryptoAllocation);
            }
        }

        batch.distributed = true;
    }

    /**
     * @dev Distribute native ETH to participants
     * @param batchId The batch to distribute
     */
    function distributeETH(uint256 batchId) external payable onlyOwner nonReentrant {
        Batch storage batch = batches[batchId];
        require(batch.executed, "Batch not executed yet");
        require(!batch.distributed, "Batch already distributed");
        require(msg.value >= batch.totalCryptoAmount, "Insufficient ETH sent");

        address[] memory participants = batchParticipantList[batchId];
        for (uint256 i = 0; i < participants.length; i++) {
            address participant = participants[i];
            Participant storage p = batchParticipants[batchId][participant];
            
            if (p.cryptoAllocation > 0 && !p.claimed) {
                p.claimed = true;
                (bool success, ) = payable(participant).call{value: p.cryptoAllocation}("");
                require(success, "ETH transfer failed");
                emit CryptoDistributed(batchId, participant, p.cryptoAllocation);
            }
        }

        batch.distributed = true;

        // Refund excess ETH
        if (msg.value > batch.totalCryptoAmount) {
            (bool refundSuccess, ) = payable(msg.sender).call{value: msg.value - batch.totalCryptoAmount}("");
            require(refundSuccess, "Refund failed");
        }
    }

    /**
     * @dev Allow users to claim their allocation manually
     * @param batchId The batch to claim from
     */
    function claimAllocation(uint256 batchId) external nonReentrant {
        Batch storage batch = batches[batchId];
        require(batch.executed, "Batch not executed yet");
        
        Participant storage p = batchParticipants[batchId][msg.sender];
        require(p.cryptoAllocation > 0, "No allocation for this address");
        require(!p.claimed, "Already claimed");

        p.claimed = true;

        if (batch.tokenAddress == address(0)) {
            // Native ETH
            require(address(this).balance >= p.cryptoAllocation, "Insufficient contract balance");
            (bool success, ) = payable(msg.sender).call{value: p.cryptoAllocation}("");
            require(success, "ETH transfer failed");
        } else {
            // ERC20 token
            IERC20 token = IERC20(batch.tokenAddress);
            token.safeTransfer(msg.sender, p.cryptoAllocation);
        }

        emit CryptoClaimed(batchId, msg.sender, p.cryptoAllocation);
    }

    /**
     * @dev Start a new batch
     */
    function _startNewBatch() internal {
        currentBatchId++;
        batchStartTime = block.timestamp;
        batches[currentBatchId].batchId = currentBatchId;
        batches[currentBatchId].timestamp = block.timestamp;
        emit BatchCreated(currentBatchId, block.timestamp);
    }

    /**
     * @dev Manually start a new batch (admin only)
     */
    function forceNewBatch() external onlyOwner {
        _startNewBatch();
    }

    /**
     * @dev Update batch window duration
     * @param newDuration New duration in seconds
     */
    function setBatchWindowDuration(uint256 newDuration) external onlyOwner {
        require(newDuration >= 5 minutes && newDuration <= 1 hours, "Invalid duration");
        batchWindowDuration = newDuration;
        emit BatchWindowUpdated(newDuration);
    }

    /**
     * @dev Get current batch information
     */
    function getCurrentBatch() external view returns (
        uint256 batchId,
        uint256 totalInrAmount,
        uint256 participantCount,
        uint256 timeRemaining,
        bool executed
    ) {
        Batch memory batch = batches[currentBatchId];
        uint256 elapsed = block.timestamp - batchStartTime;
        uint256 remaining = elapsed >= batchWindowDuration ? 0 : batchWindowDuration - elapsed;
        
        return (
            batch.batchId,
            batch.totalInrAmount,
            batch.participantCount,
            remaining,
            batch.executed
        );
    }

    /**
     * @dev Get batch details
     */
    function getBatch(uint256 batchId) external view returns (Batch memory) {
        return batches[batchId];
    }

    /**
     * @dev Get participant details for a batch
     */
    function getParticipant(uint256 batchId, address user) external view returns (Participant memory) {
        return batchParticipants[batchId][user];
    }

    /**
     * @dev Get all participants for a batch
     */
    function getBatchParticipants(uint256 batchId) external view returns (address[] memory) {
        return batchParticipantList[batchId];
    }

    /**
     * @dev Calculate user's expected allocation
     */
    function calculateAllocation(uint256 batchId, address user) external view returns (uint256) {
        Batch memory batch = batches[batchId];
        Participant memory p = batchParticipants[batchId][user];
        
        if (batch.totalInrAmount == 0 || p.inrContribution == 0) {
            return 0;
        }
        
        return (p.inrContribution * batch.totalCryptoAmount) / batch.totalInrAmount;
    }

    /**
     * @dev Emergency withdraw function (owner only)
     */
    function emergencyWithdraw(address tokenAddress) external onlyOwner {
        if (tokenAddress == address(0)) {
            // Withdraw ETH
            uint256 balance = address(this).balance;
            (bool success, ) = payable(owner()).call{value: balance}("");
            require(success, "ETH withdrawal failed");
        } else {
            // Withdraw ERC20
            IERC20 token = IERC20(tokenAddress);
            uint256 balance = token.balanceOf(address(this));
            token.safeTransfer(owner(), balance);
        }
    }

    // Receive ETH
    receive() external payable {}
}
