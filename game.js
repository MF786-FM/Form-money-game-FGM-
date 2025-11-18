// game.js
// =========================================================
// SECTION 1: Game Data, Variables, & Definitions
// =========================================================

// 🛑 ثابت (CONSTANTS) - گیم کے بنیادی اصول
const UPDATE_INTERVAL = 1000; // 1 سیکنڈ (گیم لوپ کی رفتار)
const MAX_FARM_SOIL = 75;    // زیادہ سے زیادہ Soil کی حد
const FARM_UPGRADE_COST = 5; // ایک اپ گریڈ کی لاگت (5 FGM)
const SOIL_PER_UPGRADE = 2;  // ہر اپ گریڈ میں 2 Soil شامل ہوں گے
const INITIAL_FARM_SOIL = 6; // شروع میں 6 Soil ہوں گے
const RATE_FGM_TO_COINS = 100; // ایکسچینج ریٹ

// پلاٹ سائز (CSS سے میل کھاتا ہے)
const PLOT_SIZE = 50; 
const PLOT_GAP = 10;
const PLOTS_PER_ROW = 5; // ہمیشہ 5 Plot فی لائن

// 🛑 ٹول Durability
const TOOL_DURABILITY = 25;   // عام ٹولز کی Durability
const NFT_TOOL_DURABILITY = 300; // NFT ٹولز کی Durability

// 🛑 متغیرات (VARIABLES) - گیم کی موجودہ حالت
let coins = 500;
let fgm = 50.00; 
let currentScreen = 'farm';     
let previousScreen = 'farm';    
// Soil/Plots: صرف Farm کے لیے
let farmSoilCount = INITIAL_FARM_SOIL; 

// 🛑 گلوبل ویری ایبلز کو Modal ڈیٹا کے لیے (صاف کرنے کے لیے چھوڑ دیا گیا)
let modalItemData = null; 
let modalTransactionType = null; 
let modalItemType = null; 

// Plot کا بنیادی سٹرکچر
function createNewPlot() {
    return { isGrowing: false, isWatered: false, readyTime: 0, seed: null, stage: 0 }; // stage شامل کیا گیا
}

// Farm Plots کا ڈیٹا (سائز: farmSoilCount)
let farmPlots = Array(farmSoilCount).fill(0).map(() => createNewPlot()); 


// 🛑 انوینٹری: ٹولز اور ریسورسز
let inventory = {
    // 1. ٹولز (نام: Durability) - Axe اور NFT Axe ہٹائے گئے
    'Hand': Infinity, 
    'Shears': 0, 'Water Can': 0, 'Spade': 0, 
    // NFT Tools 
    'NFT Shears': 0, 'NFT Water Can': 0,

    // 2. Seeds (Tree Seed ہٹایا گیا)
    'Wheat Seed': 10, 'Corn Seed': 5,
    'Carrot Seed': 5, 'Potato Seed': 5, 'Onion Seed': 5,
    
    // 3. Crops & Resources (Wood ہٹایا گیا)
    'Wheat': 0, 'Corn': 0,
    'Carrot': 0, 'Potato': 0, 'Onion': 0,
};

let selectedItem = 'Hand'; 
let selectedItemType = 'Tool'; 


// 🛑 آئٹم کی تعریفیں
const ITEM_EMOJIS = {
    'Hand': '✋',
    'Spade': '⛏️', 
    'Shears': '✂️', 'Water Can': '💧', 
    'NFT Shears': '✨✂️', 'NFT Water Can': '✨💧', 
    // نئے بیج اور فصلیں
    'Wheat Seed': '🌾', 'Corn Seed': '🌽',
    'Carrot Seed': '🥕', 'Potato Seed': '🥔', 'Onion Seed': '🧅',
    'Wheat': '🌾', 'Corn': '🌽',
    'Carrot': '🥕', 'Potato': '🥔', 'Onion': '🧅',
};

const SEEDS = {
    'Wheat Seed': { 
        name: 'Wheat', time: 0.5 * 60 * 1000, 
        buyCoins: 2, sellCoins: 7, sellFGM: 0, 
        product: 'Wheat', 
        emoji: '🌱',             
        productEmoji: '🌾'      
    },
    'Corn Seed': { 
        name: 'Corn', time: 1 * 60 * 1000, 
        buyCoins: 4, sellCoins: 12, sellFGM: 0,
        product: 'Corn', 
        emoji: '🌱', 
        productEmoji: '🌽'      
    },

    'Carrot Seed': { 
        name: 'Carrot', time: 15 * 60 * 1000, 
        buyCoins: 8, sellCoins: 15, sellFGM: 0, 
        product: 'Carrot', 
        emoji: '🌱', 
        productEmoji: '🥕'       
    },
    'Potato Seed': { 
        name: 'Potato', time: 30 * 60 * 1000, 
        buyCoins: 15, sellCoins: 25, sellFGM: 0, 
        product: 'Potato', 
        emoji: '🌱', 
        productEmoji: '🥔'       
    },
    'Onion Seed': { 
        name: 'Onion', time: 45 * 60 * 1000, 
        buyCoins: 30, sellCoins: 45, sellFGM: 2.5, 
        product: 'Onion', 
        emoji: '🌱', 
        productEmoji: '🧅'       
    },
};

const SELLABLE_PRODUCTS = {
     'Wheat': { emoji: '🌾', sellCoins: 7, sellFGM: 0.01 }, 
    'Corn': { emoji: '🌽', sellCoins: 12, sellFGM: 0.02 },
    'Carrot': { emoji: '🥕', sellCoins: 15, sellFGM: 0.05 },
    'Potato': { emoji: '🥔', sellCoins: 25, sellFGM: 0.08 },
    'Onion': { emoji: '🧅', sellCoins: 45, sellFGM: 0.10 },
};


