"use client";

import { useHousehold } from "@/hooks/useHousehold";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Receipt, CreditCard, Utensils, ArrowRight } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend } from "recharts";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

export default function Dashboard() {
  const { household, users, currentUser, expenses, bills, isLoading } = useHousehold();

  if (isLoading || !household) {
    return <div className="p-8 text-center animate-pulse">Loading dashboard...</div>;
  }

  // Calculate some simple mock stats
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const pendingBills = bills.filter(b => b.status === 'PENDING').length;

  // Mock debt flow chart data
  const chartData = users.map(u => ({
    name: u.name,
    spent: Math.floor(Math.random() * 500) + 50,
    owes: Math.floor(Math.random() * 200),
  }));

  // Mock recent activity generator safely based on actual expenses and bills
  const recentActivity = [
    ...expenses.map(e => ({
      id: e.id,
      type: 'EXPENSE',
      title: e.description,
      amount: e.amount,
      date: new Date(e.createdAt),
      actor: users.find(u => u.id === e.paidBy)?.name || 'Someone',
      link: '/expenses'
    })),
    ...bills.map(b => ({
      id: b.id,
      type: 'BILL',
      title: b.title,
      amount: b.amount,
      date: new Date(b.createdAt),
      actor: 'System',
      link: '/bills'
    }))
  ].sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 5);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome back, {currentUser?.name}. Here's what's happening in {household.name}.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/expenses">
            <Button className="hover:scale-105 transition-transform"><Plus className="mr-2 h-4 w-4" /> Add Data</Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:bg-accent/5 transition-colors border-l-4 border-l-primary">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Household Monthly Rent</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${household.rentAmount?.toFixed(2) || '0.00'}</div>
            <p className="text-xs text-muted-foreground mt-1">Total household contract</p>
          </CardContent>
        </Card>
        
        <Card className="hover:bg-accent/5 transition-colors border-l-4 border-l-success">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalExpenses.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground mt-1">+2.5% from last month</p>
          </CardContent>
        </Card>
        
        <Card className="hover:bg-accent/5 transition-colors border-l-4 border-l-warning">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Action Needed</CardTitle>
            <CreditCard className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingBills} pending</div>
            <p className="text-xs text-muted-foreground mt-1">Bills waiting for payment</p>
          </CardContent>
        </Card>

        <Card className="hover:bg-accent/5 transition-colors border-l-4 border-l-accent cursor-pointer">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Your Balance</CardTitle>
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">+$45.50</div>
            <p className="text-xs text-muted-foreground mt-1">Owed to you overall</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-1 lg:col-span-4">
          <CardHeader>
            <CardTitle>Debt Flow Overview</CardTitle>
            <CardDescription>Visual breakdown of who spent what and who owes.</CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                <RechartsTooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ backgroundColor: '#1A1D23', borderColor: '#334155', borderRadius: '8px' }} />
                <Legend iconType="circle" />
                <Bar dataKey="spent" name="Total Spent" fill="#60A5FA" radius={[4, 4, 0, 0]} />
                <Bar dataKey="owes" name="Total Owes" fill="#EF4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="col-span-1 lg:col-span-3">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest happenings in the household.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.length === 0 ? (
                <div className="text-center text-muted-foreground py-8">No recent activity yet.</div>
              ) : (
                recentActivity.map((activity, i) => (
                  <Link href={activity.link} key={i}>
                    <div className="flex items-center gap-4 p-3 rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer border border-transparent hover:border-border group">
                      <div className={`p-2 rounded-full ${activity.type === 'EXPENSE' ? 'bg-primary/20 text-primary' : 'bg-warning/20 text-warning'}`}>
                        {activity.type === 'EXPENSE' ? <Receipt size={16} /> : <CreditCard size={16} />}
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">
                          {activity.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {activity.actor} • {formatDistanceToNow(activity.date, { addSuffix: true })}
                        </p>
                      </div>
                      <div className="font-medium text-sm">
                        ${activity.amount.toFixed(2)}
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Link href="/expenses" className="w-full">
          <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center gap-2 border-dashed hover:border-primary hover:text-primary transition-all">
            <Receipt className="h-6 w-6" />
            Add Expense
          </Button>
        </Link>
        <Link href="/bills" className="w-full">
          <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center gap-2 border-dashed hover:border-warning hover:text-warning transition-all">
            <CreditCard className="h-6 w-6" />
            Record Bill
          </Button>
        </Link>
        <Link href="/mess" className="w-full">
          <Button variant="outline" className="w-full h-24 flex flex-col items-center justify-center gap-2 border-dashed hover:border-success hover:text-success transition-all">
            <Utensils className="h-6 w-6" />
            Mark Meal
          </Button>
        </Link>
      </div>
    </div>
  );
}
