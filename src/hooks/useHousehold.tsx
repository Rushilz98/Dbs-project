"use client";

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, Household, Expense, Bill, InventoryItem, Settlement } from '@/lib/types';
import { mockApi, initializeMockDB } from '@/lib/mock-api';

interface AppState {
  users: User[];
  household: Household | null;
  expenses: Expense[];
  bills: Bill[];
  inventory: InventoryItem[];
  settlements: Settlement[];
  currentUser: User | null;
  isLoading: boolean;
  refreshData: () => Promise<void>;
  setCurrentUser: (user: User | null) => void;
}

const HouseholdContext = createContext<AppState | undefined>(undefined);

export function HouseholdProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<User[]>([]);
  const [household, setHousehold] = useState<Household | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [bills, setBills] = useState<Bill[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAll = async () => {
    setIsLoading(true);
    try {
      const [u, h, e, b, i, s] = await Promise.all([
        mockApi.getUsers(),
        mockApi.getHousehold(),
        mockApi.getExpenses(),
        mockApi.getBills(),
        mockApi.getInventory(),
        mockApi.getSettlements()
      ]);
      setUsers(u);
      setHousehold(h);
      setExpenses(e);
      setBills(b);
      setInventory(i);
      setSettlements(s);
      
      // Auto login as Alice for demo if not logged in
      if (!currentUser && u.length > 0) {
        // try reading from localStorage to persist mock session
        const storedUserId = localStorage.getItem('mockSessionUserId');
        if (storedUserId) {
          const user = u.find(user => user.id === storedUserId);
          setCurrentUser(user || u[0]);
        } else {
          setCurrentUser(u[0]);
          localStorage.setItem('mockSessionUserId', u[0].id);
        }
      }
    } catch (err) {
      console.error("Failed to load initial data", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    initializeMockDB();
    fetchAll();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSetUser = (user: User | null) => {
    setCurrentUser(user);
    if (user) {
      localStorage.setItem('mockSessionUserId', user.id);
    } else {
      localStorage.removeItem('mockSessionUserId');
    }
  };

  return (
    <HouseholdContext.Provider value={{ users, household, expenses, bills, inventory, settlements, currentUser, isLoading, refreshData: fetchAll, setCurrentUser: handleSetUser }}>
      {children}
    </HouseholdContext.Provider>
  );
}

export const useHousehold = () => {
  const context = useContext(HouseholdContext);
  if (!context) {
    throw new Error('useHousehold must be used within a HouseholdProvider');
  }
  return context;
};
