# CourseToken - Simple ERC20 Token

A simple ERC20 token with a faucet feature, built for learning purposes.

## Features

- Standard ERC20 token (using OpenZeppelin)
- Faucet function to get free tokens
- Owner can mint tokens
- Simple frontend to interact with the token

## Setup

1. Install dependencies:
```bash
npm install
```

2. Compile contracts:
```bash
npm run compile
```

3. Run tests:
```bash
npm run test
```

## Local Development

1. Start local node:
```bash
npm run node
```

2. In another terminal, deploy:
```bash
npm run deploy:local
```

3. Copy the contract address and update `frontend/src/main.js`:
```javascript
const CONTRACT_ADDRESS = "0x..."; // Your deployed address
```

4. Run frontend:
```bash
cd frontend
npm run dev
```

5. Open browser to http://localhost:3000

6. Connect MetaMask:
   - Add network: http://127.0.0.1:8545, Chain ID: 1337
   - Import one of the test accounts from Hardhat node output


