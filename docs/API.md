# RupeeRoute API Documentation

## Base URL
```
http://localhost:5000/api
```

## Key Endpoints

### Orders
- `POST /orders` - Create new order
- `GET /orders/:id` - Get order by ID
- `GET /orders/user/:walletAddress` - Get user's orders

### Batches
- `GET /batches/current` - Get current batch info
- `GET /batches/:id` - Get batch by ID
- `POST /batches/:id/execute` - Execute batch (admin)

### Fees
- `POST /fees/compare` - Compare instant vs batch fees
- `POST /fees/calculate` - Calculate fees for order
- `GET /fees/structure` - Get fee structure

### Crypto
- `GET /crypto/prices` - Get current prices
- `POST /crypto/convert` - Convert INR to crypto

See full API documentation in the source code.
