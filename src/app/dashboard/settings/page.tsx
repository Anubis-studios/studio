'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useFirestore, useUser, useMemoFirebase, useAuth } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useDoc } from '@/firebase/firestore/use-doc';
import { updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';
import DashboardHeader from '@/components/dashboard-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { sendEmailVerification, RecaptchaVerifier, linkWithPhoneNumber, ConfirmationResult, updateProfile } from 'firebase/auth';
import { useEffect, useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Loader2 } from 'lucide-react';


const profileSchema = z.object({
  displayName: z.string().min(2, { message: 'Display name must be at least 2 characters.' }),
  bio: z.string().max(160, { message: 'Bio cannot be longer than 160 characters.' }).optional(),
});

const accountSchema = z.object({
  phoneNumber: z.string().optional(),
  phoneVisibility: z.enum(['public', 'followers', 'private']).default('private'),
});

type UserProfileData = {
  displayName: string;
  bio: string;
  isAdmin?: boolean;
  phoneNumber?: string;
  photoURL?: string;
  phoneVisibility?: 'public' | 'followers' | 'private';
};


export default function SettingsPage() {
  const { user } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [isCodeEntryOpen, setIsCodeEntryOpen] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);


  const userProfileRef = useMemoFirebase(() => {
    if (!firestore || !user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);
  
  const { data: userProfile, isLoading } = useDoc<UserProfileData>(userProfileRef);

  const profileForm = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    values: {
      displayName: userProfile?.displayName || '',
      bio: userProfile?.bio || '',
    },
    mode: 'onChange',
  });

  const accountForm = useForm<z.infer<typeof accountSchema>>({
    resolver: zodResolver(accountSchema),
    values: {
      phoneNumber: userProfile?.phoneNumber || '',
      phoneVisibility: userProfile?.phoneVisibility || 'private',
    },
    mode: 'onChange',
  });

  useEffect(() => {
    if (!auth) return;
    // Ensure reCAPTCHA is rendered
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        'size': 'invisible',
        'callback': (response: any) => {
          // reCAPTCHA solved, allow signInWithPhoneNumber.
        }
      });
    }
  }, [auth]);

  const onProfileSubmit = (data: z.infer<typeof profileSchema>) => {
    if (!userProfileRef) return;
    updateDocumentNonBlocking(userProfileRef, data);
    toast({
      title: 'Profile saved!',
      description: 'Your profile has been updated.',
    });
  };
  
  const onAccountSubmit = (data: z.infer<typeof accountSchema>) => {
    if (!userProfileRef) return;
    updateDocumentNonBlocking(userProfileRef, data);
    toast({
      title: 'Account settings saved!',
      description: 'Your account details have been updated.',
    });
  };

  const handleSendVerificationEmail = async () => {
    if (user && !user.emailVerified) {
      try {
        await sendEmailVerification(user);
        toast({
          title: 'Verification Email Sent',
          description: 'Please check your inbox to verify your email address.',
        });
      } catch (error: any) {
        toast({
          variant: 'destructive',
          title: 'Error Sending Email',
          description: error.message,
        });
      }
    }
  };

  const handleSendVerificationCode = async () => {
    if (!user || !auth) return;
    const phoneNumber = accountForm.getValues('phoneNumber');
    if (!phoneNumber) {
      toast({ variant: 'destructive', title: 'Phone number is required.' });
      return;
    }
    
    setIsVerifying(true);
    const appVerifier = window.recaptchaVerifier;

    try {
      const result = await linkWithPhoneNumber(user, phoneNumber, appVerifier);
      setConfirmationResult(result);
      setIsCodeEntryOpen(true);
      toast({ title: 'Verification Code Sent', description: 'Enter the code you received via SMS.' });
    } catch (error: any) {
      console.error(error);
      toast({ variant: 'destructive', title: 'Failed to send code', description: error.message });
       // Reset reCAPTCHA
      if (typeof grecaptcha !== 'undefined' && appVerifier.widgetId !== undefined) {
        grecaptcha.reset(appVerifier.widgetId);
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleConfirmVerificationCode = async () => {
    if (!confirmationResult || !verificationCode) return;
    setIsVerifying(true);
    try {
      await confirmationResult.confirm(verificationCode);
      toast({ title: 'Phone Number Verified!', description: 'Your phone number has been successfully linked.' });
      setIsCodeEntryOpen(false);
      setVerificationCode('');
    } catch (error: any) {
      console.error(error);
      toast({ variant: 'destructive', title: 'Verification Failed', description: error.message });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0 || !user) return;

    const file = e.target.files[0];
    const storage = getStorage();
    const filePath = `avatars/${user.uid}/${file.name}`;
    const fileStorageRef = storageRef(storage, filePath);

    setIsUploading(true);

    try {
      // 1. Upload the file
      const uploadTask = await uploadBytes(fileStorageRef, file);
      
      // 2. Get the download URL
      const photoURL = await getDownloadURL(uploadTask.ref);

      // 3. Update Firebase Auth user profile
      await updateProfile(user, { photoURL });

      // 4. Update Firestore user document
      if (userProfileRef) {
        updateDocumentNonBlocking(userProfileRef, { photoURL });
      }

      toast({
        title: 'Profile photo updated!',
        description: 'Your new photo is now active.',
      });

    } catch (error: any) {
      console.error("Error uploading file:", error);
      toast({
        variant: 'destructive',
        title: 'Upload failed',
        description: error.message || 'Could not upload your photo.',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <>
      <div id="recaptcha-container"></div>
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
                      <Form {...profileForm}>
                        <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-8">
                          <div className="flex items-center gap-4">
                            <Avatar className="h-20 w-20">
                                <AvatarImage src={user?.photoURL || userProfile?.photoURL || ''} />
                                <AvatarFallback>{user?.displayName?.[0] || 'U'}</AvatarFallback>
                              </Avatar>
                              <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                className="hidden"
                                accept="image/png, image/jpeg, image/gif"
                              />
                              <Button type="button" variant="outline" onClick={handleButtonClick} disabled={isUploading}>
                                {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                {isUploading ? 'Uploading...' : 'Change Photo'}
                              </Button>
                          </div>
                          <FormField
                            control={profileForm.control}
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
                            control={profileForm.control}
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
                    <CardDescription>Manage your account settings and verification.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-2">
                      <h3 className="font-medium">Email</h3>
                      <div className="flex items-center gap-4">
                          <p className="text-sm text-muted-foreground flex-1">{user?.email}</p>
                          {user?.emailVerified ? (
                              <span className="text-sm text-green-500">Verified</span>
                          ) : (
                              <Button variant="outline" size="sm" onClick={handleSendVerificationEmail} disabled={!user}>Verify</Button>
                          )}
                      </div>
                    </div>

                    <Form {...accountForm}>
                      <form onSubmit={accountForm.handleSubmit(onAccountSubmit)} className="space-y-6">
                         <FormField
                            control={accountForm.control}
                            name="phoneNumber"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Phone Number</FormLabel>
                                <div className="flex items-center gap-4">
                                  <FormControl>
                                    <Input type="tel" placeholder="+1 123-456-7890" {...field} />
                                  </FormControl>
                                  <Button type="button" variant="outline" size="sm" onClick={handleSendVerificationCode} disabled={isVerifying || !user?.phoneNumber === !field.value}>
                                    {isVerifying ? 'Verifying...' : 'Verify'}
                                  </Button>
                                </div>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={accountForm.control}
                            name="phoneVisibility"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Phone Number Visibility</FormLabel>
                                 <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select who can see your number" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="private">Private (Only You)</SelectItem>
                                    <SelectItem value="followers">Followers Only</SelectItem>
                                    <SelectItem value="public">Public</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormDescription>Choose who can see your phone number on your profile.</FormDescription>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                           <Button type="submit">Save Account Settings</Button>
                      </form>
                    </Form>

                    <div className="border-t pt-6 space-y-4">
                        <CardHeader className="p-0">
                            <CardTitle>Danger Zone</CardTitle>
                            <CardDescription>
                            These actions are permanent and cannot be undone.
                            </CardDescription>
                        </CardHeader>
                        <Button variant="destructive">Delete Account</Button>
                    </div>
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

      <Dialog open={isCodeEntryOpen} onOpenChange={setIsCodeEntryOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Enter Verification Code</DialogTitle>
            <DialogDescription>A 6-digit code was sent to your phone number.</DialogDescription>
          </DialogHeader>
          <div className="flex flex-col space-y-4">
            <Input
              type="text"
              placeholder="123456"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value)}
              maxLength={6}
            />
            <Button onClick={handleConfirmVerificationCode} disabled={isVerifying || verificationCode.length !== 6}>
              {isVerifying ? 'Confirming...' : 'Confirm Code'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

declare global {
  interface Window {
    recaptchaVerifier: RecaptchaVerifier;
    grecaptcha: any;
  }
}
