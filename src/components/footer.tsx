'use client';

import Link from 'next/link';
import { Icons } from './icons';
import { usePathname } from 'next/navigation';


export default function Footer() {
  const pathname = usePathname();

  // Hide footer on dashboard pages
  if (pathname.startsWith('/dashboard') || pathname.startsWith('/version')) {
    return null;
  }

  return (
    <footer className="bg-card/30 border-t border-border/30 mt-auto">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8">
          <div className="col-span-2 lg:col-span-2">
             <Link href="/" className="flex items-center space-x-2">
                <Icons.logo className="h-8 w-8 text-primary" />
                <span className="font-bold text-lg">Creator Surge A.I</span>
            </Link>
            <p className="mt-4 text-base text-muted-foreground">
              The all-in-one platform for creating and monetizing virtual personas.
            </p>
             <p className="mt-4 text-base text-muted-foreground">
              Contact us at: <a href="mailto:epticwolf27@gmail.com" className="hover:text-primary">epticwolf27@gmail.com</a>
            </p>
          </div>
          
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Product</h3>
            <ul className="mt-4 space-y-4">
              <li><Link href="/features" className="text-base text-foreground hover:text-primary">Features</Link></li>
              <li><Link href="/pricing" className="text-base text-foreground hover:text-primary">Pricing</Link></li>
               <li><Link href="/login" className="text-base text-foreground hover:text-primary">Login</Link></li>
              <li><Link href="/signup" className="text-base text-foreground hover:text-primary">Sign Up</Link></li>
            </ul>
          </div>
           <div>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Company</h3>
            <ul className="mt-4 space-y-4">
              <li><Link href="/about" className="text-base text-foreground hover:text-primary">About Us</Link></li>
              <li><Link href="/contact" className="text-base text-foreground hover:text-primary">Contact</Link></li>
               <li><Link href="#" className="text-base text-foreground hover:text-primary">Blog</Link></li>
               <li><Link href="/version" className="text-base text-foreground hover:text-primary">App Version</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Legal</h3>
            <ul className="mt-4 space-y-4">
                <li><Link href="/terms" className="text-base text-foreground hover:text-primary">Terms of Service</Link></li>
                <li><Link href="#" className="text-base text-foreground hover:text-primary">Privacy Policy</Link></li>
                <li><Link href="#" className="text-base text-foreground hover:text-primary">Cookies Policy</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 border-t border-border/50 pt-8">
            <p className="text-base text-muted-foreground text-center">&copy; {new Date().getFullYear()} Creator Surge A.I. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
