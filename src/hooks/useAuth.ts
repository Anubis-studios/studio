'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useRouter } from 'next/navigation';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  User,
  getAuth,
  signInWithRedirect,
} from 'firebase/auth';
import { useAuth as useFirebaseAuth } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { setDoc, doc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';

const loginSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
});

const signupSchema = loginSchema.extend({
  username: z.string().min(2, { message: 'Username must be at least 2 characters' }),
});

type UseAuthProps = {
  isLogin?: boolean;
};

export const useAuthentication = ({ isLogin = true }: UseAuthProps = {}) => {
  const router = useRouter();
  const auth = useFirebaseAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const formSchema = isLogin ? loginSchema : signupSchema;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      password: '',
      ...(isLogin ? {} : { username: '' }),
    },
  });

  // Helper function to create user profile and session
  const handleSuccessfulAuth = async (user: User, username?: string) => {
    // Create user profile in Firestore on signup or first login
    if ((!isLogin || (user.metadata.creationTime === user.metadata.lastSignInTime)) && firestore) {
      const userProfileRef = doc(firestore, 'users', user.uid);
      
      const userProfileData: any = {
        id: user.uid,
        userId: user.uid,
        email: user.email,
        displayName: username || user.displayName,
        photoURL: user.photoURL,
        createdAt: new Date().toISOString(),
        credits: 100, // Initial credits
      };

      if (user.email === 'epticwolf27@gmail.com') {
        userProfileData.isAdmin = true;
      }
      
      await setDoc(userProfileRef, userProfileData, { merge: true });
    }

    const idToken = await user.getIdToken();

    // Create session cookie via API route
    await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
    });


    toast({ title: isLogin ? 'Login Successful' : 'Signup Successful', description: 'Welcome!' });
    router.push('/dashboard');
    router.refresh(); // Force a refresh to ensure server components get the new auth state
  }

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setLoading(true);
    if (!auth) {
      toast({
        variant: 'destructive',
        title: 'Authentication not ready',
        description: 'Firebase auth is not initialized.',
      });
      setLoading(false);
      return;
    }
    try {
      if (isLogin) {
        const userCredential = await signInWithEmailAndPassword(auth, values.email, values.password);
        await handleSuccessfulAuth(userCredential.user);
      } else {
        const signupValues = values as z.infer<typeof signupSchema>;
        const userCredential = await createUserWithEmailAndPassword(auth, signupValues.email, signupValues.password);
        await handleSuccessfulAuth(userCredential.user, signupValues.username);
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Authentication Failed',
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleProviderSignIn = async (provider: GoogleAuthProvider) => {
      setLoading(true);
       if (!auth) {
        toast({
            variant: "destructive",
            title: "Authentication not ready",
            description: "Firebase auth is not initialized.",
        });
        setLoading(false);
        return;
    }
    try {
        await signInWithRedirect(auth, provider);
        // The user is redirected, so the code below will not execute in the same flow.
        // The result must be handled on the page the user is redirected back to.
    } catch (error: any) {
        let description = error.message;
        if (error.code === 'auth/unauthorized-domain') {
          description = 'This domain is not authorized for authentication. Please add it to your Firebase project settings in the console.';
        }
        toast({
            variant: "destructive",
            title: "Sign-In Failed",
            description: description,
        });
        setLoading(false);
    }
  }

  const handleGoogleSignIn = () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    handleProviderSignIn(provider);
  };
  
  const handleLogout = async () => {
    if (auth) {
      await auth.signOut();
       await fetch('/api/auth/session', { method: 'DELETE' });
      toast({ title: "Logged Out", description: "You have been successfully logged out." });
      router.push('/login');
       router.refresh();
    }
  };


  return { form, onSubmit, loading, handleGoogleSignIn, handleLogout, handleSuccessfulAuth, setLoading };
};