// 🛑 Tool/NFT Tool Definitions 
const TOOLS = {
    'Shears': { buyCoins: 50, type: 'Crop Tool', durability: TOOL_DURABILITY, emoji: '✂️' },
    'Water Can': { buyCoins: 50, type: 'Water Tool', durability: TOOL_DURABILITY, emoji: '💧' },
    'Spade': { buyCoins: 20, type: 'Misc Tool', durability: TOOL_DURABILITY, emoji: '⛏️' }, 
};

const NFT_TOOLS = {
    'NFT Shears': { buyFGM: 5, type: 'Crop Tool', durability: NFT_TOOL_DURABILITY, emoji: '✨✂️' },
    'NFT Water Can': { buyFGM: 5, type: 'Water Tool', durability: NFT_TOOL_DURABILITY, emoji: '✨💧' },
};

// =========================================================
// SECTION 1.5: Modal Control Functions (Buy/Sell Fixed)
// =========================================================
function handleBuyFixed(itemKey, quantity, costType) {
    const itemData = SEEDS[itemKey] || TOOLS[itemKey] || NFT_TOOLS[itemKey];
    if (!itemData || quantity <= 0 || isNaN(quantity)) {
        console.log("Invalid item or quantity.");
        return;
    }

    const costPerItem = costType === 'coins' ? itemData.buyCoins : itemData.buyFGM;
    const totalCost = quantity * costPerItem;

    if (costPerItem === undefined || costPerItem === 0) {
         alert(`This item is not for sale with ${costType}.`);
         return;
    }
    
    let isSuccess = false;
    
    if (costType === 'coins') {
        if (coins >= totalCost) {
            coins -= totalCost;
            isSuccess = true;
        } else {
            alert("Insufficient Coins!");
        }
    } else if (costType === 'fgm') {
        if (fgm >= totalCost) {
            fgm -= totalCost;
            isSuccess = true;
        } else {
            alert("Insufficient FGM!");
        }
    }
    
    if (isSuccess) {
        // Inventory Update Logic
        if (TOOLS[itemKey] || NFT_TOOLS[itemKey]) {
            inventory[itemKey] = (inventory[itemKey] || 0) + quantity * (itemData.durability || 1);
        } else {
            inventory[itemKey] = (inventory[itemKey] || 0) + quantity;
        }
        
        const currencyEmoji = costType === 'coins' ? '💰' : 'FGM';
        const costDisplay = costType === 'coins' ? totalCost.toFixed(0) : totalCost.toFixed(2);
        
        alert(`Bought ${quantity} x ${itemData.name || itemKey} for ${costDisplay} ${currencyEmoji}.`);
        
        updateUI();
        drawShopItems(); 
        drawNFTShopItems(); 
    }
}

function handleSellFixed(productKey, quantity, sellType) { 
    const availableAmount = inventory[productKey] || 0;
    const sellData = SELLABLE_PRODUCTS[productKey];

    // 🛑 0. ناکامی: ابتدائی چیک (Initial Checks)
    if (!sellData || quantity <= 0 || quantity > availableAmount) {
        // 🔊 Alert آواز
        playSound('alert.mp3'); 
        alert("Invalid quantity or insufficient items to sell.");
        return;
    }
    
    let totalEarningCoins = 0;
    let totalEarningFGM = 0;
    let currencyDisplay = '';
    let isSuccess = false;
    
    // 🛑 صرف مطلوبہ کرنسی کے لیے آمدنی کا حساب لگائیں
    if (sellType === 'coins') {
        // صرف Coins کے لیے بیچ رہے ہیں
        if (sellData.sellCoins > 0) {
            totalEarningCoins = quantity * sellData.sellCoins;
            coins += totalEarningCoins;
            currencyDisplay = `${totalEarningCoins.toFixed(0)} 💰 Coins`;
            isSuccess = true;
        } else {
             // 🔊 Alert آواز
             playSound('alert.mp3'); 
             alert(`This item cannot be sold for Coins.`);
             return;
        }
    } else if (sellType === 'fgm') {
        // صرف FGM کے لیے بیچ رہے ہیں
        if (sellData.sellFGM > 0) {
            totalEarningFGM = quantity * sellData.sellFGM;
            fgm += totalEarningFGM;
            currencyDisplay = `${totalEarningFGM.toFixed(2)} FGM`; 
// یا اگر آپ بالکل مختصر ڈسپلے چاہتے ہیں تو:
// currencyDisplay = `${totalEarningFGM.toFixed(2)} FGM`; 
;
            isSuccess = true;
        } else {
             // 🔊 Alert آواز
             playSound('alert.mp3'); 
             alert(`This item cannot be sold for FGM.`);
             return;
        }
    } else {
        // 🔊 Alert آواز
        playSound('alert.mp3'); 
        alert("Invalid sell type specified.");
        return;
    }
    
    // --- فروخت کامیاب ہونے پر انوینٹری اپ ڈیٹ کریں ---
    
    if (isSuccess) {
        inventory[productKey] -= quantity;
        
        if (inventory[productKey] <= 0) {
            delete inventory[productKey];
        }
        
        // 🔊 کامیابی کی آواز: Coins/FGM آمدنی پر
        playSound('coin.mp3', 0.5); 

        // 📝 کامیابی کا الرٹ انگریزی میں
        alert(`Sold ${quantity} x ${productKey} for ${currencyDisplay}.`);

        updateUI();
        updateShopSellScreen(); 
    }
}


// =========================================================
// SECTION 2: Core Game Functions (Init, Loop, Save, Load)
// =========================================================

