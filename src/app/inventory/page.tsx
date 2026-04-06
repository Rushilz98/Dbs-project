"use client";

import { useState } from "react";
import { useHousehold } from "@/hooks/useHousehold";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { mockApi, setDB, getDB } from "@/lib/mock-api";
import { Plus, Minus, ShoppingCart, AlertCircle, ShoppingBag, Check } from "lucide-react";
import { toast } from "sonner";
import { ShoppingList } from "@/lib/types";

export default function Inventory() {
  const { inventory, refreshData, isLoading, currentUser } = useHousehold();
  
  // Custom mock state for shopping list for this demo
  const [shoppingList, setShoppingList] = useState<ShoppingList[]>(() => getDB('shoppingList', []));

  if (isLoading) return <div className="p-8 text-center animate-pulse">Loading inventory...</div>;

  const updateQuantity = async (id: string, newQuantity: number) => {
    if (newQuantity < 0) return;
    try {
      await mockApi.updateInventoryQuantity(id, newQuantity);
      refreshData();
    } catch (error) {
      toast.error("Failed to update quantity");
    }
  };

  const getTrafficLight = (qty: number, threshold: number) => {
    if (qty > threshold) return <Badge className="bg-success text-success-foreground hover:bg-success/80">Sufficient</Badge>;
    if (qty === threshold) return <Badge className="bg-warning text-warning-foreground hover:bg-warning/80">Almost Out</Badge>;
    return <Badge className="bg-destructive text-destructive-foreground hover:bg-destructive/80">Low Stock</Badge>;
  };

  const addToShoppingList = (name: string) => {
    if (shoppingList.some(item => item.itemName === name && !item.isPurchased)) {
      toast.info(`${name} is already on your list`);
      return;
    }
    const newItem: ShoppingList = {
      id: `shop_${Date.now()}`,
      householdId: 'h1',
      itemName: name,
      quantity: 1,
      isPurchased: false,
      addedBy: currentUser?.id || '',
      createdAt: new Date().toISOString()
    };
    const newList = [newItem, ...shoppingList];
    setShoppingList(newList);
    setDB('shoppingList', newList);
    toast.success(`${name} added to shopping list!`);
  };

  const markPurchased = (id: string, itemName: string) => {
    const list = shoppingList.map(item => item.id === id ? { ...item, isPurchased: true } : item);
    setShoppingList(list);
    setDB('shoppingList', list);
    
    // Also try to bump inventory if this item exists there
    const existing = inventory.find(i => i.name.toLowerCase() === itemName.toLowerCase());
    if (existing) {
      updateQuantity(existing.id, existing.quantity + 1);
      toast.success(`${itemName} purchased! Inventory $+1`);
    } else {
      toast.success(`${itemName} purchased!`);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inventory & Shopping</h1>
          <p className="text-muted-foreground mt-1">Manage pantry rules and shared shopping trips.</p>
        </div>
      </div>

      <Tabs defaultValue="inventory" className="w-full">
        <TabsList className="mb-4">
          <TabsTrigger value="inventory" className="flex items-center gap-2">
            <ShoppingBag size={16} /> Inventory
          </TabsTrigger>
          <TabsTrigger value="shopping" className="flex items-center gap-2 relative">
            <ShoppingCart size={16} /> Shopping List
            {shoppingList.filter(i => !i.isPurchased).length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] text-white">
                {shoppingList.filter(i => !i.isPurchased).length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="inventory" className="animate-in fade-in slide-in-from-bottom-4 duration-300">
          <Card>
            <CardHeader>
              <CardTitle>Household Stock</CardTitle>
              <CardDescription>Track levels of shared essentials.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {inventory.length === 0 ? (
                  <div className="col-span-full py-8 text-center text-muted-foreground">
                    Inventory is empty.
                  </div>
                ) : (
                  inventory.map(item => {
                    const isLow = item.quantity <= item.minThreshold;
                    return (
                      <Card key={item.id} className={`overflow-hidden transition-all ${isLow ? 'border-destructive/50 ring-1 ring-destructive/20' : ''}`}>
                        <CardHeader className="p-4 pb-2 flex flex-row items-start justify-between bg-card hover:bg-secondary/20">
                          <div>
                            <CardTitle className="text-lg">{item.name}</CardTitle>
                            <p className="text-sm text-muted-foreground mt-1">Min threshold: {item.minThreshold} {item.unit}</p>
                          </div>
                          {getTrafficLight(item.quantity, item.minThreshold)}
                        </CardHeader>
                        <CardContent className="p-4 pt-4 border-t border-border">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <Button variant="outline" size="icon" className="h-8 w-8 rounded-full border-border hover:bg-primary/20 hover:text-primary hover:border-primary/50" onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                                <Minus size={14} />
                              </Button>
                              <div className="w-8 text-center font-bold text-xl">{item.quantity}</div>
                              <Button variant="outline" size="icon" className="h-8 w-8 rounded-full border-border hover:bg-primary/20 hover:text-primary hover:border-primary/50" onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                                <Plus size={14} />
                              </Button>
                            </div>
                            
                            {(item.quantity <= item.minThreshold) && (
                              <Button size="sm" variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20" onClick={() => addToShoppingList(item.name)}>
                                <ShoppingCart className="mr-2 h-4 w-4" /> Add
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="shopping" className="animate-in fade-in slide-in-from-bottom-4 duration-300">
          <Card>
            <CardHeader>
              <CardTitle>Needs to be bought</CardTitle>
              <CardDescription>If you buy it, mark it here to bump inventory.</CardDescription>
            </CardHeader>
            <CardContent>
              {shoppingList.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground flex flex-col items-center">
                  <ShoppingCart className="h-12 w-12 mb-4 opacity-20" />
                  Your shopping list is deeply empty.
                </div>
              ) : (
                <div className="space-y-2">
                  {shoppingList.map(item => (
                    <div key={item.id} className={`flex items-center justify-between p-4 rounded-lg border ${item.isPurchased ? 'bg-secondary/20 border-border opacity-50' : 'bg-card border-border hover:border-primary/50 transition-colors'}`}>
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-full ${item.isPurchased ? 'bg-success/20 text-success' : 'bg-primary/20 text-primary'}`}>
                          <ShoppingBag size={18} />
                        </div>
                        <div>
                          <p className={`font-medium ${item.isPurchased ? 'line-through text-muted-foreground' : ''}`}>{item.itemName}</p>
                          <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                        </div>
                      </div>
                      {!item.isPurchased ? (
                        <Button variant="outline" className="border-success text-success hover:bg-success hover:text-success-foreground" onClick={() => markPurchased(item.id, item.itemName)}>
                          <Check className="mr-2 h-4 w-4" /> Verify Purchased
                        </Button>
                      ) : (
                        <Badge variant="outline" className="bg-success text-success-foreground border-transparent">
                          Purchased
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
