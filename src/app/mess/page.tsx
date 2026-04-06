"use client";

import React, { useState } from "react";
import { useHousehold } from "@/hooks/useHousehold";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Save, Utensils, Info } from "lucide-react";
import { toast } from "sonner";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MEALS = ["Breakfast", "Lunch", "Dinner"];

export default function Mess() {
  const { users, isLoading } = useHousehold();
  
  // Basic boolean matrix: [dayIndex][mealIndex][userId] = true/false
  // We initialize everything to true assuming everyone eats, users can toggle off
  const [attendance, setAttendance] = useState<Record<string, boolean>>(() => {
    let initial: Record<string, boolean> = {};
    if (typeof window !== 'undefined' && localStorage.getItem('mockAttendance')) {
      return JSON.parse(localStorage.getItem('mockAttendance')!);
    }
    DAYS.forEach(d => {
      MEALS.forEach(m => {
        users.forEach(u => {
          initial[`${d}-${m}-${u.id}`] = true;
        });
      });
    });
    return initial;
  });

  const [totalWeeklyCost, setTotalWeeklyCost] = useState<number>(350); // Mock default

  if (isLoading) return <div className="p-8 text-center animate-pulse">Loading mess data...</div>;

  const handleToggle = (day: string, meal: string, userId: string) => {
    const key = `${day}-${meal}-${userId}`;
    setAttendance(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const saveWeek = () => {
    localStorage.setItem('mockAttendance', JSON.stringify(attendance));
    toast.success("Weekly meal plan saved successfully!");
  };

  // Calculations
  let totalMealsRecorded = 0;
  const userMealCounts: Record<string, number> = {};
  users.forEach(u => userMealCounts[u.id] = 0);

  Object.entries(attendance).forEach(([key, attending]) => {
    if (attending) {
      const parts = key.split('-');
      if (parts.length === 3) {
        const userId = parts[2];
        if (userMealCounts[userId] !== undefined) {
          userMealCounts[userId]++;
          totalMealsRecorded++;
        }
      }
    }
  });

  const costPerMeal = totalMealsRecorded > 0 ? totalWeeklyCost / totalMealsRecorded : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Mess & Meals</h1>
          <p className="text-muted-foreground mt-1">Plan weekly meals and auto-split grocery costs.</p>
        </div>
        <Button onClick={saveWeek} size="lg" className="hover:scale-105 transition-transform shadow-lg shadow-primary/25">
          <Save className="mr-2 h-4 w-4" /> Save Weekly Plan
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card className="col-span-1 md:col-span-3 border-border">
          <CardHeader>
            <CardTitle>Attendance Grid</CardTitle>
            <CardDescription>Click to toggle attendance. Green means attending.</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <div className="min-w-[800px]">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase bg-secondary/50 text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3 rounded-tl-lg">Day / Meal</th>
                    {users.map(u => (
                      <th key={u.id} className="px-4 py-3 text-center">{u.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {DAYS.map((day, dIdx) => (
                    <React.Fragment key={day}>
                      {MEALS.map((meal, mIdx) => {
                        const isFirstMeal = mIdx === 0;
                        return (
                          <tr key={`${day}-${meal}`} className="border-b border-border/50 hover:bg-secondary/20 transition-colors">
                            <td className="px-4 py-2 flex items-center gap-2">
                              {isFirstMeal && <span className="font-bold w-10 text-primary">{day}</span>}
                              {!isFirstMeal && <span className="w-10"></span>}
                              <Badge variant="outline" className="bg-background text-xs">{meal}</Badge>
                            </td>
                            {users.map(u => {
                              const checked = attendance[`${day}-${meal}-${u.id}`] || false;
                              return (
                                <td key={u.id} className="px-4 py-2 text-center" onClick={() => handleToggle(day, meal, u.id)}>
                                  <div className={`mx-auto w-6 h-6 rounded flex items-center justify-center cursor-pointer transition-colors duration-200 ${checked ? 'bg-success text-success-foreground' : 'bg-muted/50 border border-border border-dashed'}`}>
                                    {checked && <Utensils size={12} />}
                                  </div>
                                </td>
                              )
                            })}
                          </tr>
                        )
                      })}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-xl">Cost Summary</CardTitle>
              <CardDescription>Estimated split for this week based on attendance.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <label className="text-xs font-medium text-muted-foreground flex items-center gap-1 mb-1">
                  <Info size={12} /> Total Grocery Estimation
                </label>
                <div className="flex items-center">
                  <span className="text-lg font-bold text-muted-foreground mr-1">$</span>
                  <input 
                    type="number" 
                    value={totalWeeklyCost}
                    onChange={(e) => setTotalWeeklyCost(Number(e.target.value) || 0)}
                    className="bg-transparent border-b border-border w-24 text-2xl font-bold focus:outline-none focus:border-primary text-foreground"
                  />
                </div>
              </div>
              
              <div className="space-y-3 pt-4 border-t border-border/50">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Total Meals</span>
                  <span className="font-medium">{totalMealsRecorded}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Cost per Meal</span>
                  <span className="font-medium">${costPerMeal.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Personal Split</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {users.map(u => {
                  const count = userMealCounts[u.id];
                  const owes = count * costPerMeal;
                  return (
                    <div key={u.id} className="flex justify-between items-center text-sm">
                      <span className="font-medium flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-primary/60"></div>
                        {u.name}
                      </span>
                      <div className="text-right">
                        <div>${owes.toFixed(2)}</div>
                        <div className="text-[10px] text-muted-foreground">{count} meals</div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
