import { z } from 'zod';

export type Role = 'ADMIN' | 'MEMBER';
export type ExpenseSplitType = 'EQUAL' | 'CUSTOM' | 'PERCENTAGE';
export type BillStatus = 'PENDING' | 'PAID' | 'OVERDUE';
export type SettlementStatus = 'PENDING' | 'COMPLETED';
export type InventoryStatus = 'LOW' | 'SUFFICIENT';

export interface User {
  id: string; // UUID
  name: string;
  email: string;
  avatarUrl?: string;
  googleId?: string;
}

export interface Household {
  id: string; // UUID
  name: string;
  address?: string;
  rentAmount?: number;
  wifiAmount?: number;
  createdAt: string; // ISO Date String
}

export interface HouseMember {
  id: string; // UUID
  userId: string;
  householdId: string;
  role: Role;
  joinedAt: string; // ISO Date String
}

export interface Expense {
  id: string; // UUID
  householdId: string;
  paidBy: string; // User ID
  amount: number;
  description: string;
  category: string;
  splitType: ExpenseSplitType;
  date: string; // ISO Date String
  createdAt: string;
}

export interface ExpenseSplit {
  id: string;
  expenseId: string;
  userId: string;
  amountOwed: number;
  paid: boolean;
}

export interface Bill {
  id: string;
  title: string;
  amount: number;
  dueDate: string; // ISO Date String
  householdId: string;
  paidBy?: string; // User ID who paid
  status: BillStatus;
  isRecurring: boolean;
  createdAt: string;
}

export interface Meal {
  id: string;
  householdId: string;
  date: string; // ISO Date String
  type: 'BREAKFAST' | 'LUNCH' | 'DINNER';
  costPerPerson: number;
  totalCost: number;
}

export interface MealAttendance {
  id: string;
  mealId: string;
  userId: string;
  attending: boolean;
}

export interface InventoryItem {
  id: string;
  householdId: string;
  name: string;
  quantity: number;
  unit: string;
  minThreshold: number;
  status: InventoryStatus;
}

export interface ShoppingList {
  id: string;
  householdId: string;
  itemName: string;
  quantity: number;
  isPurchased: boolean;
  addedBy: string; // User ID
  createdAt: string;
}

export interface Settlement {
  id: string;
  fromUserId: string;
  toUserId: string;
  amount: number;
  status: SettlementStatus;
  date: string;
  method?: 'UPI' | 'CASH' | 'BANK';
}

// Zod schemas for forms
export const expenseSchema = z.object({
  description: z.string().min(1, 'Description is required'),
  amount: z.number().positive('Amount must be greater than 0'),
  category: z.string().min(1, 'Category is required'),
  paidBy: z.string().uuid('Invalid user ID'),
  splitType: z.enum(['EQUAL', 'CUSTOM', 'PERCENTAGE']),
  date: z.string().min(1, 'Date is required'),
});

export const billSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  amount: z.number().positive('Amount must be positive'),
  dueDate: z.string().min(1, 'Due date is required'),
  isRecurring: z.boolean(),
});
