"use client";

import { useState } from "react";
import { useHousehold } from "@/hooks/useHousehold";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Receipt } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { expenseSchema } from "@/lib/types";
import { mockApi } from "@/lib/mock-api";

export default function Expenses() {
  const { expenses, users, refreshData, isLoading } = useHousehold();
  const [isAdding, setIsAdding] = useState(false);
  const [filterQuery, setFilterQuery] = useState("");

  const form = useForm<z.infer<typeof expenseSchema>>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      description: "",
      amount: 0,
      category: "Groceries",
      paidBy: users[0]?.id || "",
      splitType: "EQUAL",
      date: new Date().toISOString().split('T')[0],
    },
  });

  const onSubmit = async (data: z.infer<typeof expenseSchema>) => {
    try {
      await mockApi.addExpense({
        ...data,
        householdId: "h1", // mock
      });
      toast.success("Expense added successfully!");
      setIsAdding(false);
      form.reset();
      refreshData();
    } catch (error) {
      toast.error("Failed to add expense");
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this expense?")) {
      try {
        await mockApi.deleteExpense(id);
        toast.success("Expense deleted");
        refreshData();
      } catch (error) {
        toast.error("Failed to delete expense");
      }
    }
  };

  const filteredExpenses = expenses.filter(e => 
    e.description.toLowerCase().includes(filterQuery.toLowerCase()) || 
    e.category.toLowerCase().includes(filterQuery.toLowerCase())
  ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (isLoading) return <div className="p-8 text-center animate-pulse">Loading expenses...</div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Expenses</h1>
          <p className="text-muted-foreground mt-1">Manage and track all shared costs.</p>
        </div>
        
        <Dialog open={isAdding} onOpenChange={setIsAdding}>
            <DialogTrigger render={<Button />}>
              <Plus className="mr-2 h-4 w-4" /> Add Expense
            </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Expense</DialogTitle>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <Input {...form.register("description")} placeholder="e.g. Costco Run" />
                {form.formState.errors.description && (
                  <p className="text-sm text-destructive">{form.formState.errors.description.message}</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Amount ($)</label>
                  <Input type="number" step="0.01" {...form.register("amount", { valueAsNumber: true })} />
                  {form.formState.errors.amount && (
                    <p className="text-sm text-destructive">{form.formState.errors.amount.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Date</label>
                  <Input type="date" {...form.register("date")} />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Category</label>
                <Select onValueChange={(val) => form.setValue("category", val as string)} value={form.watch("category") as string}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Groceries">Groceries</SelectItem>
                    <SelectItem value="Utilities">Utilities</SelectItem>
                    <SelectItem value="Rent">Rent</SelectItem>
                    <SelectItem value="Entertainment">Entertainment</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Paid By</label>
                <Select onValueChange={(val) => form.setValue("paidBy", val as string)} value={form.watch("paidBy") as string}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select User" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map(u => (
                      <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Split Type</label>
                <Select onValueChange={(val) => form.setValue("splitType", val as any)} value={form.watch("splitType") as any}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Split" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EQUAL">Equally</SelectItem>
                    <SelectItem value="PERCENTAGE">By Percentage</SelectItem>
                    <SelectItem value="CUSTOM">Custom Amounts</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? "Adding..." : "Save Expense"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Recent Expenses</CardTitle>
            <div className="w-64">
              <Input 
                placeholder="Search expenses..." 
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                className="h-8"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border border-border overflow-hidden">
            <Table>
              <TableHeader className="bg-secondary/50">
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Paid By</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredExpenses.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                      <div className="flex flex-col items-center justify-center">
                        <Receipt className="h-8 w-8 mb-2 opacity-20" />
                        No expenses found.
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredExpenses.map((expense) => (
                    <TableRow key={expense.id} className="hover:bg-secondary/20">
                      <TableCell className="font-medium">
                        {format(new Date(expense.date), 'MMM dd, yyyy')}
                      </TableCell>
                      <TableCell>{expense.description}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
                          {expense.category}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {users.find(u => u.id === expense.paidBy)?.name || 'Unknown'}
                      </TableCell>
                      <TableCell className="text-right font-bold text-lg">
                        ${expense.amount.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button 
                          variant="ghost" 
                          size="icon"
                          className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                          onClick={() => handleDelete(expense.id)}
                        >
                          <Trash2 size={16} />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
