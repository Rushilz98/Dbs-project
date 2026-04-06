"use client";

import { useHousehold } from "@/hooks/useHousehold";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Save, UserPlus, LogOut, Shield, ShieldAlert, BellRing } from "lucide-react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { setDB } from "@/lib/mock-api";

export default function Settings() {
  const { household, users, currentUser, setCurrentUser, refreshData, isLoading } = useHousehold();
  const [prefs, setPrefs] = useLocalStorage('notificationPrefs', { email: true, push: false });

  if (isLoading || !household) return <div className="p-8 text-center animate-pulse">Loading settings...</div>;

  const handleSaveHouseholdInfo = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newHousehold = {
      ...household,
      name: formData.get('name') as string,
      address: formData.get('address') as string,
      rentAmount: Number(formData.get('rent')),
      wifiAmount: Number(formData.get('wifi')),
    };
    setDB('household', newHousehold);
    refreshData();
    toast.success("Household settings updated!");
  };

  const handleSignOut = () => {
    setCurrentUser(null);
    window.location.href = "/";
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your household preferences and members.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-6">
          <Card>
            <form onSubmit={handleSaveHouseholdInfo}>
              <CardHeader>
                <CardTitle>Household Details</CardTitle>
                <CardDescription>Update your shared home information.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Household Name</label>
                  <Input name="name" defaultValue={household.name} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Address</label>
                  <Input name="address" defaultValue={household.address || ''} placeholder="e.g. 123 Main St, Apt 4B" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Monthly Rent</label>
                    <Input name="rent" type="number" defaultValue={household.rentAmount || 0} />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Monthly WiFi</label>
                    <Input name="wifi" type="number" defaultValue={household.wifiAmount || 0} />
                  </div>
                </div>
              </CardContent>
              <CardFooter className="border-t border-border pt-4">
                <Button type="submit"><Save className="mr-2 h-4 w-4" /> Save Changes</Button>
              </CardFooter>
            </form>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>How you want to be alerted.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="text-sm font-medium flex items-center"><BellRing size={14} className="mr-2"/> Email Notifications</div>
                  <div className="text-xs text-muted-foreground">Receive weekly summaries and bill alerts.</div>
                </div>
                <input 
                  type="checkbox" 
                  className="rounded border-gray-300 text-primary w-4 h-4 cursor-pointer"
                  checked={prefs.email} 
                  onChange={(e) => setPrefs({...prefs, email: e.target.checked})} 
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="text-sm font-medium flex items-center relative gap-2">
                    Push Notifications
                    <Badge variant="outline" className="text-[10px] uppercase h-5 bg-warning/10 text-warning border-transparent">Coming Soon</Badge>
                  </div>
                  <div className="text-xs text-muted-foreground">Real-time alerts on your device.</div>
                </div>
                <input 
                  type="checkbox" 
                  disabled
                  className="rounded border-gray-300 text-muted w-4 h-4 cursor-not-allowed opacity-50"
                  checked={prefs.push} 
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Members</CardTitle>
                <CardDescription>Manage who is in the household.</CardDescription>
              </div>
              <Button size="sm" variant="outline"><UserPlus className="h-4 w-4 mr-2" /> Add</Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {users.map(u => (
                  <div key={u.id} className="flex justify-between items-center p-3 border rounded-lg bg-secondary/20">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full border border-border overflow-hidden bg-primary/10">
                        {u.avatarUrl ? <img src={u.avatarUrl} alt={u.name} /> : <div className="h-full w-full flex items-center justify-center">{u.name[0]}</div>}
                      </div>
                      <div>
                        <div className="font-medium text-sm flex items-center gap-2">
                          {u.name} {currentUser?.id === u.id && <Badge variant="outline" className="h-5 text-[10px] bg-primary/20 text-primary border-transparent">YOU</Badge>}
                        </div>
                        <div className="text-xs text-muted-foreground">{u.email}</div>
                      </div>
                    </div>
                    <div>
                      {u.id === users[0].id ? (
                        <Badge variant="outline" className="bg-success/10 text-success border-success/20"><Shield size={12} className="mr-1" /> Admin</Badge>
                      ) : (
                        <Button size="sm" variant="ghost" className="h-7 text-xs text-muted-foreground hover:text-destructive">Remove</Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-destructive/30 border">
            <CardHeader>
              <CardTitle className="text-destructive flex items-center gap-2"><ShieldAlert size={18} /> Danger Zone</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground mb-4">
                Sign out of the current session or completely delete your account.
              </p>
              <Button variant="outline" className="w-full text-foreground hover:bg-secondary/80" onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" /> Sign Out
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