function initGame() {
    
    // 1. Modal کی ہارڈ ڈس ایبلنگ 
    const quantityModal = document.getElementById('quantity-modal');
    if (quantityModal) {
         quantityModal.style.setProperty('display', 'none', 'important'); 
    }
    
    // 2. محفوظ شدہ ڈیٹا لوڈ کریں
    loadGame(); 
    
    // 3. لوڈ ہونے کے بعد Modal کو یقینی بنائیں کہ وہ بند ہے
    if (quantityModal) {
         quantityModal.style.setProperty('display', 'none', 'important'); 
    }

    // 🛑 4. تمام سکرینز کو انیشیئلائز کریں
    drawPlots('farm', farmPlots, farmSoilCount); 
    
    drawShopItems(); 
    drawNFTShopItems(); 
    updateShopSellScreen(); 
    
    // 5. UI ویری ایبلز کو پہلی بار اپ ڈیٹ کریں
    updateUI();
    
    // 🛑 مسئلہ کا حل: Selected Item Display کو پہلی بار اپ ڈیٹ کریں
    updateSelectedItemDisplay(); 
    
    // 6. ڈیفالٹ اسکرین لوڈ کریں
    showScreen(currentScreen); 
    
    // 7. Game Loop شروع کریں - ہر 1 سیکنڈ بعد چلے گا
    setInterval(gameLoop, UPDATE_INTERVAL); 
    
    // 🛑 8. بیک گراؤنڈ میوزک کا صرف والیوم سیٹ کریں (Play کی کوشش نہ کریں)
    const music = document.getElementById('background-music');
    if (music) {
        music.volume = 0.2; // والیوم 20% پر سیٹ کریں
        // music.play().catch(...) کو ہٹا دیا گیا ہے
    }
}



function gameLoop() {
    
    // 1. فصلوں کی بڑھوتری چیک کریں (صرف فارم)
    handleCropGrowth(farmPlots, 'farm');
    
    // 2. UI کو اپ ڈیٹ کریں
    updateUI();
    
    // 3. ہر 60 سیکنڈ (60000ms) بعد گیم محفوظ کریں
    if (Date.now() % 6000 < UPDATE_INTERVAL) { 
        saveGame();
    }
}

function handleCropGrowth(plotsArray, type) {
    
    if (type !== 'farm') return;

    plotsArray.forEach(plot => {
        
        if (plot.isGrowing && plot.isWatered && plot.readyTime > 0) {
            
            if (Date.now() >= plot.readyTime) {
                // تیار ہے، stage کو 4 پر سیٹ کر دیتے ہیں (Harvest Ready کے لیے)
                plot.stage = 4;
            } else {
                const seedTime = SEEDS[plot.seed].time;
                const timeElapsed = Date.now() - (plot.readyTime - seedTime);
                
                if (seedTime > 0) {
                    const progressRatio = timeElapsed / seedTime; 
                    
                    if (progressRatio >= 0.9) {
                        plot.stage = 3; 
                    } else if (progressRatio >= 0.5) {
                        plot.stage = 2; 
                    } else {
                        plot.stage = 1; 
                    }
                }
            }
        }
    });
}

// ---------------------------------------------------------
// 💾 Save/Load Functions (Tree Farm لاجک ہٹائی گئی)
// ---------------------------------------------------------

function saveGame() {
    const gameState = {
        coins: coins,
        fgm: fgm,
        currentScreen: currentScreen,
        inventory: inventory,
        farmSoilCount: farmSoilCount,
        farmPlots: farmPlots,
    };
    
    localStorage.setItem('fgm_game_data', JSON.stringify(gameState));
    
    console.log("Game state saved to localStorage.");
}


function loadGame() {
    const savedState = localStorage.getItem('fgm_game_data');
    
    if (savedState) {
        const gameData = JSON.parse(savedState);
        
        // کور ویری ایبلز کو لوڈ کریں
        coins = gameData.coins || 500;
        fgm = gameData.fgm || 50.00;
        currentScreen = gameData.currentScreen || 'farm';
        inventory = { ...inventory, ...gameData.inventory }; 
        
        farmSoilCount = gameData.farmSoilCount || INITIAL_FARM_SOIL;
        
        // Farm Plots کو لوڈ کریں
        farmPlots = gameData.farmPlots || [];
        
        console.log("Game Loaded Successfully!");
    } else {
        console.log("No saved game found. Starting new game.");
    }
}
// =========================================================
// SECTION 3: UI Update & Plot Drawing
// =========================================================

function updateUI() {
    // 1. Header Stats
    document.getElementById('coins-display').textContent = coins;
    document.getElementById('fgm-display').textContent = fgm.toFixed(2);
    
    // 2. Plot Grids کو اپ ڈیٹ کریں
    drawPlots('farm', farmPlots, farmSoilCount);
    
    // 3. Farm Upgrade کو اپ ڈیٹ کریں
    updateFarmUpgradeUI();
    
    // 4. Selected Item Display
    updateSelectedItemDisplay();
    
    // 5. موجودہ اسکرین کے لیے مخصوص UI اپ ڈیٹ (صرف ضرورت پڑنے پر)
    if (currentScreen === 'shop') updateShopSellScreen(); 
    if (currentScreen === 'inventory') drawInventoryItems();
}

// 🛑 Plot Grid کو ڈرا کرنے والا فنکشن (صرف Farm کے لیے تبدیل کیا گیا)
function drawPlots(type, plotsArray, soilCount) {
    if (type !== 'farm') return; // صرف فارم کو ڈرا کریں

    const containerId = 'farm-plots-container';
    const container = document.getElementById(containerId);
    if (!container) return;

    const rows = Math.ceil(soilCount / PLOTS_PER_ROW);
    
    // CSS Variables سیٹ کریں
    container.style.setProperty('--plot-size', `${PLOT_SIZE}px`);
    container.style.gridTemplateRows = `repeat(${rows}, ${PLOT_SIZE}px)`; 
    container.style.gridTemplateColumns = `repeat(${PLOTS_PER_ROW}, ${PLOT_SIZE}px)`; 
    
    container.innerHTML = '';
    
    // Plots ڈرا کریں
    for (let index = 0; index < soilCount; index++) {
        const plot = plotsArray[index];
        const plotEl = document.createElement('div');
        plotEl.classList.add('plot');
        plotEl.id = `farmPlot_${index}`; // 'farm' استعمال کریں

        plotEl.onclick = () => handlePlotInteraction(index, 'farm'); 
        
        let icon = '';
        let statusText = ''; 
        let seedData = null;

        if (plot.isGrowing) {
            seedData = SEEDS[plot.seed];
            
            if (!plot.isWatered) {
                plotEl.classList.add('needs-water');
                icon = '💧'; 
                statusText = "Needs Water!"; 
            } 
            else if (plot.stage === 4) { // stage 4 = Harvest Ready (gameLoop سے سیٹ ہوا)
                plotEl.classList.add('ready-to-harvest');
                icon = `${seedData.productEmoji} ✨`; 
                statusText = "Harvest Ready!"; 
            } 
            else if (plot.stage > 0) { // growing stages 1-3
                const timeLeft = plot.readyTime - Date.now();
                const minutes = Math.floor(timeLeft / (1000 * 60));
                const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);

                icon = `${seedData.emoji}`;
                statusText = `${minutes}m ${seconds}s`;
            }
        } else {
            icon = ''; // خالی پلاٹ
            statusText = "";
        }

        plotEl.innerHTML = `
            <span class="plot-icon">${icon}</span>
            <span class="plot-status-text">${statusText}</span>
        `;
        container.appendChild(plotEl);
    }
}

