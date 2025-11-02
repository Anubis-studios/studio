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
} from 'firebase/auth';
import { useAuth as useFirebaseAuth } from '@/firebase';
import { useToast } from '@/hooks/use-toast';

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
        await signInWithEmailAndPassword(auth, values.email, values.password);
        toast({ title: 'Login Successful', description: 'Welcome back!' });
        router.push('/dashboard');
      } else {
        await createUserWithEmailAndPassword(auth, values.email, values.password);
        toast({ title: 'Signup Successful', description: 'Your account has been created.' });
        router.push('/dashboard');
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

  const handleGoogleSignIn = async () => {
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
        const provider = new GoogleAuthProvider();
        await signInWithPopup(auth, provider);
        toast({ title: "Login Successful", description: "Welcome!" });
        router.push('/dashboard');
    } catch (error: any) {
        // Don't show an error toast if the user closes the popup
        if (error.code === 'auth/popup-closed-by-user') {
            return;
        }
        toast({
            variant: "destructive",
            title: "Google Sign-In Failed",
            description: error.message,
        });
    } finally {
        setLoading(false);
    }
  };

  const handleFacebookSignIn = async () => {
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
      const provider = new FacebookAuthProvider();
      await signInWithPopup(auth, provider);
      toast({ title: 'Login Successful', description: 'Welcome!' });
      router.push('/dashboard');
    } catch (error: any) {
      if (error.code === 'auth/popup-closed-by-user') {
        return;
      }
      toast({
        variant: 'destructive',
        title: 'Facebook Sign-In Failed',
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };


  return { form, onSubmit, loading, handleGoogleSignIn, handleFacebookSignIn };
};
