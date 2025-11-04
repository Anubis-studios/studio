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
  FacebookAuthProvider,
  signInWithPopup,
  User,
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

const createSessionCookie = async (idToken: string) => {
    const res = await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
    });
    if (!res.ok) {
        throw new Error('Failed to create session cookie');
    }
};

const deleteSessionCookie = async () => {
  await fetch('/api/auth/session', { method: 'DELETE' });
}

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
    const idToken = await user.getIdToken();
    await createSessionCookie(idToken);

    // Create user profile in Firestore on signup
    if (!isLogin && firestore) {
      const userProfileRef = doc(firestore, 'users', user.uid);
      await setDoc(userProfileRef, {
        id: user.uid,
        userId: user.uid,
        email: user.email,
        displayName: username || user.displayName,
        photoURL: user.photoURL,
        createdAt: new Date().toISOString(),
        credits: 100, // Initial credits
      }, { merge: true });
    }

    toast({ title: isLogin ? 'Login Successful' : 'Signup Successful', description: 'Welcome!' });
    router.push('/dashboard');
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

  const handleProviderSignIn = async (provider: GoogleAuthProvider | FacebookAuthProvider) => {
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
        const result = await signInWithPopup(auth, provider);
        await handleSuccessfulAuth(result.user);
    } catch (error: any) {
        if (error.code === 'auth/popup-closed-by-user') {
            setLoading(false);
            return;
        }
        toast({
            variant: "destructive",
            title: "Sign-In Failed",
            description: error.message,
        });
    } finally {
        setLoading(false);
    }
  }

  const handleGoogleSignIn = () => handleProviderSignIn(new GoogleAuthProvider());
  const handleFacebookSignIn = () => handleProviderSignIn(new FacebookAuthProvider());
  
  const handleLogout = async () => {
    if (auth) {
      await auth.signOut();
      await deleteSessionCookie();
      toast({ title: "Logged Out", description: "You have been successfully logged out." });
      router.push('/login');
    }
  };


  return { form, onSubmit, loading, handleGoogleSignIn, handleFacebookSignIn, handleLogout };
};

    