function updateFarmUpgradeUI() {
    const totalSoil = farmSoilCount;
    const isMax = totalSoil >= MAX_FARM_SOIL;
    
    document.getElementById('farm-soil-count').textContent = totalSoil;
    const upgradeBtn = document.getElementById('farm-upgrade-btn');
    const maxMsg = document.getElementById('farm-max-msg');

    if (isMax) {
        upgradeBtn.style.display = 'none';
        maxMsg.style.display = 'block';
    } else {
        upgradeBtn.style.display = 'block';
        maxMsg.style.display = 'none';
        document.getElementById('farm-cost').textContent = `${FARM_UPGRADE_COST} 💎 FGM (Adds ${SOIL_PER_UPGRADE} Soil)`;
    }
}
// =========================================================
// SECTION 4: Interaction Logic (Plot, Shop, Inventory)
// =========================================================

// ---------------------------------------------------------
// 🚜 Plot Interaction (صرف Farm لاجک رکھی گئی)
// ---------------------------------------------------------
function handlePlotInteraction(index, type) {
    // اب صرف type === 'farm' کا استعمال ہو گا
    if (type !== 'farm') return;

    const plots = farmPlots;
    const plot = plots[index];

    const selectedItemName = selectedItem;
    const selectedItemData = TOOLS[selectedItemName] || NFT_TOOLS[selectedItemName];

    const currentToolDurability = inventory[selectedItemName];

    // 🛑 0. ٹول ٹوٹنے پر الرٹ کی آواز
    if (selectedItemData && selectedItemName !== 'Hand' && currentToolDurability <= 0) {
        playSound('alert.mp3'); 
        alert(`Your tool (${selectedItemName}) is broken! Please replace or repair it.`);
        return;
    }

    // 🛑 یوزر انٹریکشن پر میوزک کو چلانے کی کوشش کریں (اگر پہلے شامل نہ کیا ہو)
    if (!musicIsPlaying) {
        toggleMusic(); 
    }

    switch (selectedItemName) {
        // 🛑 1. پودے لگانا (Seeds)
        case 'Wheat Seed':
        case 'Corn Seed':
        case 'Carrot Seed':
        case 'Potato Seed':
        case 'Onion Seed':
        
            if (!plot.isGrowing && inventory[selectedItemName] > 0) {
                // صرف Farm Seed کو یہاں اجازت ہے
                plot.isGrowing = true;
                plot.seed = selectedItemName;
                plot.readyTime = 0; 
                plot.isWatered = false; 
                plot.stage = 0; 

                inventory[selectedItemName] -= 1;
                updateUI();
                
                // 🔊 کامیابی کی آواز: بیج لگانا
                playSound('seedplant.mp3', 0.6); 
                
            } else {
                // 🔊 ناکامی کی آواز: الرٹ
                playSound('alert.mp3'); 
                alert("This plot is already in use or you don't have enough seeds.");
            }
            break;

        // 🛑 2. پانی دینا (Water Can)
        case 'Water Can':
        case 'NFT Water Can':
            if (plot.isGrowing) {
                if (!plot.isWatered) {
                    
                    plot.isWatered = true;
                    const seedGrowthTime = SEEDS[plot.seed].time; 
                    plot.readyTime = Date.now() + seedGrowthTime; 
                    
                    deductToolDurability(selectedItemName, 1);
                    updateUI();
                    
                    // 🔊 کامیابی کی آواز: پانی دینا
                    playSound('watering.mp3'); 
                    
                } else {
                    // 🔊 ناکامی کی آواز: الرٹ
                    playSound('alert.mp3'); 
                    alert("This plant does not need water right now.");
                }
            }
            break;

        // 🛑 3. کٹائی کرنا (Shears/NFT Shears)
        case 'Shears':
        case 'NFT Shears':
            if (plot.isGrowing && plot.stage === 4) { 
                
                const productKey = SEEDS[plot.seed].product;
                inventory[productKey] = (inventory[productKey] || 0) + 1;
                
                plots[index] = createNewPlot();
                deductToolDurability(selectedItemName, 1);
                
                updateUI();
                
                // 🔊 کامیابی کی آواز: کٹائی
                playSound('harvest.mp3'); 
                
            } else if (plot.isGrowing) {
                // 🔊 ناکامی کی آواز: الرٹ
                playSound('alert.mp3'); 
                 alert("This plant is not ready for harvest yet. (Or needs water)");
            }
            break;

        // 🛑 4. بیج نکالنا (Spade)
        case 'Spade':
            if (plot.isGrowing) {
                const confirmRemove = confirm(`Do you want to remove ${SEEDS[plot.seed].name}? You will gain nothing.`);
                if (confirmRemove) {
                    plots[index] = createNewPlot(); 
                    deductToolDurability(selectedItemName, 1);
                    updateUI();
                    
                    // 🔊 کامیابی کی آواز: بیج نکالنا (Harvest کو بھی استعمال کر سکتے ہیں یا کوئی دوسری چھوٹی آواز)
                    playSound('harvest.mp3'); 
                    alert("Seed successfully removed.");
                }
            } else {
                 // 🔊 ناکامی کی آواز: الرٹ
                 playSound('alert.mp3'); 
                 alert("This plot is empty; there is nothing to remove.");
            }
            break;

        // 🛑 5. Hand (ڈیفالٹ انٹرایکشن)
        case 'Hand':
        default:
            // 🔊 ناکامی کی آواز: الرٹ
            playSound('alert.mp3'); 
            if (plot.isGrowing) {
                if (!plot.isWatered) {
                     alert(`Crop needs water before it can start growing.`);
                } else if (plot.stage === 4) {
                    alert(`Plant is ready! Select the Shears (✂️) tool to harvest.`);
                } else {
                    const timeLeft = plot.readyTime - Date.now();
                    alert(`Crop is growing. Time left: ${Math.floor(timeLeft / 60000)} minutes ${Math.floor((timeLeft % 60000) / 1000)} seconds.`);
                }
            } else {
                alert("Needs Seeds. Select a seed from your Inventory to plant.");
            }
            break;
    }
    drawPlots('farm', farmPlots, farmSoilCount);
}

