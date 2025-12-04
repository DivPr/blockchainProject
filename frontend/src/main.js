// Update this with your contract address after deployment
const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

const CONTRACT_ABI = [
    "function name() view returns (string)",
    "function symbol() view returns (string)",
    "function totalSupply() view returns (uint256)",
    "function balanceOf(address) view returns (uint256)",
    "function faucet()",
    "function transfer(address to, uint256 amount) returns (bool)",
    "function decimals() view returns (uint8)",
    "function lastFaucetTime(address) view returns (uint256)",
    "function FAUCET_COOLDOWN() view returns (uint256)"
];

let provider, signer, contract, userAddress;

const connectBtn = document.getElementById('connect-btn');
const walletInfo = document.getElementById('wallet-info');
const addressP = document.getElementById('address');
const balanceP = document.getElementById('balance');
const totalSupplySpan = document.getElementById('total-supply');
const userBalanceSpan = document.getElementById('user-balance');
const faucetBtn = document.getElementById('faucet-btn');
const faucetStatus = document.getElementById('faucet-status');
const transferForm = document.getElementById('transfer-form');
const transferBtn = transferForm.querySelector('button');

connectBtn.addEventListener('click', connectWallet);
faucetBtn.addEventListener('click', function(e) {
    e.preventDefault();
    e.stopPropagation();
    // Only proceed if button is enabled
    if (faucetBtn.disabled || faucetBtn.classList.contains('btn-disabled')) {
        return;
    }
    useFaucet();
});
transferForm.addEventListener('submit', transferTokens);

async function connectWallet() {
    if (typeof window.ethereum === 'undefined') {
        alert('Please install MetaMask!');
        return;
    }

    if (typeof ethers === 'undefined') {
        alert('Ethers.js library failed to load. Please refresh the page.');
        return;
    }

    try {
        provider = new ethers.providers.Web3Provider(window.ethereum);
        await provider.send("eth_requestAccounts", []);
        signer = provider.getSigner();
        userAddress = await signer.getAddress();
        
        if (!CONTRACT_ADDRESS) {
            alert('Please update CONTRACT_ADDRESS in main.js first!');
            return;
        }

        contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

        connectBtn.classList.add('hidden');
        walletInfo.classList.remove('hidden');
        addressP.textContent = userAddress;
        
        transferBtn.disabled = false;
        
        await loadData();
        
        // Verify contract has cooldown feature
        try {
            await contract.FAUCET_COOLDOWN();
        } catch (error) {
            console.warn('Contract does not have cooldown feature - please redeploy!');
            alert('Warning: Contract does not have cooldown feature. Please redeploy the contract with the latest code.');
        }
        
        // Start cooldown timer update every second
        setInterval(updateFaucetStatus, 1000);
    } catch (error) {
        console.error('Error:', error);
        const errorMsg = error.message || error.toString();
        alert('Failed to connect wallet: ' + errorMsg);
    }
}

