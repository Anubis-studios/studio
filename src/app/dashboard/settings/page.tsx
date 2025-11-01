'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';
import DashboardHeader from '@/components/dashboard-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useMemo } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const settingsSchema = z.object({
  displayName: z.string().min(2, { message: 'Display name must be at least 2 characters.' }),
  bio: z.string().max(160, { message: 'Bio cannot be longer than 160 characters.' }).optional(),
});

export default function SettingsPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);
  
  const { data: userProfile, isLoading } = useDoc<{displayName: string; bio: string; isAdmin?: boolean}>(userProfileRef);

  const form = useForm<z.infer<typeof settingsSchema>>({
    resolver: zodResolver(settingsSchema),
    values: {
      displayName: userProfile?.displayName || '',
      bio: userProfile?.bio || '',
    },
    mode: 'onChange',
  });

  const onSubmit = (data: z.infer<typeof settingsSchema>) => {
    if (!userProfileRef) return;
    updateDocumentNonBlocking(userProfileRef, data);
    toast({
      title: 'Settings saved!',
      description: 'Your profile has been updated.',
    });
  };

  const handleGrantAdmin = () => {
    if (!userProfileRef) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'User profile not found. Cannot grant admin privileges.',
      });
      return;
    }
    updateDocumentNonBlocking(userProfileRef, { isAdmin: true });
    toast({
      title: 'Admin Privileges Granted',
      description: 'You now have administrative access. Please refresh the page.',
    });
  };

  return (
    <div className="flex flex-col h-full">
      <DashboardHeader title="Settings" />
      <main className="flex-1 p-4 md:p-6">
        <div className="max-w-3xl mx-auto">
          <Tabs defaultValue="profile">
            <TabsList className={`grid w-full ${userProfile?.isAdmin ? 'grid-cols-3' : 'grid-cols-2'}`}>
              <TabsTrigger value="profile">Profile</TabsTrigger>
              <TabsTrigger value="account">Account</TabsTrigger>
              {userProfile?.isAdmin && <TabsTrigger value="admin">Admin</TabsTrigger>}
            </TabsList>
            <TabsContent value="profile">
              <Card className="bg-card/60 backdrop-blur-xl border-border/30">
                <CardHeader>
                  <CardTitle>Profile Settings</CardTitle>
                  <CardDescription>Manage your public profile information.</CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <p>Loading...</p>
                  ) : (
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                        <div className="flex items-center gap-4">
                          <Avatar className="h-20 w-20">
                              <AvatarImage src={user?.photoURL || ''} />
                              <AvatarFallback>{user?.displayName?.[0] || 'U'}</AvatarFallback>
                            </Avatar>
                            <Button type="button" variant="outline">Change Photo</Button>
                        </div>
                        <FormField
                          control={form.control}
                          name="displayName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Display Name</FormLabel>
                              <FormControl>
                                <Input placeholder="Your Name" {...field} />
                              </FormControl>
                              <FormDescription>This will be your public display name.</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="bio"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Bio</FormLabel>
                              <FormControl>
                                <Textarea placeholder="Tell us a little about yourself" {...field} />
                              </FormControl>
                              <FormDescription>A brief description of who you are.</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button type="submit">Save Changes</Button>
                      </form>
                    </Form>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="account">
              <Card className="bg-card/60 backdrop-blur-xl border-border/30">
                <CardHeader>
                  <CardTitle>Account</CardTitle>
                  <CardDescription>Manage your account settings.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                      <h3 className="font-medium">Email</h3>
                      <p className="text-sm text-muted-foreground">{user?.email}</p>
                    </div>
                    <div>
                        <h3 className="font-medium">Grant Admin Access (Temporary)</h3>
                        <p className="text-sm text-muted-foreground mb-2">Click this button to elevate your account to an administrator. Please remove this feature after use.</p>
                        <Button variant="outline" onClick={handleGrantAdmin}>Become Admin</Button>
                    </div>
                    <Button variant="destructive">Delete Account</Button>
                </CardContent>
              </Card>
            </TabsContent>
            {userProfile?.isAdmin && (
              <TabsContent value="admin">
                 <Card className="bg-card/60 backdrop-blur-xl border-border/30">
                  <CardHeader>
                    <CardTitle>Admin Portal</CardTitle>
                    <CardDescription>Exclusive access for administrators.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-muted-foreground">Admin login and management features coming soon.</p>
                  </CardContent>
                </Card>
              </TabsContent>
            )}
          </Tabs>
        </div>
      </main>
    </div>
  );
}
