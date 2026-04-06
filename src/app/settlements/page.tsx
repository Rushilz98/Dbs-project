"use client";

import { useState, useEffect } from "react";
import { useHousehold } from "@/hooks/useHousehold";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ArrowLeftRight, CheckCircle2, DollarSign, Wallet } from "lucide-react";
import { toast } from "sonner";
import { mockApi } from "@/lib/mock-api";
import { Settlement } from "@/lib/types";
import { format } from "date-fns";

// Simulate debt computations based on arbitrary mock graph
interface Debt {
  fromUser: string;
  toUser: string;
  amount: number;
  id: string; // unique link id
}

export default function Settlements() {
  const { users, currentUser, refreshData, isLoading, settlements } = useHousehold();
  const [debts, setDebts] = useState<Debt[]>([]);
  const [settleOpen, setSettleOpen] = useState(false);
  const [selectedDebt, setSelectedDebt] = useState<Debt | null>(null);
  const [method, setMethod] = useState<'UPI' | 'CASH' | 'BANK'>('UPI');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (users.length > 1) {
      // Generate some mock debts between users not yet settled
      const mockDebts: Debt[] = [
        { fromUser: users[0].id, toUser: users[1]?.id, amount: 45.50, id: "d1" },
        { fromUser: users[2]?.id, toUser: users[0].id, amount: 120.00, id: "d2" },
      ].filter(d => d.fromUser && d.toUser);
      
      // Filter out those that have been settled already by checking settlements trace
      const activeDebts = mockDebts.filter(md => 
        !settlements.find(s => s.fromUserId === md.fromUser && s.toUserId === md.toUser && s.status === 'COMPLETED')
      );
      setDebts(activeDebts);
    }
  }, [users, settlements]);

  if (isLoading) return <div className="p-8 text-center animate-pulse">Loading settlements...</div>;

  const handleSettleSubmit = async () => {
    if (!selectedDebt) return;
    setProcessing(true);
    try {
      await mockApi.addSettlement({
        fromUserId: selectedDebt.fromUser,
        toUserId: selectedDebt.toUser,
        amount: selectedDebt.amount,
        status: 'COMPLETED',
        method,
      });
      toast.success(`Successfully recorded $${selectedDebt.amount.toFixed(2)} payment!`);
      setSettleOpen(false);
      refreshData();
    } catch (e) {
      toast.error("Failed to process settlement");
    } finally {
      setProcessing(false);
    }
  };

  const getUserName = (id: string) => users.find(u => u.id === id)?.name || id;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settlements</h1>
          <p className="text-muted-foreground mt-1">See who owes who and record payments.</p>
        </div>
        <Button variant="outline">
          <ArrowLeftRight className="mr-2 h-4 w-4" /> Export Report
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Active Balances</CardTitle>
            <CardDescription>Current net amounts to be settled up.</CardDescription>
          </CardHeader>
          <CardContent>
            {debts.length === 0 ? (
              <div className="p-8 text-center border rounded-lg border-dashed text-muted-foreground">
                <CheckCircle2 className="mx-auto h-8 w-8 text-success mb-2" />
                Everyone is settled up!
              </div>
            ) : (
              <div className="space-y-4">
                {debts.map(debt => (
                  <div key={debt.id} className="flex flex-col p-4 border rounded-lg hover:border-primary/50 transition-colors bg-secondary/10">
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex flex-col items-center">
                        <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center font-bold">
                          {getUserName(debt.fromUser).charAt(0)}
                        </div>
                        <span className="text-xs mt-1 font-medium">{getUserName(debt.fromUser)}</span>
                      </div>
                      
                      <div className="flex flex-col items-center flex-1 px-4">
                        <span className="text-sm text-destructive font-bold mb-1">
                          owes ${debt.amount.toFixed(2)}
                        </span>
                        <div className="w-full h-0.5 bg-gradient-to-r from-destructive/20 via-destructive to-success/20 relative">
                          <ArrowLeftRight className="absolute -top-3 left-1/2 -translate-x-1/2 w-4 h-4 text-muted-foreground bg-background px-0.5" />
                        </div>
                      </div>

                      <div className="flex flex-col items-center">
                        <div className="h-10 w-10 rounded-full bg-success/20 flex items-center justify-center font-bold">
                          {getUserName(debt.toUser).charAt(0)}
                        </div>
                        <span className="text-xs mt-1 font-medium">{getUserName(debt.toUser)}</span>
                      </div>
                    </div>

                    <Dialog open={settleOpen && selectedDebt?.id === debt.id} onOpenChange={(open) => {
                      setSettleOpen(open);
                      if (open) setSelectedDebt(debt);
                    }}>
                      <DialogTrigger render={<Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90" />}>
                        Settle Now
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Record Payment</DialogTitle>
                        </DialogHeader>
                        <div className="py-4 space-y-4">
                          <div className="p-4 bg-muted/50 rounded-lg text-center">
                            <p className="text-sm text-muted-foreground mb-1">Recording payment of</p>
                            <p className="text-3xl font-bold text-foreground">${debt.amount.toFixed(2)}</p>
                            <p className="text-sm text-muted-foreground mt-1">From {getUserName(debt.fromUser)} to {getUserName(debt.toUser)}</p>
                          </div>
                          
                          <div className="space-y-2">
                            <label className="text-sm font-medium">Payment Method</label>
                            <Select value={method} onValueChange={(val: any) => setMethod(val)}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="UPI">UPI / GPay / PhonePe</SelectItem>
                                <SelectItem value="CASH">Cash</SelectItem>
                                <SelectItem value="BANK">Bank Transfer</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <Button 
                            className="w-full mt-4" 
                            onClick={handleSettleSubmit} 
                            disabled={processing}
                          >
                            {processing ? "Processing..." : "Confirm Final Settlement"}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Settlement History</CardTitle>
            <CardDescription>Past payments made in the household.</CardDescription>
          </CardHeader>
          <CardContent>
            {settlements.length === 0 ? (
              <div className="p-8 text-center border rounded-lg border-dashed text-muted-foreground">
                No past settlements.
              </div>
            ) : (
              <div className="space-y-3">
                {settlements.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(s => (
                  <div key={s.id} className="flex items-center justify-between p-3 border-b border-border last:border-0 hover:bg-secondary/20 rounded transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-success/20 text-success rounded-full">
                        {s.method === 'CASH' ? <DollarSign size={16} /> : <Wallet size={16} />}
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {getUserName(s.fromUserId)} paid {getUserName(s.toUserId)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(s.date), 'MMM dd, yyyy')} via {s.method}
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                      +${s.amount.toFixed(2)}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
