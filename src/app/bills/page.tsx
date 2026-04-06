"use client";

import { useState } from "react";
import { useHousehold } from "@/hooks/useHousehold";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, CheckCircle, Clock, AlertTriangle, CalendarDays } from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { toast } from "sonner";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { billSchema, Bill } from "@/lib/types";
import { mockApi } from "@/lib/mock-api";

export default function Bills() {
  const { bills, users, currentUser, refreshData, isLoading } = useHousehold();
  const [isAdding, setIsAdding] = useState(false);

  const form = useForm<z.infer<typeof billSchema>>({
    resolver: zodResolver(billSchema),
    defaultValues: {
      title: "",
      amount: 0,
      dueDate: new Date().toISOString().split('T')[0],
      isRecurring: true,
    },
  });

  const onSubmit = async (data: z.infer<typeof billSchema>) => {
    try {
      const newBill: Omit<Bill, 'id' | 'createdAt'> = {
        title: data.title,
        amount: data.amount,
        dueDate: new Date(data.dueDate).toISOString(),
        isRecurring: data.isRecurring,
        householdId: "h1",
        status: "PENDING",
      };
      // We simulate adding bill directly to localStorage via our setter, but let's just make mockApi.addBill if it exists. 
      // Actually we didn't expose addBill. Let's mutate directly for this demo or we can just update the useHousehold list.
      // I'll manually set it in localStorage for demonstration since we want it persisted.
      const currentBills = JSON.parse(localStorage.getItem('bills') || '[]');
      const b: Bill = { ...newBill, id: `b_${Date.now()}`, createdAt: new Date().toISOString() };
      localStorage.setItem('bills', JSON.stringify([b, ...currentBills]));

      toast.success("Bill added successfully!");
      setIsAdding(false);
      form.reset();
      refreshData();
    } catch (error) {
      toast.error("Failed to add bill");
    }
  };

  const handleMarkPaid = async (id: string) => {
    try {
      await mockApi.updateBillStatus(id, "PAID", currentUser?.id);
      toast.success("Bill marked as paid!");
      refreshData();
    } catch (error) {
      toast.error("Failed to update bill");
    }
  };

  if (isLoading) return <div className="p-8 text-center animate-pulse">Loading bills...</div>;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Bills & Payments</h1>
          <p className="text-muted-foreground mt-1">Track recurring household bills and due dates.</p>
        </div>
        
        <Dialog open={isAdding} onOpenChange={setIsAdding}>
          <DialogTrigger render={<Button />}>
            <Plus className="mr-2 h-4 w-4" /> Add Bill
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Bill</DialogTitle>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Bill Title</label>
                <Input {...form.register("title")} placeholder="e.g. Internet, Electricity" />
                {form.formState.errors.title && (
                  <p className="text-sm text-destructive">{form.formState.errors.title.message}</p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Amount ($)</label>
                  <Input type="number" step="0.01" {...form.register("amount", { valueAsNumber: true })} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Due Date</label>
                  <Input type="date" {...form.register("dueDate")} />
                </div>
              </div>
              
              <div className="flex items-center space-x-2 pt-2">
                <input 
                  type="checkbox" 
                  id="recurring" 
                  className="rounded border-gray-300 text-primary focus:ring-primary h-4 w-4" 
                  {...form.register("isRecurring")}
                />
                <label htmlFor="recurring" className="text-sm font-medium leading-none cursor-pointer">
                  Repeat monthly
                </label>
              </div>

              <Button type="submit" className="w-full mt-4" disabled={form.formState.isSubmitting}>
                Save Bill
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {bills.length === 0 ? (
          <div className="col-span-full p-8 text-center text-muted-foreground border border-dashed border-border rounded-xl">
            No bills found. Add one to get started.
          </div>
        ) : (
          bills.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()).map(bill => {
            const dueDate = new Date(bill.dueDate);
            const today = new Date();
            const daysLeft = differenceInDays(dueDate, today);
            
            let statusObj = { color: 'bg-primary/20 text-primary', icon: Clock, label: 'Pending' };
            if (bill.status === 'PAID') {
              statusObj = { color: 'bg-success/20 text-success', icon: CheckCircle, label: 'Paid' };
            } else if (daysLeft < 0) {
              statusObj = { color: 'bg-destructive/20 text-destructive', icon: AlertTriangle, label: 'Overdue' };
            } else if (daysLeft <= 3) {
              statusObj = { color: 'bg-warning/20 text-warning', icon: AlertTriangle, label: 'Due Soon' };
            }

            const activeOverdue = bill.status === 'PENDING' && daysLeft < 0;

            return (
              <Card key={bill.id} className={`transition-all hover:scale-[1.02] ${activeOverdue ? 'border-destructive ring-1 ring-destructive/50' : ''}`}>
                <CardHeader className="pb-3 flex flex-row items-start justify-between relative">
                  <div>
                    <CardTitle className="text-lg">{bill.title}</CardTitle>
                    <CardDescription className="flex items-center mt-1">
                      <CalendarDays size={14} className="mr-1" />
                      {format(dueDate, 'MMM dd, yyyy')}
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className={`${statusObj.color} border-transparent font-medium flex items-center pr-3`}>
                    <statusObj.icon size={12} className="mr-1.5" />
                    {statusObj.label}
                  </Badge>
                </CardHeader>
                <CardContent>
                  <div className="flex items-end justify-between mt-2">
                    <div>
                      <div className="text-3xl font-bold">${bill.amount.toFixed(2)}</div>
                      {bill.status === 'PENDING' && (
                        <p className={`text-xs mt-1 font-medium ${daysLeft < 0 ? 'text-destructive' : daysLeft <= 3 ? 'text-warning' : 'text-muted-foreground'}`}>
                          {daysLeft < 0 ? `${Math.abs(daysLeft)} days late` : `${daysLeft} days left`}
                        </p>
                      )}
                      {bill.status === 'PAID' && bill.paidBy && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Paid by {users.find(u => u.id === bill.paidBy)?.name || 'Unknown'}
                        </p>
                      )}
                    </div>
                    {bill.status !== 'PAID' && (
                      <Button 
                        size="sm" 
                        variant={daysLeft <= 3 ? "default" : "secondary"}
                        className={daysLeft <= 3 ? "bg-success hover:bg-success/90 text-success-foreground" : ""}
                        onClick={() => handleMarkPaid(bill.id)}
                      >
                        <CheckCircle className="mr-2 h-4 w-4" /> Mark Paid
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>
    </div>
  );
}