// ---------------------------------------------------------
// 🔨 Tool Durability Logic
// ---------------------------------------------------------

function deductToolDurability(toolName, amount) {
    if (toolName === 'Hand') return;
    
    inventory[toolName] -= amount;
    
    if (inventory[toolName] <= 0) {
        inventory[toolName] = 0; 
        
        if (selectedItem === toolName) {
            selectedItem = 'Hand';
            updateSelectedItemDisplay();
            
            // 🔊 آواز: ٹول ٹوٹنے پر الرٹ کی آواز شامل کریں
            playSound('alert.mp3'); 
            
            // 📝 الرٹ میسج انگریزی میں
            alert(`${toolName} is broken! Please replace or repair it.`);
        }
    }
}


// ---------------------------------------------------------
// 🛒 Shop & Buy Logic (تبدیل شدہ)
// ---------------------------------------------------------

function drawShopItems() {
    drawShopSeeds();
    drawShopTools();
    updateShopSellScreen(); 
}

function drawShopSeeds() {
    const seedContainer = document.getElementById('buy-seeds-container');
    if (!seedContainer) return;
    seedContainer.innerHTML = '';
    
    for (const seedId in SEEDS) {
        if (SEEDS[seedId].product) { 
            const seedData = SEEDS[seedId];
            const itemEl = document.createElement('div');
            itemEl.classList.add('shop-item');
            
            const cost = seedData.buyCoins;
            const costType = 'coins'; 
            
            itemEl.innerHTML = `
                <span class="item-icon">${ITEM_EMOJIS[seedId]}</span>
                <span class="item-name">${seedData.name} Seed</span>
                <div class="fixed-buy-group">
                    <button onclick="handleBuyFixed('${seedId}', 1, '${costType}')">
                        Buy 1 - ${cost * 1} 💰
                    </button>
                    <button onclick="handleBuyFixed('${seedId}', 10, '${costType}')">
                        Buy 10 - ${cost * 10} 💰
                    </button>
                </div>
            `;
            seedContainer.appendChild(itemEl);
        }
    }
}

function drawShopTools() {
    const toolContainer = document.getElementById('buy-tools-container');
    if (!toolContainer) return;
    toolContainer.innerHTML = '';
    
    for (const toolId in TOOLS) {
        const toolData = TOOLS[toolId];
        const currentDurability = inventory[toolId] || 0; 
        
        const itemEl = document.createElement('div');
        itemEl.classList.add('shop-item');
        
        const toolCost = toolData.buyCoins;
        const toolItemKey = toolId;
        const costType = 'coins'; 
        
        itemEl.innerHTML = `
            <span class="item-icon">${toolData.emoji}</span>
            <span class="item-name">${toolId}</span>
            <span class="item-count">Durability: ${currentDurability} / ${toolData.durability || '?' }</span>
            <div class="fixed-buy-group">
                <button onclick="handleBuyFixed('${toolItemKey}', 1, '${costType}')">
                    Buy 1 (New) - ${toolCost * 1} 💰
                </button>
                <button onclick="handleBuyFixed('${toolItemKey}', 10, '${costType}')">
                    Buy 10 (New) - ${toolCost * 10} 💰
                </button>
            </div>
        `;
        toolContainer.appendChild(itemEl);
    }
}


// ---------------------------------------------------------
// 💰 Sell Logic
// ---------------------------------------------------------

