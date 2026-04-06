"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Home, Users, PieChart, ShieldCheck, Zap } from "lucide-react";
import { useHousehold } from "@/hooks/useHousehold";
import { toast } from "sonner";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

const createHouseholdSchema = z.object({
  name: z.string().min(3, "Household name must be at least 3 characters"),
});

const joinHouseholdSchema = z.object({
  code: z.string().min(5, "Invite code must be at least 5 characters"),
});

export default function LandingPage() {
  const router = useRouter();
  const { users, setCurrentUser } = useHousehold();
  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);

  const createForm = useForm<z.infer<typeof createHouseholdSchema>>({
    resolver: zodResolver(createHouseholdSchema),
    defaultValues: { name: "" },
  });

  const joinForm = useForm<z.infer<typeof joinHouseholdSchema>>({
    resolver: zodResolver(joinHouseholdSchema),
    defaultValues: { code: "" },
  });

  const handleLoginAndRedirect = () => {
    // Mock login as the first user
    if (users.length > 0) {
      setCurrentUser(users[0]);
    }
    router.push("/dashboard");
  };

  const onCreateSubmit = (data: z.infer<typeof createHouseholdSchema>) => {
    toast.success(`Household "${data.name}" created successfully!`);
    setCreateOpen(false);
    handleLoginAndRedirect();
  };

  const onJoinSubmit = (data: z.infer<typeof joinHouseholdSchema>) => {
    toast.success(`Successfully joined household via code ${data.code}!`);
    setJoinOpen(false);
    handleLoginAndRedirect();
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-accent/20 blur-[120px] pointer-events-none" />

      <main className="flex-1 w-full max-w-6xl px-6 py-12 flex flex-col items-center justify-center z-10">
        <div className="text-center max-w-3xl mb-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <Badge className="mb-6 bg-primary/20 text-primary hover:bg-primary/30 border-primary/50 text-sm px-4 py-1">
            Smart Shared Living
          </Badge>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-tight">
            Roommate Finances, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
              Simplified.
            </span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground mb-10 leading-relaxed">
            Stop arguing over who bought the milk. Manage expenses, coordinate meals, track inventory, and settle debts all in one smart platform.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
              <DialogTrigger render={<Button size="lg" className="h-14 px-8 text-lg font-medium shadow-lg shadow-primary/25 hover:scale-105 transition-transform" />}>
                <Home className="mr-2 h-5 w-5" />
                Create Household
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Create a New Household</DialogTitle>
                </DialogHeader>
                <form onSubmit={createForm.handleSubmit(onCreateSubmit)} className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Household Name</label>
                    <Input {...createForm.register("name")} placeholder="e.g. The Awesome Nest" />
                    {createForm.formState.errors.name && (
                      <p className="text-sm text-destructive">{createForm.formState.errors.name.message}</p>
                    )}
                  </div>
                  <Button type="submit" className="w-full">Create & Continue</Button>
                </form>
              </DialogContent>
            </Dialog>

            <Dialog open={joinOpen} onOpenChange={setJoinOpen}>
              <DialogTrigger render={<Button size="lg" variant="outline" className="h-14 px-8 text-lg font-medium hover:bg-secondary hover:scale-105 transition-transform" />}>
                <Users className="mr-2 h-5 w-5" />
                Join via Link
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Join an Existing Household</DialogTitle>
                </DialogHeader>
                <form onSubmit={joinForm.handleSubmit(onJoinSubmit)} className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Invite Code</label>
                    <Input {...joinForm.register("code")} placeholder="Enter 6-digit code" />
                    {joinForm.formState.errors.code && (
                      <p className="text-sm text-destructive">{joinForm.formState.errors.code.message}</p>
                    )}
                  </div>
                  <Button type="submit" className="w-full">Join Household</Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl mt-12">
          {[
            { icon: PieChart, title: "Fair Settlements", desc: "Track every penny, split expenses automatically." },
            { icon: Zap, title: "Real-time Updates", desc: "Everything syncs instantly across your devices." },
            { icon: ShieldCheck, title: "Zero Hassle", desc: "Built with simplicity and roommate peace in mind." },
          ].map((feature, i) => (
            <div key={i} className="bg-card/50 backdrop-blur-sm border border-border p-6 rounded-2xl hover:bg-secondary/50 transition-colors group">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <feature.icon className="text-primary h-6 w-6" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.desc}</p>
            </div>
          ))}
        </div>
      </main>
      
      <footer className="w-full py-6 text-center text-sm text-muted-foreground border-t border-border z-10 bg-background/80 backdrop-blur-md">
        Powered by Next.js 16 • Tailwind CSS • shadcn/ui
      </footer>
    </div>
  );
}
