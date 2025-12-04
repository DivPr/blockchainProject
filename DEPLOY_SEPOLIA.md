# Deploying to Sepolia Testnet

## Step 1: Get Sepolia RPC URL

You need an RPC endpoint to connect to Sepolia. Choose one:

### Option A: Infura (Recommended)
1. Go to https://infura.io
2. Sign up / Log in
3. Create a new project
4. Select "Ethereum" network
5. Copy the "Sepolia" endpoint URL
   - Format: `https://sepolia.infura.io/v3/YOUR_PROJECT_ID`

### Option B: Alchemy
1. Go to https://alchemy.com
2. Sign up / Log in
3. Create app → Select "Ethereum" → "Sepolia"
4. Copy the HTTPS URL

## Step 2: Get Your Private Key

**⚠️ WARNING: Never share your private key or commit it to git!**

1. Open MetaMask
2. Click account menu (top right)
3. Account details → Show private key
4. Copy the private key

**OR** use a dedicated test account (recommended for security)

## Step 3: Create .env File

Create a `.env` file in the project root:

```bash
SEPOLIA_URL=https://sepolia.infura.io/v3/YOUR_INFURA_KEY
PRIVATE_KEY=your_private_key_here
```

**Important:** 
- Add `.env` to `.gitignore` (already done)
- Never commit your private key to git!

## Step 4: Get Sepolia ETH

You need Sepolia ETH to pay for gas fees. Get free test ETH from:

- https://sepoliafaucet.com/
- https://faucet.quicknode.com/ethereum/sepolia
- https://www.alchemy.com/faucets/ethereum-sepolia

Send Sepolia ETH to the account you'll use to deploy.

## Step 5: Deploy

Run the deployment command:

```bash
npm run deploy:sepolia
```

## Step 6: Get Transaction Hash and URL

After deployment, you'll see:

```
=== Deployment Successful ===
Network: sepolia
Contract Address: 0x...
Transaction Hash: 0x...

📄 View Transaction on Sepolia Etherscan:
https://sepolia.etherscan.io/tx/0x...

📄 View Contract on Sepolia Etherscan:
https://sepolia.etherscan.io/address/0x...
```

## What to Submit

For your project, provide:

1. **Transaction Hash**: `0x...` (from deployment output)
2. **Sepolia Blockscanner URL**: `https://sepolia.etherscan.io/tx/YOUR_TX_HASH`
3. **Contract Address**: `0x...`
4. **Contract Page URL**: `https://sepolia.etherscan.io/address/YOUR_CONTRACT_ADDRESS`

All this info is also saved in `deployment.json` after deployment.

## Troubleshooting

- **"Insufficient funds"**: Get more Sepolia ETH from a faucet
- **"Network error"**: Check your `SEPOLIA_URL` in `.env`
- **"Nonce too high"**: Wait a few minutes and try again
- **"Private key error"**: Make sure your private key starts with `0x`

## Verify Contract (Optional)

After deployment, you can verify your contract source code on Etherscan:

1. Go to your contract page on Sepolia Etherscan
2. Click "Contract" tab
3. Click "Verify and Publish"
4. Fill in contract details and upload source code