function updateShopSellScreen() {
    const coinsContainer = document.getElementById('sell-for-coins-container');
    const fgmContainer = document.getElementById('sell-for-fgm-container');
    
    if (!coinsContainer || !fgmContainer) return;

    coinsContainer.innerHTML = '';
    fgmContainer.innerHTML = '';
    
    let hasSellableCoinsItems = false;
    let hasSellableFGMItems = false;

    for (const productId in SELLABLE_PRODUCTS) {
        const sellAmount = inventory[productId] || 0; 
        
        if (sellAmount > 0) {
            const productData = SELLABLE_PRODUCTS[productId]; 
            const sellData = SELLABLE_PRODUCTS[productId];
            const maxSell = sellAmount;
            
            // --- Coins Section Rendering ---
            if (sellData.sellCoins > 0) {
                hasSellableCoinsItems = true;
                const coins1 = sellData.sellCoins * 1;
                const coins10 = sellData.sellCoins * 10;
                
                let html = `
                    <span class="item-icon">${productData.emoji}</span>
                    <span class="item-name">${productId} (x${sellAmount})</span>
                    <div class="fixed-sell-group">
                        
                        ${maxSell >= 1 ? 
                            `<button onclick="handleSellFixed('${productId}', 1, 'coins')">
                                Sell 1 for ${coins1.toFixed(0)} 💰
                            </button>` : ''}
                        
                        ${maxSell >= 10 ? 
                            `<button onclick="handleSellFixed('${productId}', 10, 'coins')">
                                Sell 10 for ${coins10.toFixed(0)} 💰
                            </button>` : ''}
                            
                        ${(maxSell > 0 && maxSell < 10) ? 
                            `<button onclick="handleSellFixed('${productId}', ${maxSell}, 'coins')">
                                Sell All (${maxSell}) for ${(maxSell * sellData.sellCoins).toFixed(0)} 💰
                            </button>` : ''}
                    </div>
                `;
                const itemEl = document.createElement('div');
                itemEl.classList.add('shop-item', 'sell-item');
                itemEl.innerHTML = html;
                coinsContainer.appendChild(itemEl);
            }

            // --- FGM Section Rendering ---
            if (sellData.sellFGM > 0) {
                hasSellableFGMItems = true;
                const fgm1 = sellData.sellFGM * 1;
                const fgm10 = sellData.sellFGM * 10;

                let html = `
                    <span class="item-icon">${productData.emoji}</span>
                    <span class="item-name">${productId} (x${sellAmount})</span>
                    <div class="fixed-sell-group">
                        
                        ${maxSell >= 1 ? 
                            `<button onclick="handleSellFixed('${productId}', 1, 'fgm')">
                                Sell 1 for ${fgm1.toFixed(2)} 💎
                            </button>` : ''}
                        
                        ${maxSell >= 10 ? 
                            `<button onclick="handleSellFixed('${productId}', 10, 'fgm')">
                                Sell 10 for ${fgm10.toFixed(2)} 💎
                            </button>` : ''}
                            
                        ${(maxSell > 0 && maxSell < 10) ? 
                            `<button onclick="handleSellFixed('${productId}', ${maxSell}, 'fgm')">
                                Sell All (${maxSell}) for ${(maxSell * sellData.sellFGM).toFixed(2)} 💎
                            </button>` : ''}
                    </div>
                `;
                const itemEl = document.createElement('div');
                itemEl.classList.add('shop-item', 'sell-item');
                itemEl.innerHTML = html;
                fgmContainer.appendChild(itemEl);
            }
        }
    }
    
    if (!hasSellableCoinsItems) {
        coinsContainer.innerHTML = '<p style="padding: 10px; color: #999;">You have no items that can be sold for Coins.</p>';
    }
    if (!hasSellableFGMItems) {
        fgmContainer.innerHTML = '<p style="padding: 10px; color: #999;">You have no items that can be sold for FGM.</p>';
    }
}



// ---------------------------------------------------------
// 💎 NFT Shop Logic
// ---------------------------------------------------------

function drawNFTShopItems() {
    const nftContainer = document.getElementById('nft-shop-items-container');
    if (!nftContainer) return;
    nftContainer.innerHTML = '';
    
    for (const toolId in NFT_TOOLS) {
        const toolData = NFT_TOOLS[toolId];
        const currentDurability = inventory[toolId] || 0;
        
        const itemEl = document.createElement('div');
        itemEl.classList.add('shop-item');
        
        const cost = toolData.buyFGM; 
        const costType = 'fgm';
        const toolItemKey = toolId;
        
        if (cost === undefined || cost <= 0) {
            itemEl.innerHTML = `
                <span class="item-icon">${toolData.emoji}</span>
                <span class="item-name">${toolId}</span>
                <span class="item-count">Durability: ${currentDurability} / ${toolData.durability || '?'}</span>
                <button disabled>N/A for FGM</button>
            `;
        } else {
            itemEl.innerHTML = `
                <span class="item-icon">${toolData.emoji}</span>
                <span class="item-name">${toolId}</span>
                <span class="item-count">Durability: ${currentDurability} / ${toolData.durability || '?'}</span>
                <div class="fixed-buy-group">
                    <button onclick="handleBuyFixed('${toolItemKey}', 1, '${costType}')">
                        Buy 1 - ${cost * 1.00} 💎
                    </button>
                    <button onclick="handleBuyFixed('${toolItemKey}', 10, '${costType}')">
                        Buy 10 - ${(cost * 10).toFixed(2)} 💎
                    </button>
                </div>
            `;
        }
        
        nftContainer.appendChild(itemEl);
    }
}
// ---------------------------------------------------------
// 🎒 Inventory and Selection
// ---------------------------------------------------------

function drawInventoryItems() {
    const toolContainer = document.getElementById('inventory-tools-container');
    const seedContainer = document.getElementById('inventory-seeds-container');
    const cropContainer = document.getElementById('inventory-crops-container');

    toolContainer.innerHTML = '';
    seedContainer.innerHTML = '';
    cropContainer.innerHTML = '';

    for (const itemId in inventory) {
        const count = inventory[itemId];
        
        if (count > 0 || itemId === 'Hand') { 
            
            const itemData = SEEDS[itemId] || TOOLS[itemId] || NFT_TOOLS[itemId] || { name: itemId, emoji: ITEM_EMOJIS[itemId] };
            const isTool = TOOLS[itemId] || NFT_TOOLS[itemId] || itemId === 'Hand';
            const isSeed = SEEDS[itemId]; 
            const isCrop = SELLABLE_PRODUCTS[itemId]; 

            let targetContainer;
            let displayCount = '';
            
            if (isTool) {
                targetContainer = toolContainer;
                const maxDurability = TOOLS[itemId] ? TOOLS[itemId].durability : (NFT_TOOLS[itemId] ? NFT_TOOLS[itemId].durability : '∞');
                displayCount = (itemId === 'Hand') ? '∞' : `D: ${count} / ${maxDurability}`;
            } else if (isSeed) {
                targetContainer = seedContainer;
                displayCount = `x${count}`;
            } else if (isCrop) {
                targetContainer = cropContainer;
                displayCount = `x${count}`;
            } else {
                continue; 
            }

            const itemEl = document.createElement('div');
            itemEl.classList.add('inventory-item');
            
            if (isTool || isSeed) {
                if (itemId === selectedItem) {
                    itemEl.classList.add('selected');
                }
                itemEl.onclick = () => selectItem(itemId);
            }
            
            const itemEmoji = ITEM_EMOJIS[itemId] || '❓';
            const itemName = itemData.name || itemId; 
            
            itemEl.innerHTML = `
                <span class="item-icon">${itemEmoji}</span>
                <span class="item-name">${itemName}</span>
                <span class="item-count">${displayCount}</span>
            `;
            
            targetContainer.appendChild(itemEl);
        }
    }
}


