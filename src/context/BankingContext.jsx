import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import accounts from '../data/accounts.json';
import { createTransferTransaction, getStoredDemoState, persistDemoState, resetDemoStorage, DEMO_INITIAL_BALANCE, getDefaultDemoState } from '../services/transferService';
import { useAuth } from '../hooks/useAuth';

const BankingContext = createContext(null);

export function BankingProvider({ children }) {
  const { accountNumber } = useAuth();
  const dbKey = `nk_bank_demo_state_${accountNumber || '1002345678'}`;

  const initialCheckingBalance = Number(accounts.find((account) => account.type === 'checking')?.balance ?? DEMO_INITIAL_BALANCE);
  const [balance, setBalance] = useState(() => {
    const stored = getStoredDemoState();
    return Number.isFinite(stored.balance) ? stored.balance : initialCheckingBalance;
  });
  const [transactions, setTransactions] = useState([]);
  const [transfers, setTransfers] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = getStoredDemoState();
    setBalance(Number.isFinite(stored.balance) ? stored.balance : initialCheckingBalance);
    setTransactions(stored.transactions);
    setTransfers(stored.transfers);
    setHydrated(true);
  }, [initialCheckingBalance]);

  useEffect(() => {
    if (!hydrated) return;
    persistDemoState(balance, transactions, transfers);
  }, [balance, transactions, transfers, hydrated]);

  const pushStateToCloud = useCallback(async (newBalance, newTransactions, newTransfers, nextTimestamp) => {
    try {
      const userTransactions = newTransactions.filter(tx => !String(tx.id).startsWith('seed-'));
      const stateToSave = {
        balance: newBalance,
        transactions: userTransactions,
        transfers: newTransfers,
        lastUpdated: nextTimestamp
      };
      const valStr = encodeURIComponent(JSON.stringify(stateToSave));
      await fetch(`https://api.keyval.org/set/${dbKey}/${valStr}`);
    } catch (e) {
      console.warn("Failed to push state to cloud database:", e);
    }
  }, [dbKey]);

  const pullStateFromCloud = useCallback(async () => {
    try {
      const response = await fetch(`https://api.keyval.org/get/${dbKey}`);
      if (!response.ok) return null;
      const data = await response.json();
      if (data && data.status === 'SUCCESS' && data.val) {
        const parsed = JSON.parse(data.val);
        if (parsed && typeof parsed.balance === 'number') {
          return parsed;
        }
      }
    } catch (e) {
      console.warn("Failed to pull state from cloud database:", e);
    }
    return null;
  }, [dbKey]);

  const syncWithCloud = useCallback(async () => {
    const cloudState = await pullStateFromCloud();
    if (!cloudState) return;

    const currentTimestamp = Number(localStorage.getItem('nk_demo_last_updated') || '0');
    if (cloudState.lastUpdated > currentTimestamp) {
      setBalance(cloudState.balance);
      const seeds = getDefaultDemoState().transactions;
      const incomingUserTx = (cloudState.transactions || []).filter(tx => !String(tx.id).startsWith('seed-'));
      const mergedTransactions = [...incomingUserTx, ...seeds];
      setTransactions(mergedTransactions);
      setTransfers(cloudState.transfers || []);
      localStorage.setItem('nk_demo_last_updated', String(cloudState.lastUpdated));
      persistDemoState(cloudState.balance, mergedTransactions, cloudState.transfers || []);
    } else if (cloudState.lastUpdated < currentTimestamp) {
      const currentStored = getStoredDemoState();
      pushStateToCloud(currentStored.balance, currentStored.transactions, currentStored.transfers, currentTimestamp);
    }
  }, [pullStateFromCloud, pushStateToCloud]);

  useEffect(() => {
    if (!hydrated) return;
    syncWithCloud();
  }, [hydrated, syncWithCloud]);

  useEffect(() => {
    if (!hydrated) return;
    const interval = setInterval(() => {
      syncWithCloud();
    }, 10000);
    return () => clearInterval(interval);
  }, [hydrated, syncWithCloud]);

  useEffect(() => {
    if (!hydrated) return;
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncWithCloud();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [hydrated, syncWithCloud]);

  const value = useMemo(() => ({
    balance,
    transactions,
    transfers,
    setBalance,
    setTransactions,
    setTransfers,
    resetDemoData: () => {
      const fresh = resetDemoStorage();
      const nextTimestamp = Date.now();
      setBalance(fresh.balance);
      setTransactions(fresh.transactions);
      setTransfers(fresh.transfers);
      localStorage.setItem('nk_demo_last_updated', String(nextTimestamp));
      pushStateToCloud(fresh.balance, fresh.transactions, fresh.transfers, nextTimestamp);
    },
    submitTransfer: ({ recipient, iban, bank, amount, reference, currency = 'EUR' }) => {
      const normalizedAmount = Number(amount);
      const fee = Number((normalizedAmount * 0.01).toFixed(2));
      const totalAmount = Number((normalizedAmount + fee).toFixed(2));
      if (normalizedAmount > balance) {
        return { success: false, error: 'Insufficient funds.' };
      }

      const nextBalance = Number((balance - normalizedAmount).toFixed(2));
      const date = new Date().toISOString().slice(0, 10);
      const time = new Date().toTimeString().slice(0, 5);
      const referenceNumber = `TRX-${Math.floor(100000 + Math.random() * 900000)}`;
      const tx = createTransferTransaction({
        recipient,
        amount: normalizedAmount,
        bank,
        referenceNumber,
        balanceAfter: nextBalance,
        date,
        time,
        fee,
        totalAmount,
        currency,
      });

      const transferRecord = {
        id: tx.id,
        recipient,
        iban,
        bank,
        amount: normalizedAmount,
        fee,
        totalAmount,
        referenceNumber,
        createdAt: `${date}T${time}`,
        status: 'Completed',
      };

      const nextTx = [tx, ...transactions];
      const nextTransfersList = [transferRecord, ...transfers];

      setBalance(nextBalance);
      setTransactions(nextTx);
      setTransfers(nextTransfersList);

      const nextTimestamp = Date.now();
      localStorage.setItem('nk_demo_last_updated', String(nextTimestamp));
      persistDemoState(nextBalance, nextTx, nextTransfersList);
      pushStateToCloud(nextBalance, nextTx, nextTransfersList, nextTimestamp);

      return { success: true, referenceNumber, nextBalance, amount: totalAmount };
    },
  }), [balance, transactions, transfers, hydrated, dbKey, pushStateToCloud]);

  return <BankingContext.Provider value={value}>{children}</BankingContext.Provider>;
}

export function useBanking() {
  const context = useContext(BankingContext);
  if (!context) {
    throw new Error('useBanking must be used within a BankingProvider');
  }
  return context;
}
