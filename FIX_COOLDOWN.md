# Fixing Faucet Cooldown Issue

## The Problem
If the cooldown feature isn't working, it's likely because:
1. **The contract needs to be redeployed** with the updated code
2. **The frontend is pointing to an old contract** without cooldown

## Solution: Redeploy the Contract

### Step 1: Stop and Restart Hardhat Node
```bash
# Stop the current node (Ctrl+C)
# Then restart it
npm run node
```

### Step 2: Redeploy the Contract
In a new terminal:
```bash
npm run deploy:local
```

### Step 3: Update Frontend Contract Address
1. Copy the new contract address from deployment output
2. Update `frontend/src/main.js`:
   ```javascript
   const CONTRACT_ADDRESS = "NEW_ADDRESS_HERE";
   ```

### Step 4: Refresh Frontend
1. Refresh your browser
2. Reconnect wallet
3. Try the faucet

## Verify Cooldown is Working

1. **First call should work**: Click "Get 100 CRS" → Should succeed
2. **Second call should fail**: Click again immediately → Should show error "Faucet: cooldown not passed"
3. **Status should show countdown**: Should display "Cooldown: 1m XXs remaining"
4. **After 2 minutes**: Button should enable automatically

## Test the Cooldown

Run the tests to verify:
```bash
npm run test
```

All 8 tests should pass, including:
- "Should enforce faucet cooldown period"
- "Should allow faucet after cooldown period passes"

## If Still Not Working

1. **Check browser console** (F12) for errors
2. **Verify contract address** matches the deployed one
3. **Check network** - make sure you're on Hardhat Local (Chain ID: 1337)
4. **Clear browser cache** and refresh

