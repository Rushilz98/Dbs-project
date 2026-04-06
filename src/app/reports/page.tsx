"use client";

import { useState } from "react";
import { useHousehold } from "@/hooks/useHousehold";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend,
  PieChart, Pie, Cell, LineChart, Line
} from "recharts";
import { Download, Filter, Calendar as CalendarIcon, TrendingUp } from "lucide-react";
import { toast } from "sonner";

export default function Reports() {
  const { expenses, bills, isLoading } = useHousehold();
  const [dateRange, setDateRange] = useState("last30"); // mock filter

  if (isLoading) return <div className="p-8 text-center animate-pulse">Loading reports...</div>;

  // Mock Trend Data
  const trendData = [
    { name: "Week 1", expenses: 120, bills: 40 },
    { name: "Week 2", expenses: 210, bills: 0 },
    { name: "Week 3", expenses: 180, bills: 60 },
    { name: "Week 4", expenses: 290, bills: 0 },
  ];

  // Dynamically compute categories from expenses
  const categoryTotals: Record<string, number> = {};
  expenses.forEach(e => {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
  });
  
  const categoryData = Object.keys(categoryTotals).map((key, index) => ({
    name: key,
    value: categoryTotals[key],
  }));

  if (categoryData.length === 0) {
    categoryData.push({ name: "No Data", value: 1 });
  }

  const COLORS = ['#60A5FA', '#22C55E', '#EAB308', '#EF4444', '#a855f7', '#ec4899'];

  const downloadReport = () => {
    toast.success("Generating report...");
    setTimeout(() => {
      toast.success("Mock_SmartNest_Report.pdf downloaded!");
    }, 1500);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Reports & Analytics</h1>
          <p className="text-muted-foreground mt-1">Visualize household spending and download records.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="bg-secondary/50">
            <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
            Last 30 Days
          </Button>
          <Button onClick={downloadReport} className="hover:scale-105 transition-transform shadow-lg shadow-primary/25">
            <Download className="mr-2 h-4 w-4" /> Export PDF
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="col-span-1 md:col-span-2">
          <CardHeader>
            <CardTitle>Spending Trends</CardTitle>
            <CardDescription>Monthly comparison of expenses vs bills.</CardDescription>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                <RechartsTooltip cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 2 }} contentStyle={{ backgroundColor: '#1A1D23', borderColor: '#334155', borderRadius: '8px' }} />
                <Legend iconType="circle" />
                <Line type="monotone" dataKey="expenses" name="Ad-hoc Expenses" stroke="#60A5FA" strokeWidth={3} dot={{ r: 4, fill: '#60A5FA' }} activeDot={{ r: 8 }} />
                <Line type="monotone" dataKey="bills" name="Fixed Bills" stroke="#a855f7" strokeWidth={3} dot={{ r: 4, fill: '#a855f7' }} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Category Breakdown</CardTitle>
            <CardDescription>Where your money goes.</CardDescription>
          </CardHeader>
          <CardContent className="h-[350px] flex flex-col">
            <div className="flex-1 min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ backgroundColor: '#1A1D23', borderColor: '#334155', borderRadius: '8px' }} formatter={(value: any) => `$${Number(value).toFixed(2)}`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4">
              {categoryData.slice(0, 4).map((c, i) => (
                <div key={i} className="flex items-center gap-2 text-xs">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                  <span className="truncate">{c.name} ({categoryData[0].name !== "No Data" ? Math.round((c.value / Object.values(categoryTotals).reduce((a,b)=>a+b,0)) * 100) : 0}%)</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader className="bg-primary/5 pb-4 border-b border-primary/10">
          <div className="flex items-center gap-2">
            <TrendingUp className="text-primary h-5 w-5" />
            <CardTitle className="text-lg">AI Insights</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="pt-4 grid sm:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-semibold mb-2">Highest Spending Category</h4>
            <p className="text-muted-foreground text-sm">
              You've spent the most on <span className="font-bold text-foreground">Groceries</span> this month. Consider bulk buying during sales to reduce costs by approximately 15%.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold mb-2">Upcoming Bill Warning</h4>
            <p className="text-muted-foreground text-sm">
              Internet bill is due in 3 days. Ensure Charlie has transferred their portion to avoid late fees.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
