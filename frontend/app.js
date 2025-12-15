// 🔧 НАСТРОЙКА: Адрес вашего контракта (ЗАМЕНИТЕ НА ВАШ!)
const CONTRACT_ADDRESS = "0x55c379b6af6394197f8F1b4f2ae7Bd74b40Cfe4D";

// ABI контракта
const CONTRACT_ABI = [
    "function transfer(address to, uint256 amount) public returns (bool)",
    "function balanceOf(address account) public view returns (uint256)",
    "function getTokenInfo() public view returns (string, string)",
    "event Transfer(address indexed from, address indexed to, uint256 amount)"
];

// Элементы страницы
const connectBtn = document.getElementById('connectBtn');
const accountInfo = document.getElementById('accountInfo');
const accountAddress = document.getElementById('accountAddress');
const balanceEl = document.getElementById('balance');
const transferForm = document.getElementById('transferForm');
const recipientInput = document.getElementById('recipient');
const amountInput = document.getElementById('amount');
const transferBtn = document.getElementById('transferBtn');
const transactionStatus = document.getElementById('transactionStatus');

// Переменные
let provider, signer, contract, userAddress;

// Подключение MetaMask
connectBtn.onclick = async () => {
    if (!window.ethereum) {
        showStatus('Установите MetaMask расширение!', 'error');
        return;
    }

    try {
        showStatus('Подключаемся к MetaMask...', 'info');
        
        provider = new ethers.BrowserProvider(window.ethereum);
        await provider.send("eth_requestAccounts", []);
        signer = await provider.getSigner();
        contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
        
        userAddress = await signer.getAddress();
        accountAddress.textContent = `${userAddress.slice(0, 6)}...${userAddress.slice(-4)}`;
        
        accountInfo.classList.remove('hidden');
        transferForm.classList.remove('hidden');
        connectBtn.textContent = '✅ Подключено';
        connectBtn.disabled = true;
        
        await updateBalance();
        showStatus('Успешно подключено!', 'success');
        
    } catch (error) {
        console.error('Ошибка подключения:', error);
        showStatus('Ошибка подключения: ' + error.message, 'error');
    }
};

// Обновление баланса
async function updateBalance() {
    if (!contract) return;
    
    try {
        const balance = await contract.balanceOf(userAddress);
        balanceEl.textContent = ethers.formatUnits(balance, 18);
    } catch (error) {
        console.error('Ошибка получения баланса:', error);
    }
}

// Перевод токенов
transferBtn.onclick = async () => {
    if (!contract) {
        showStatus('Сначала подключите MetaMask!', 'error');
        return;
    }

    const recipient = recipientInput.value.trim();
    const amount = amountInput.value;

    if (!recipient || !amount) {
        showStatus('Заполните все поля!', 'error');
        return;
    }

    if (!ethers.isAddress(recipient)) {
        showStatus('Введите корректный адрес Ethereum!', 'error');
        return;
    }

    if (Number(amount) <= 0) {
        showStatus('Введите положительное количество токенов!', 'error');
        return;
    }

    try {
        transferBtn.textContent = '⏳ Отправка...';
        transferBtn.disabled = true;
        showStatus('Отправка транзакции...', 'info');

        const amountWei = ethers.parseUnits(amount, 18);
        const transaction = await contract.transfer(recipient, amountWei);
        
        showStatus('Транзакция отправлена! Ожидаем подтверждения...', 'info');
        await transaction.wait();
        
        showStatus('✅ Перевод успешно завершен!', 'success');
        
        recipientInput.value = '';
        amountInput.value = '';
        await updateBalance();
        
    } catch (error) {
        console.error('Ошибка перевода:', error);
        showStatus('Ошибка перевода: ' + (error.reason || error.message), 'error');
    } finally {
        transferBtn.textContent = '🚀 Отправить';
        transferBtn.disabled = false;
    }
};

// Показать статус
function showStatus(message, type) {
    transactionStatus.textContent = message;
    transactionStatus.className = type;
    transactionStatus.classList.remove('hidden');
    
    if (type === 'success') {
        setTimeout(() => {
            transactionStatus.classList.add('hidden');
        }, 5000);
    }
}

// Автоподключение если уже подключен
window.addEventListener('load', async () => {
    if (window.ethereum) {
        try {
            provider = new ethers.BrowserProvider(window.ethereum);
            const accounts = await provider.send("eth_accounts", []);
            if (accounts.length > 0) {
                connectBtn.click();
            }
        } catch (error) {
            console.error('Ошибка при проверке подключения:', error);
        }
    }
});