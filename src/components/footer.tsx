'use client';

import Link from 'next/link';
import { Icons } from './icons';

export default function Footer() {
  return (
    <footer className="bg-card/30 border-t border-border/30 mt-auto">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8">
          <div className="col-span-2 lg:col-span-1">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Need help?</h3>
            <p className="mt-4 text-base text-foreground">
              Reach us at: <a href="mailto:epticwolf27@gmail.com" className="hover:text-primary">epticwolf27@gmail.com</a>
            </p>
          </div>
          <div className="mt-12 md:mt-0">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Generate</h3>
            <ul className="mt-4 space-y-4">
              <li><Link href="#" className="text-base text-foreground hover:text-primary">Generate Creatives</Link></li>
              <li><Link href="#" className="text-base text-foreground hover:text-primary">Generate Product Photoshoots AI</Link></li>
              <li><Link href="#" className="text-base text-foreground hover:text-primary">Generate Text & Headlines</Link></li>
              <li><Link href="#" className="text-base text-foreground hover:text-primary">Generate Stock Images</Link></li>
            </ul>
          </div>
          <div className="mt-12 md:mt-0">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Resources</h3>
            <ul className="mt-4 space-y-4">
              <li><Link href="#" className="text-base text-foreground hover:text-primary">ROI Calculator</Link></li>
              <li><Link href="#" className="text-base text-foreground hover:text-primary">Blog</Link></li>
              <li><Link href="#" className="text-base text-foreground hover:text-primary">Affiliate</Link></li>
              <li><Link href="#" className="text-base text-foreground hover:text-primary">Agency Partnership Program</Link></li>
              <li><Link href="#" className="text-base text-foreground hover:text-primary">Media</Link></li>
            </ul>
          </div>
          <div className="mt-12 md:mt-0">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Analyse</h3>
            <ul className="mt-4 space-y-4">
              <li><Link href="#" className="text-base text-foreground hover:text-primary">Creative Insight</Link></li>
              <li><Link href="#" className="text-base text-foreground hover:text-primary">Competitor Insight</Link></li>
            </ul>
          </div>
          <div className="mt-12 md:mt-0">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Automate</h3>
            <ul className="mt-4 space-y-4">
                <li><Link href="#" className="text-base text-foreground hover:text-primary">Custom Templates</Link></li>
            </ul>
          </div>
           <div className="mt-12 md:mt-0">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Predict</h3>
            <ul className="mt-4 space-y-4">
                <li><Link href="#" className="text-base text-foreground hover:text-primary">Creative Scoring AI</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 border-t border-border/50 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
                <div className="flex items-center space-x-4">
                    <Icons.logo className="h-8 w-8 text-primary" />
                    <p className="text-base text-foreground">Creator Surge A.I</p>
                </div>
                <div className="mt-4 md:mt-0 flex flex-wrap gap-x-6 gap-y-2 justify-center">
                    <Link href="/terms" className="text-sm text-muted-foreground hover:text-primary">Terms of Service for Online Subscribers</Link>
                    <Link href="/terms" className="text-sm text-muted-foreground hover:text-primary">Terms of Service for Enterprises</Link>
                    <Link href="#" className="text-sm text-muted-foreground hover:text-primary">Privacy Policy</Link>
                    <Link href="#" className="text-sm text-muted-foreground hover:text-primary">Cookies Policy</Link>
                    <Link href="#" className="text-sm text-muted-foreground hover:text-primary">Legal Notice</Link>
                </div>
            </div>
        </div>
      </div>
    </footer>
  );
}