async function loadData() {
    if (!contract) return;

    try {
        const totalSupply = await contract.totalSupply();
        const balance = await contract.balanceOf(userAddress);
        const decimals = await contract.decimals();

        const totalSupplyFormatted = ethers.utils.formatUnits(totalSupply, decimals);
        const balanceFormatted = ethers.utils.formatUnits(balance, decimals);

        totalSupplySpan.textContent = totalSupplyFormatted + " CRS";
        userBalanceSpan.textContent = balanceFormatted + " CRS";
        balanceP.textContent = "Balance: " + balanceFormatted + " CRS";
        
        // Check faucet cooldown status
        await updateFaucetStatus();
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

async function updateFaucetStatus() {
    if (!contract || !userAddress || !provider) return;
    
    try {
        const lastFaucetTime = await contract.lastFaucetTime(userAddress);
        const cooldown = await contract.FAUCET_COOLDOWN();
        
        if (lastFaucetTime.toString() === "0") {
            // Never used faucet before - ready to use
            faucetStatus.textContent = "";
            faucetBtn.disabled = false;
            faucetBtn.removeAttribute('disabled');
            faucetBtn.classList.remove('btn-disabled');
            faucetBtn.classList.add('btn-enabled');
            faucetBtn.style.pointerEvents = 'auto';
            faucetBtn.textContent = 'Get 100 CRS';
        } else {
            // Get current block timestamp from blockchain (matches contract's block.timestamp)
            const currentBlock = await provider.getBlock('latest');
            const currentTime = currentBlock.timestamp;
            const lastTime = Number(lastFaucetTime);
            const cooldownSeconds = Number(cooldown);
            const timeRemaining = (lastTime + cooldownSeconds) - currentTime;
            
            if (timeRemaining <= 0) {
                // Cooldown passed - ready to use
                faucetStatus.textContent = "";
                faucetBtn.disabled = false;
                faucetBtn.removeAttribute('disabled');
                faucetBtn.classList.remove('btn-disabled');
                faucetBtn.classList.add('btn-enabled');
                faucetBtn.style.pointerEvents = 'auto';
                faucetBtn.textContent = 'Get 100 CRS';
            } else {
                // Still in cooldown - show countdown on button
                const minutes = Math.floor(timeRemaining / 60);
                const seconds = timeRemaining % 60;
                
                if (minutes > 0) {
                    faucetBtn.textContent = `Cooldown: ${minutes}m ${seconds}s`;
                } else {
                    faucetBtn.textContent = `Cooldown: ${seconds}s`;
                }
                
                // Force disable button
                faucetBtn.disabled = true;
                faucetBtn.setAttribute('disabled', 'disabled');
                faucetBtn.classList.remove('btn-enabled');
                faucetBtn.classList.add('btn-disabled');
                faucetBtn.style.pointerEvents = 'none';
                faucetStatus.textContent = "";
            }
        }
    } catch (error) {
        console.error('Error checking cooldown:', error);
        // If contract doesn't have cooldown feature, enable button anyway
        if (error.message && (error.message.includes("lastFaucetTime") || error.message.includes("FAUCET_COOLDOWN"))) {
            faucetBtn.disabled = false;
            faucetBtn.classList.remove('btn-disabled');
            faucetBtn.classList.add('btn-enabled');
            faucetBtn.textContent = 'Get 100 CRS';
            faucetStatus.textContent = "⚠️ Please redeploy contract for cooldown feature";
            faucetStatus.style.color = "#fbbf24";
        } else {
            faucetStatus.textContent = "";
        }
    }
}

async function useFaucet() {
    if (!contract || !provider || faucetBtn.disabled) return;

    // Double-check cooldown before attempting transaction
    let canUseFaucet = false;
    try {
        const lastFaucetTime = await contract.lastFaucetTime(userAddress);
        const cooldown = await contract.FAUCET_COOLDOWN();
        
        if (lastFaucetTime.toString() === "0") {
            // Never used before - can use
            canUseFaucet = true;
        } else {
            // Get current block timestamp from blockchain
            const currentBlock = await provider.getBlock('latest');
            const currentTime = currentBlock.timestamp;
            const lastTime = Number(lastFaucetTime);
            const cooldownSeconds = Number(cooldown);
            const timeRemaining = (lastTime + cooldownSeconds) - currentTime;
            
            if (timeRemaining <= 0) {
                // Cooldown passed - can use
                canUseFaucet = true;
            } else {
                // Still in cooldown - don't attempt transaction
                await updateFaucetStatus();
                return;
            }
        }
    } catch (error) {
        console.error('Error checking cooldown:', error);
        // If we can't check, don't proceed
        await updateFaucetStatus();
        return;
    }

    // Only proceed if we can use the faucet
    if (!canUseFaucet) {
        await updateFaucetStatus();
        return;
    }

    try {
        // Disable button immediately
        faucetBtn.disabled = true;
        faucetBtn.setAttribute('disabled', 'disabled');
        faucetBtn.classList.add('btn-disabled');
        faucetBtn.classList.remove('btn-enabled');
        faucetBtn.style.pointerEvents = 'none';
        faucetBtn.textContent = 'Processing...';
        
        // Use sendTransaction with manual gas limit to avoid estimation errors
        // But first, let's try the normal way and catch all errors
        const tx = await contract.faucet();
        await tx.wait();
        
        // Success - update data and status
        await loadData();
        await updateFaucetStatus();
    } catch (error) {
        console.error('Transaction error:', error);
        
        // Convert entire error to string for comprehensive checking
        const fullErrorString = JSON.stringify(error, null, 2).toLowerCase();
        const errorMsg = (error.message || '').toLowerCase();
        const errorReason = (error.reason || '').toLowerCase();
        const errorString = String(error).toLowerCase();
        
        // Check if ANY part of the error mentions cooldown
        const mentionsCooldown = 
            fullErrorString.includes("cooldown") ||
            errorMsg.includes("cooldown") ||
            errorReason.includes("cooldown") ||
            errorString.includes("cooldown");
        
        // If it mentions cooldown anywhere, suppress the alert
        if (mentionsCooldown) {
            console.log('Cooldown detected in error - suppressing alert');
            await updateFaucetStatus();
            return; // Exit without showing alert
        }
        
        // Other errors - show alert
        const displayMsg = error.message || error.toString();
        alert('Failed: ' + displayMsg);
        await updateFaucetStatus();
    }
}

async function transferTokens(e) {
    e.preventDefault();
    if (!contract) return;

    const recipient = document.getElementById('recipient').value;
    const amount = document.getElementById('amount').value;

    try {
        transferBtn.disabled = true;
        transferBtn.textContent = 'Sending...';

        const decimals = await contract.decimals();
        const amountWei = ethers.utils.parseUnits(amount, decimals);
        
        const tx = await contract.transfer(recipient, amountWei);
        await tx.wait();
        
        alert('Transfer done!');
        document.getElementById('transfer-form').reset();
        await loadData();
    } catch (error) {
        console.error('Error:', error);
        alert('Transfer failed: ' + error.message);
    } finally {
        transferBtn.disabled = false;
        transferBtn.textContent = 'Send';
    }
}

