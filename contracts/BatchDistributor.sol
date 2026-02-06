// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title BatchDistributor
 * @dev Handles proportional distribution of crypto tokens from batched purchases
 */
contract BatchDistributor is ReentrancyGuard, Ownable {
    
    struct Batch {
        uint256 batchId;
        uint256 totalINR;
        uint256 totalTokens;
        address tokenAddress;
        uint256 executionTime;
        bool distributed;
        mapping(address => uint256) contributions;
        mapping(address => bool) claimed;
        address[] participants;
    }
    
    struct UserContribution {
        uint256 inrAmount;
        uint256 tokenShare;
        bool claimed;
    }
    
    mapping(uint256 => Batch) public batches;
    uint256 public currentBatchId;
    
    // Events
    event BatchCreated(uint256 indexed batchId, address tokenAddress, uint256 timestamp);
    event ContributionAdded(uint256 indexed batchId, address indexed user, uint256 inrAmount);
    event BatchExecuted(uint256 indexed batchId, uint256 totalTokens, uint256 totalINR);
    event TokensClaimed(uint256 indexed batchId, address indexed user, uint256 amount);
    event EmergencyWithdraw(uint256 indexed batchId, address indexed user, uint256 amount);
    
    constructor() {
        currentBatchId = 0;
    }
    
    /**
     * @dev Create a new batch for a specific token
     */
    function createBatch(address _tokenAddress) external onlyOwner returns (uint256) {
        currentBatchId++;
        Batch storage newBatch = batches[currentBatchId];
        newBatch.batchId = currentBatchId;
        newBatch.tokenAddress = _tokenAddress;
        newBatch.executionTime = block.timestamp;
        newBatch.distributed = false;
        
        emit BatchCreated(currentBatchId, _tokenAddress, block.timestamp);
        return currentBatchId;
    }
    
    /**
     * @dev Add user contribution to a batch (called by backend after INR payment)
     */
    function addContribution(
        uint256 _batchId,
        address _user,
        uint256 _inrAmount
    ) external onlyOwner {
        require(_batchId <= currentBatchId, "Invalid batch ID");
        Batch storage batch = batches[_batchId];
        require(!batch.distributed, "Batch already distributed");
        
        // If first contribution from this user, add to participants
        if (batch.contributions[_user] == 0) {
            batch.participants.push(_user);
        }
        
        batch.contributions[_user] += _inrAmount;
        batch.totalINR += _inrAmount;
        
        emit ContributionAdded(_batchId, _user, _inrAmount);
    }
    
    /**
     * @dev Execute batch and deposit purchased tokens
     */
    function executeBatch(
        uint256 _batchId,
        uint256 _totalTokens
    ) external onlyOwner nonReentrant {
        require(_batchId <= currentBatchId, "Invalid batch ID");
        Batch storage batch = batches[_batchId];
        require(!batch.distributed, "Batch already distributed");
        require(batch.totalINR > 0, "No contributions in batch");
        
        // Transfer tokens to contract
        IERC20 token = IERC20(batch.tokenAddress);
        require(
            token.transferFrom(msg.sender, address(this), _totalTokens),
            "Token transfer failed"
        );
        
        batch.totalTokens = _totalTokens;
        batch.distributed = true;
        batch.executionTime = block.timestamp;
        
        emit BatchExecuted(_batchId, _totalTokens, batch.totalINR);
    }
    
    /**
     * @dev Calculate user's token share for a batch
     */
    function calculateShare(uint256 _batchId, address _user) public view returns (uint256) {
        Batch storage batch = batches[_batchId];
        
        if (batch.totalINR == 0 || batch.contributions[_user] == 0) {
            return 0;
        }
        
        return (batch.totalTokens * batch.contributions[_user]) / batch.totalINR;
    }
    
    /**
     * @dev Users claim their proportional share of tokens
     */
    function claimTokens(uint256 _batchId) external nonReentrant {
        Batch storage batch = batches[_batchId];
        require(batch.distributed, "Batch not yet distributed");
        require(!batch.claimed[msg.sender], "Already claimed");
        require(batch.contributions[msg.sender] > 0, "No contribution found");
        
        uint256 userShare = calculateShare(_batchId, msg.sender);
        require(userShare > 0, "No tokens to claim");
        
        batch.claimed[msg.sender] = true;
        
        IERC20 token = IERC20(batch.tokenAddress);
        require(token.transfer(msg.sender, userShare), "Token transfer failed");
        
        emit TokensClaimed(_batchId, msg.sender, userShare);
    }
    
    /**
     * @dev Batch claim for multiple batches
     */
    function claimMultipleBatches(uint256[] calldata _batchIds) external nonReentrant {
        for (uint256 i = 0; i < _batchIds.length; i++) {
            uint256 batchId = _batchIds[i];
            Batch storage batch = batches[batchId];
            
            if (batch.distributed && !batch.claimed[msg.sender] && batch.contributions[msg.sender] > 0) {
                uint256 userShare = calculateShare(batchId, msg.sender);
                if (userShare > 0) {
                    batch.claimed[msg.sender] = true;
                    IERC20 token = IERC20(batch.tokenAddress);
                    require(token.transfer(msg.sender, userShare), "Token transfer failed");
                    emit TokensClaimed(batchId, msg.sender, userShare);
                }
            }
        }
    }
    
    /**
     * @dev Get user contribution details for a batch
     */
    function getUserContribution(uint256 _batchId, address _user) 
        external 
        view 
        returns (UserContribution memory) 
    {
        Batch storage batch = batches[_batchId];
        
        return UserContribution({
            inrAmount: batch.contributions[_user],
            tokenShare: calculateShare(_batchId, _user),
            claimed: batch.claimed[_user]
        });
    }
    
    /**
     * @dev Get batch details
     */
    function getBatchDetails(uint256 _batchId) 
        external 
        view 
        returns (
            uint256 batchId,
            uint256 totalINR,
            uint256 totalTokens,
            address tokenAddress,
            uint256 executionTime,
            bool distributed,
            uint256 participantCount
        ) 
    {
        Batch storage batch = batches[_batchId];
        return (
            batch.batchId,
            batch.totalINR,
            batch.totalTokens,
            batch.tokenAddress,
            batch.executionTime,
            batch.distributed,
            batch.participants.length
        );
    }
    
    /**
     * @dev Get all participants in a batch
     */
    function getBatchParticipants(uint256 _batchId) external view returns (address[] memory) {
        return batches[_batchId].participants;
    }
    
    /**
     * @dev Emergency withdrawal in case of issues (only owner)
     */
    function emergencyWithdrawTokens(
        uint256 _batchId,
        address _token,
        address _to,
        uint256 _amount
    ) external onlyOwner {
        IERC20 token = IERC20(_token);
        require(token.transfer(_to, _amount), "Emergency withdrawal failed");
        emit EmergencyWithdraw(_batchId, _to, _amount);
    }
}