function selectItem(itemId) {
    selectedItem = itemId;
    updateSelectedItemDisplay();
    drawInventoryItems(); // انوینٹری کو ہائی لائٹ کے لیے دوبارہ ڈرا کریں
}

function updateSelectedItemDisplay() {
    const itemData = SEEDS[selectedItem] || TOOLS[selectedItem] || NFT_TOOLS[selectedItem] || { name: 'Hand', emoji: '✋' };
    const isTool = TOOLS[selectedItem] || NFT_TOOLS[selectedItem] || selectedItem === 'Hand';
    
    let displayCount = '';
    let itemEmoji = ITEM_EMOJIS[selectedItem] || '❓';
    
    if (isTool) {
        if (selectedItem === 'Hand') {
             displayCount = '∞';
        } else {
             const currentDurability = inventory[selectedItem] || 0;
             const maxDurability = TOOLS[selectedItem] ? TOOLS[selectedItem].durability : (NFT_TOOLS[selectedItem] ? NFT_TOOLS[selectedItem].durability : '?');
             displayCount = `${currentDurability} / ${maxDurability}`;
        }
    } else {
        const count = inventory[selectedItem] || 0;
        displayCount = `x${count}`;
    }

    document.getElementById('selected-item-name').textContent = itemData.name || selectedItem;
    document.getElementById('selected-item-count').textContent = displayCount;
    
    const iconEl = document.getElementById('selected-item-display').querySelector('.item-icon');
    if (iconEl) {
        iconEl.textContent = itemEmoji;
    }
}


// ---------------------------------------------------------
// 🌐 Utility Functions (Menu, Wallet, etc.)
// ---------------------------------------------------------
// game.js (حصہ 5: Utility Functions کے اندر شامل کریں)

function toggleInventory() {
    const inventoryScreen = document.getElementById('inventory-screen');
    const allScreens = ['farm', 'shop', 'nft-shop', 'exchange', 'inventory']; 
    
    // 1. دیکھیں کہ انوینٹری اسکرین کھلی ہے یا نہیں
    if (inventoryScreen.style.display === 'block') {
        // اگر کھلی ہے، تو اسے بند کریں اور پچھلی اسکرین پر واپس جائیں
        showScreen(previousScreen); 
    } else {
        // اگر بند ہے، تو اسے کھولیں
        
        // موجودہ اسکرین کو محفوظ کریں (اگر وہ فارم نہ ہو تو)
        if (currentScreen !== 'inventory') {
             previousScreen = currentScreen;
        }

        // تمام دیگر اسکرینوں کو بند کریں
        allScreens.forEach(id => {
            const el = document.getElementById(`${id}-screen`);
            if (el) el.style.display = 'none';
        });

        // انوینٹری کو کھولیں
        inventoryScreen.style.display = 'block';
        currentScreen = 'inventory';
        
        // Inventory کا ڈیٹا ڈرا کریں
        drawInventoryItems(); 
    }
}
// ===============================================
// AUDIO EFFECTS فنکشن
// ===============================================

function playSound(fileName, volume = 1.0) {
    // 1. نیا آڈیو آبجیکٹ بنائیں
    const audio = new Audio(`music/${fileName}`); 
    
    // 2. والیوم سیٹ کریں (ڈیفالٹ 100%)
    audio.volume = volume;
    
    // 3. آواز چلائیں
    audio.play()
        .catch(error => {
            console.warn(`Could not play sound ${fileName}:`, error);
        });
    
    // 4. چلنے کے بعد ایلیمنٹ کو صاف کر دیں تاکہ میموری محفوظ رہے
    audio.onended = () => {
        audio.remove(); 
    };
}

// game.js میں شامل کریں (Utility Functions کے پاس)
// 🛑 یہ ویری ایبل game.js کے سب سے اوپر ہونا چاہیے، کسی بھی فنکشن سے باہر
let musicIsPlaying = false; 

function toggleMusic() {
    const music = document.getElementById('background-music');
    const musicBtn = document.getElementById('play-music-btn');

    if (!music) {
        console.error("Audio element not found!");
        return;
    }

    if (musicIsPlaying) {
        // اگر چل رہا ہے تو روکیں (Pause)
        music.pause();
        musicIsPlaying = false;
        musicBtn.innerHTML = '▶️ Play Music'; // بٹن کو PLAY دکھائیں
    } else {
        // اگر رکا ہوا ہے تو چلائیں (Play)
        music.play()
            .then(() => {
                musicIsPlaying = true;
                musicBtn.innerHTML = '⏸️ Pause Music'; // بٹن کو PAUSE دکھائیں
            })
            .catch(error => {
                console.error("Music playback failed:", error);
                alert("میوزک چلانے میں مسئلہ پیش آیا۔");
            });
    }
}


/* اب openMenuModal() یا handlePlotClick() میں toggleMusic() کو کال نہ کریں۔ 
   کیونکہ بٹن ہمیشہ موجود ہے، یوزر خود اسے کنٹرول کر سکتا ہے۔ 
   اگر آپ پھر بھی چاہتے ہیں کہ پہلا کلک (جیسے Menu) اسے شروع کرے، تو یہ کریں:
*/

function openMenuModal() {
    // صرف اس صورت میں چلائیں اگر ابھی تک میوزک شروع نہ ہوا ہو
    if (!musicIsPlaying) {
        toggleMusic(); 
    }
    
    // ... (باقی openMenuModal کوڈ)
    const modal = document.getElementById('menu-modal');
    if (modal) modal.style.display = 'flex';
}


