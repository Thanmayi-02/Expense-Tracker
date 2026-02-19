// DOM Elements
const transactionForm = document.getElementById('transactionForm');
const descriptionInput = document.getElementById('description');
const amountInput = document.getElementById('amount');
const typeSelect = document.getElementById('type');
const dateInput = document.getElementById('date');
const transactionList = document.getElementById('transactionList');
const balanceEl = document.getElementById('balance');
const incomeEl = document.getElementById('income');
const expensesEl = document.getElementById('expenses');
const emptyState = document.getElementById('emptyState');

// Transactions Array
let transactions = [];

// Load Transactions from Local Storage
function loadTransactions() {
    const savedTransactions = localStorage.getItem('transactions');
    if (savedTransactions) {
        transactions = JSON.parse(savedTransactions);
        renderTransactions();
        updateSummary();
    }
}

// Save Transactions to Local Storage
function saveTransactions() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Generate Unique ID
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Format Currency
function formatCurrency(amount) {
    return '$' + Math.abs(amount).toFixed(2);
}

// Format Date
function formatDate(dateString) {
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

// Add Transaction
function addTransaction(e) {
    e.preventDefault();
    
    const description = descriptionInput.value.trim();
    const amount = parseFloat(amountInput.value);
    const type = typeSelect.value;
    const date = dateInput.value;
    
    if (!description || !amount || !type || !date) {
        alert('Please fill in all fields');
        return;
    }
    
    if (amount <= 0) {
        alert('Amount must be greater than 0');
        return;
    }
    
    const transaction = {
        id: generateId(),
        description,
        amount: type === 'income' ? amount : -amount,
        type,
        date,
        createdAt: Date.now()
    };
    
    transactions.unshift(transaction);
    saveTransactions();
    renderTransactions();
    updateSummary();
    
    // Reset form
    transactionForm.reset();
}

// Delete Transaction
function deleteTransaction(id) {
    if (confirm('Are you sure you want to delete this transaction?')) {
        transactions = transactions.filter(t => t.id !== id);
        saveTransactions();
        renderTransactions();
        updateSummary();
    }
}

// Update Summary
function updateSummary() {
    const income = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    
    const balance = income - expenses;
    
    balanceEl.textContent = formatCurrency(balance);
    incomeEl.textContent = formatCurrency(income);
    expensesEl.textContent = formatCurrency(expenses);
    
    // Color balance based on positive/negative
    if (balance >= 0) {
        balanceEl.style.color = '#51cf66';
    } else {
        balanceEl.style.color = '#ff6b6b';
    }
}

// Render Transactions
function renderTransactions() {
    transactionList.innerHTML = '';
    
    if (transactions.length === 0) {
        emptyState.classList.remove('hidden');
        return;
    }
    
    emptyState.classList.add('hidden');
    
    transactions.forEach(transaction => {
        const li = document.createElement('li');
        li.className = `transaction-item ${transaction.type}`;
        
        const sign = transaction.type === 'income' ? '+' : '-';
        
        li.innerHTML = `
            <div class="transaction-info">
                <div class="transaction-desc">${transaction.description}</div>
                <div class="transaction-date">${formatDate(transaction.date)}</div>
            </div>
            <div class="transaction-amount ${transaction.type}">
                ${sign}${formatCurrency(transaction.amount)}
            </div>
            <button class="delete-btn" onclick="deleteTransaction('${transaction.id}')">Delete</button>
        `;
        
        transactionList.appendChild(li);
    });
}

// Set today's date as default
function setDefaultDate() {
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;
}

// Event Listeners
transactionForm.addEventListener('submit', addTransaction);

// Initialize App
setDefaultDate();
loadTransactions();
