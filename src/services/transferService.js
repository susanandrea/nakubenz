import accounts from '../data/accounts.json';

const DEMO_BALANCE_KEY = 'nk_demo_balance';
const DEMO_TRANSACTIONS_KEY = 'nk_demo_transactions';
const DEMO_TRANSFERS_KEY = 'nk_demo_transfers';

const defaultBaseTransactions = [
  {
    id: 'seed-1',
    date: '2026-07-10',
    time: '08:15',
    description: 'Salary Deposit',
    category: 'Income',
    amount: 3200,
    currency: 'EUR',
    status: 'Completed',
    referenceNumber: 'TRX-100001',
    merchant: 'Northwind Ltd',
    sender: 'Northwind Ltd',
    receiver: 'Marina Wishart',
    bank: 'Nordkreuz Bank',
    type: 'credit',
    balanceAfter: 3200,
  },
  {
    id: 'seed-2',
    date: '2026-07-12',
    time: '19:40',
    description: 'Grocery Store',
    category: 'Shopping',
    amount: 86.4,
    currency: 'EUR',
    status: 'Completed',
    referenceNumber: 'TRX-100002',
    merchant: 'Fresh Market',
    sender: 'Marina Wishart',
    receiver: 'Fresh Market',
    bank: 'Nordkreuz Bank',
    type: 'debit',
    balanceAfter: 3113.6,
  },
];

const checkingAccount = accounts.find((account) => account.type === 'checking');

export const DEMO_INITIAL_BALANCE = Number(checkingAccount?.balance ?? 200);

function readStorage(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  const saved = window.localStorage.getItem(key);
  if (!saved) return fallback;
  try {
    return JSON.parse(saved);
  } catch {
    return fallback;
  }
}

export function getDefaultDemoState() {
  return {
    balance: DEMO_INITIAL_BALANCE,
    transactions: defaultBaseTransactions.map((tx) => ({ ...tx })),
    transfers: [],
  };
}

export function getStoredDemoState() {
  const fallback = getDefaultDemoState();
  return {
    balance: Number(readStorage(DEMO_BALANCE_KEY, fallback.balance)) || fallback.balance,
    transactions: readStorage(DEMO_TRANSACTIONS_KEY, fallback.transactions) || fallback.transactions,
    transfers: readStorage(DEMO_TRANSFERS_KEY, fallback.transfers) || fallback.transfers,
  };
}

export function persistDemoState(balance, transactions, transfers) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(DEMO_BALANCE_KEY, String(balance));
  window.localStorage.setItem(DEMO_TRANSACTIONS_KEY, JSON.stringify(transactions));
  window.localStorage.setItem(DEMO_TRANSFERS_KEY, JSON.stringify(transfers));
}

export function resetDemoStorage() {
  if (typeof window === 'undefined') return getDefaultDemoState();
  window.localStorage.removeItem(DEMO_BALANCE_KEY);
  window.localStorage.removeItem(DEMO_TRANSACTIONS_KEY);
  window.localStorage.removeItem(DEMO_TRANSFERS_KEY);
  return getDefaultDemoState();
}

export function calculateTransferFee(amount) {
  return Math.max(0.5, Number(amount || 0) * 0.01);
}

export function calculateTotalAmount(amount) {
  return Number((Number(amount || 0) + calculateTransferFee(amount)).toFixed(2));
}

export function generateReferenceNumber() {
  return `TRX-${Math.floor(100000 + Math.random() * 900000)}`;
}

export function createTransferTransaction({ recipient, amount, bank, referenceNumber, balanceAfter, date, time, fee, totalAmount, currency = 'EUR' }) {
  return {
    id: `tx-${Date.now()}`,
    date,
    time,
    description: `Transfer to ${recipient}`,
    category: 'Bank Transfer',
    amount: -Number(amount),
    currency,
    status: 'Completed',
    referenceNumber,
    merchant: 'Bank Transfer',
    sender: 'Marina Wishart',
    receiver: recipient,
    bank,
    type: 'debit',
    balanceAfter,
    fee,
    totalAmount,
  };
}