// موجودہ showScreen فنکشن کو بھی تھوڑا ایڈجسٹ کریں تاکہ یہ 'inventory' کو ہینڈل کر سکے
function showScreen(screenId) {
    
    const allScreens = ['farm', 'shop', 'nft-shop', 'exchange', 'inventory']; 
    
    // موجودہ اسکرین کو 'previousScreen' میں محفوظ کریں (اگر وہ inventory نہ ہو)
    if (currentScreen !== 'inventory' && currentScreen !== screenId) {
         previousScreen = currentScreen;
    }

    allScreens.forEach(id => {
        const el = document.getElementById(`${id}-screen`);
        if (el) {
            el.style.display = 'none';
        }
    });

    const targetScreen = document.getElementById(screenId + '-screen');
    if (targetScreen) {
        targetScreen.style.display = 'block';
        currentScreen = screenId;
    }
    
    // اگر ہم انوینٹری سے باہر آ رہے ہیں، تو اسے بھی بند کر دیں
    if (screenId !== 'inventory') {
        document.getElementById('inventory-screen').style.display = 'none';
    }
}

function openMenuModal() {
    document.getElementById('menu-modal').style.display = 'flex';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function showScreen(screenId) {
    
    const allScreens = ['farm', 'shop', 'nft-shop', 'exchange', 'inventory']; 
    
    allScreens.forEach(id => {
        const el = document.getElementById(`${id}-screen`);
        if (el) {
            el.style.display = 'none';
        }
    });

    const targetScreen = document.getElementById(screenId + '-screen');
    if (targetScreen) {
        targetScreen.style.display = 'block';
        currentScreen = screenId;
    }
}

function handleFarmExpansion() {
    const cost = FARM_UPGRADE_COST;

    // 🛑 یوزر انٹریکشن پر میوزک کو چلانے کی کوشش کریں 
    if (!musicIsPlaying) {
        toggleMusic(); 
    }
    
    // 1. حد کی جانچ
    if (farmSoilCount >= MAX_FARM_SOIL) {
        // 🔊 ناکامی کی آواز
        playSound('alert.mp3'); 
        alert("Farm capacity reached its maximum limit.");
        return;
    }
    
    // 2. FGM بیلنس کی جانچ
    if (fgm < cost) {
        // 🔊 ناکامی کی آواز
        playSound('alert.mp3'); 
        alert(`You need ${cost.toFixed(2)} 💎 FGM to buy more Soil.`);
        return;
    }

    // 🛑 3. تصدیقی ڈائیلاگ دکھائیں (انگریزی میں)
    const confirmUpgrade = confirm(
        `Do you want to upgrade your farm for ${cost.toFixed(2)} 💎 FGM? 
        
        This will add ${SOIL_PER_UPGRADE} new soil plots.`
    );
    
    // 4. اگر یوزر Yes دباتا ہے تو آگے بڑھیں
    if (confirmUpgrade) {
        
        fgm -= cost;
        
        const newSoilCount = farmSoilCount + SOIL_PER_UPGRADE;
        
        // نئے پلاٹس شامل کریں
        for (let i = 0; i < SOIL_PER_UPGRADE; i++) {
            farmPlots.push(createNewPlot());
        }
        farmSoilCount = newSoilCount;
        
        // 🔊 کامیابی کی آواز
        playSound('upgrade.mp3'); 
        
        updateUI();
        saveGame();
        
        // 📝 کامیابی کا الرٹ انگریزی میں
        alert(`Farm successfully expanded! ${SOIL_PER_UPGRADE} new plots added.`);
        
    } else {
        // 📝 کینسل الرٹ انگریزی میں
        alert("Farm upgrade cancelled.");
    }

    // 🛑 plots کو دوبارہ ڈرا کریں اور UI اپ ڈیٹ کریں
    drawPlots('farm', farmPlots, farmSoilCount); 
    updateFarmUpgradeUI();
}


// ---------------------------------------------------------
// 🔄 SECTION: Exchange / Wallet Functions
// ---------------------------------------------------------

function connectWallet() {
    alert("Wallet functionality is under development! (Simulated Wallet Connection)");
    updateUI();
}

function handleWithdraw() {
    const withdrawAmount = parseFloat(prompt("Enter amount of 💎 FGM to withdraw:"));
    
    if (isNaN(withdrawAmount) || withdrawAmount <= 0) {
        alert("Please enter a valid amount.");
        return;
    }

    if (fgm >= withdrawAmount) {
        fgm -= withdrawAmount;
        alert(`${withdrawAmount.toFixed(2)} 💎 FGM withdrawn successfully! (Simulated transaction)`);
        updateUI();
    } else {
        alert("Error: Insufficient FGM balance.");
    }
}

function handleDeposit() {
    const depositAmount = parseFloat(prompt("Enter amount of 💎 FGM to deposit:"));

    if (isNaN(depositAmount) || depositAmount <= 0) {
        alert("Please enter a valid amount.");
        return;
    }
    
    fgm += depositAmount;
    alert(`${depositAmount.toFixed(2)} 💎 FGM deposited successfully! (Simulated transaction)`);
    updateUI();
}

function buyCoinsWithFGM() {
    const RATE = RATE_FGM_TO_COINS; 
    const fgmToSpend = parseFloat(prompt(`Enter amount of 💎 FGM to convert to 💰 Coins (Rate: 1 FGM = ${RATE} Coins):`));

    if (isNaN(fgmToSpend) || fgmToSpend <= 0) {
        alert("Please enter a valid amount.");
        return;
    }

    if (fgm >= fgmToSpend) {
        fgm -= fgmToSpend;
        const coinsEarned = fgmToSpend * RATE;
        coins += coinsEarned;
        
        alert(`Successfully converted ${fgmToSpend.toFixed(2)} 💎 FGM into ${coinsEarned.toFixed(0)} 💰 Coins.`);
        updateUI();
    } else {
        alert("Error: Insufficient FGM balance for this conversion.");
    }
}


// 🛑 گیم شروع کریں
initGame();
