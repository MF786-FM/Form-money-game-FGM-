// wallet.js

// 🛑 Web3JS کو استعمال کرنے کے لیے ہمیں اسے index.html میں شامل کرنا ہو گا (اگلا مرحلہ دیکھیں)
// const Web3 = window.Web3; 

let currentAccount = null;
let web3 = null;
const FGM_TOKEN_ADDRESS = '0xYourFGMTokenContractAddress'; // 🛑 اسے اپنے اصل FGM ٹوکن کانٹریکٹ ایڈریس سے بدلیں

// ====================================================================
// A. Wallet Connection Logic
// ====================================================================

async function connectWallet() {
    // 1. MetaMask کی دستیابی چیک کریں
    if (typeof window.ethereum !== 'undefined') {
        web3 = new Web3(window.ethereum);
        try {
            // 2. MetaMask سے اکاؤنٹس کی درخواست کریں
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            currentAccount = accounts[0];

            console.log('Wallet connected:', currentAccount);
            // 3. UI کو اپ ڈیٹ کریں
            updateWalletStatus(true);
            
            // 4. کنکشن کے فوراً بعد FGM بیلنس لوڈ کریں
            await loadFGMTokenBalance();

            // 5. اکاؤنٹ چینج ایونٹ ہینڈلنگ
            window.ethereum.on('accountsChanged', (newAccounts) => {
                if (newAccounts.length > 0) {
                    currentAccount = newAccounts[0];
                    console.log('Account changed to:', currentAccount);
                    loadFGMTokenBalance();
                } else {
                    // ڈسکیکٹ ہو گیا
                    updateWalletStatus(false);
                    currentAccount = null;
                }
            });

            return true;
        } catch (error) {
            console.error("User denied account access or error during connection:", error);
            updateWalletStatus(false);
            return false;
        }
    } else {
        alert('MetaMask is not installed. Please install it to play the P2E game!');
        updateWalletStatus(false, 'MetaMask Not Found');
        return false;
    }
}

// ====================================================================
// B. FGM Token Balance Reading Logic
// ====================================================================

// 🛑 یہ صرف ایک Dummy Token ABI ہے
const FGM_TOKEN_ABI = [
    {
        "constant": true,
        "inputs": [{"name": "_owner", "type": "address"}],
        "name": "balanceOf",
        "outputs": [{"name": "balance", "type": "uint256"}],
        "type": "function"
    }
];

async function loadFGMTokenBalance() {
    if (!currentAccount || !web3) {
        console.warn("Wallet not connected or Web3 not initialized.");
        return;
    }

    try {
        // Smart Contract کا Instance بنائیں
        const tokenContract = new web3.eth.Contract(FGM_TOKEN_ABI, FGM_TOKEN_ADDRESS);

        // balanceOf فنکشن کو کال کریں
        const balanceWei = await tokenContract.methods.balanceOf(currentAccount).call();

        // ویلیو کو ETH سے FGM (عام طور پر 18 ڈیسیمل) میں تبدیل کریں
        const balanceFGM = web3.utils.fromWei(balanceWei, 'ether');
        
        // game.js میں گلوبل ویری ایبل کو اپ ڈیٹ کریں
        window.fgm = parseFloat(balanceFGM).toFixed(2); 

        // UI اپ ڈیٹ کریں
        if (window.updateUI) {
            window.updateUI(); 
        }

    } catch (error) {
        console.error("Error loading FGM balance:", error);
        alert("Could not load FGM balance. Check contract address or network.");
    }
}


// ====================================================================
// C. UI Update Helper
// ====================================================================

function updateWalletStatus(isConnected, message = 'Connect Wallet') {
    const connectBtn = document.getElementById('connect-wallet-btn');
    if (connectBtn) {
        connectBtn.textContent = isConnected ? '✅ Wallet Connected' : message;
        connectBtn.disabled = isConnected; // کنیکٹ ہونے کے بعد بٹن کو غیر فعال کر دیں
    }
    // اگر کنیکٹ ہو جائے، تو لوڈ FGM بیلنس کو خود ہی کال کر لیا جائے گا
}

// Global scope پر فنکشنز رکھیں تاکہ index.html انہیں استعمال کر سکے
window.connectWallet = connectWallet;
window.loadFGMTokenBalance = loadFGMTokenBalance;

// ====================================================================
// D. Initialization (Start the game)
// ====================================================================
document.addEventListener('DOMContentLoaded', () => {
    // 🛑 اس فنکشن کو game.js میں init() کے بعد کال کرنا بہتر ہو گا
    // اگر آپ چاہیں تو یہاں ایک Wallet Connect بٹن شامل کر سکتے ہیں۔
});
