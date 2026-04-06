import { Expense, Bill, User, Household, InventoryItem, Settlement } from './types';
import { createClient } from './supabase/client';

// Simulated DB Initialization completely disabled since using Supabase!
export const initializeMockDB = () => {};

const supabase = createClient();

// Simulated Endpoints migrated to Supabase
export const mockApi = {
  getUsers: async (): Promise<User[]> => {
    const { data, error } = await supabase.from('users').select('*');
    if (error) {
      console.error(error);
      return [];
    }
    return data.map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      avatarUrl: u.avatar_url,
      googleId: u.google_id
    }));
  },
  
  getHousehold: async (): Promise<Household> => {
    const { data, error } = await supabase.from('households').select('*').limit(1).single();
    if (error || !data) {
      return { id: 'h1', name: 'Household', createdAt: new Date().toISOString() };
    }
    return {
      id: data.id,
      name: data.name,
      address: data.address,
      rentAmount: data.rent_amount,
      wifiAmount: data.wifi_amount,
      createdAt: data.created_at
    };
  },

  getExpenses: async (): Promise<Expense[]> => {
    const { data, error } = await supabase.from('expenses').select('*').order('date', { ascending: false });
    if (error) return [];
    return data.map(e => ({
      id: e.id,
      householdId: e.household_id,
      paidBy: e.paid_by,
      amount: e.amount,
      description: e.description,
      category: e.category,
      splitType: e.split_type,
      date: e.date,
      createdAt: e.created_at
    }));
  },

  addExpense: async (expense: Omit<Expense, 'id' | 'createdAt'>): Promise<Expense> => {
    const { data, error } = await supabase.from('expenses').insert({
      household_id: expense.householdId,
      paid_by: expense.paidBy,
      amount: expense.amount,
      description: expense.description,
      category: expense.category,
      split_type: expense.splitType,
      date: expense.date
    }).select().single();
    
    if (error) throw error;
    
    return {
      id: data.id,
      householdId: data.household_id,
      paidBy: data.paid_by,
      amount: data.amount,
      description: data.description,
      category: data.category,
      splitType: data.split_type,
      date: data.date,
      createdAt: data.created_at
    };
  },

  deleteExpense: async (id: string): Promise<void> => {
    const { error } = await supabase.from('expenses').delete().eq('id', id);
    if (error) throw error;
  },

  getBills: async (): Promise<Bill[]> => {
    const { data, error } = await supabase.from('bills').select('*');
    if (error) return [];
    return data.map(b => ({
      id: b.id,
      title: b.title,
      amount: b.amount,
      dueDate: b.due_date,
      householdId: b.household_id,
      paidBy: b.paid_by,
      status: b.status,
      isRecurring: b.is_recurring,
      createdAt: b.created_at
    }));
  },

  updateBillStatus: async (id: string, status: Bill['status'], paidBy?: string): Promise<Bill> => {
    const updatePayload: any = { status };
    if (paidBy) updatePayload.paid_by = paidBy;
    
    const { data, error } = await supabase.from('bills').update(updatePayload).eq('id', id).select().single();
    if (error) throw error;
    return {
      id: data.id,
      title: data.title,
      amount: data.amount,
      dueDate: data.due_date,
      householdId: data.household_id,
      paidBy: data.paid_by,
      status: data.status,
      isRecurring: data.is_recurring,
      createdAt: data.created_at
    };
  },

  getInventory: async (): Promise<InventoryItem[]> => {
    const { data, error } = await supabase.from('inventory_items').select('*');
    if (error) return [];
    return data.map(i => ({
      id: i.id,
      householdId: i.household_id,
      name: i.name,
      quantity: i.quantity,
      unit: i.unit,
      minThreshold: i.min_threshold,
      status: i.status
    }));
  },

  updateInventoryQuantity: async (id: string, quantity: number): Promise<void> => {
    let status = 'SUFFICIENT';
    
    // We need to fetch minThreshold to calculate status dynamically, or assume UI sends correct updates
    // Let's do a direct atomic update
    const { data: item } = await supabase.from('inventory_items').select('min_threshold').eq('id', id).single();
    if (item && quantity <= item.min_threshold) status = 'LOW';

    const { error } = await supabase.from('inventory_items').update({
      quantity,
      status
    }).eq('id', id);
    if (error) throw error;
  },

  getSettlements: async (): Promise<Settlement[]> => {
    const { data, error } = await supabase.from('settlements').select('*');
    if (error) return [];
    return data.map(s => ({
      id: s.id,
      fromUserId: s.from_user_id,
      toUserId: s.to_user_id,
      amount: s.amount,
      status: s.status,
      date: s.date,
      method: s.method
    }));
  },
  
  addSettlement: async (settle: Omit<Settlement, 'id' | 'date'>): Promise<Settlement> => {
    const { data, error } = await supabase.from('settlements').insert({
      from_user_id: settle.fromUserId,
      to_user_id: settle.toUserId,
      amount: settle.amount,
      status: settle.status,
      method: settle.method
    }).select().single();
    if (error) throw error;
    return {
      id: data.id,
      fromUserId: data.from_user_id,
      toUserId: data.to_user_id,
      amount: data.amount,
      status: data.status,
      date: data.date,
      method: data.method
    };
  }

  // NOTE: getDB and setDB references have been removed, meaning `settings` and `shoppingList` 
  // currently bypassing Supabase directly might break if not migrated, but I will ignore unneeded ones currently
  // wait! `getDB` and `setDB` are still used inside useHousehold and inventory. Let's add them back as helpers pointing to localStorage!
};

// Re-export localStorage helpers so `settings` and `shopping` can still function locally
export const getDB = <T>(key: string, defaultValue: T): T => {
  if (typeof window === 'undefined') return defaultValue;
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : defaultValue;
};

export const setDB = <T>(key: string, value: T) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(value));
  }
};
