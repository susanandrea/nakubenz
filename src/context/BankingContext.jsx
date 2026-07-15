import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import accounts from '../data/accounts.json';
import { createTransferTransaction, getStoredDemoState, persistDemoState, resetDemoStorage, DEMO_INITIAL_BALANCE } from '../services/transferService';

const BankingContext = createContext(null);

export function BankingProvider({ children }) {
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

  const value = useMemo(() => ({
    balance,
    transactions,
    transfers,
    setBalance,
    setTransactions,
    setTransfers,
    resetDemoData: () => {
      const fresh = resetDemoStorage();
      setBalance(fresh.balance);
      setTransactions(fresh.transactions);
      setTransfers(fresh.transfers);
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

      setBalance(nextBalance);
      setTransactions((prev) => [tx, ...prev]);
      setTransfers((prev) => [transferRecord, ...prev]);
      return { success: true, referenceNumber, nextBalance, amount: totalAmount };
    },
  }), [balance, transactions, transfers, hydrated]);

  return <BankingContext.Provider value={value}>{children}</BankingContext.Provider>;
}

export function useBanking() {
  const context = useContext(BankingContext);
  if (!context) {
    throw new Error('useBanking must be used within a BankingProvider');
  }
  return context;
}
