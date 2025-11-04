'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Mail, MessageSquare, Building } from 'lucide-react';
import { useState } from 'react';

export default function ContactPage() {
  const { toast } = useToast();
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate form submission
    setTimeout(() => {
      setIsSubmitting(false);
      toast({
        title: 'Message Sent!',
        description: 'Thanks for reaching out. We\'ll get back to you soon.',
      });
      setFormData({ name: '', email: '', message: '' });
    }, 1000);
  };

  return (
    <div className="py-12 md:py-20">
      <div className="container px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-headline tracking-tighter">Get in Touch</h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Have a question, a proposal, or just want to say hello? We'd love to hear from you.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 mt-12 md:mt-20 items-start">
          {/* Contact Form */}
          <div className="bg-card/60 backdrop-blur-xl border border-border/30 rounded-lg p-8">
            <h2 className="text-2xl font-headline mb-6">Send us a Message</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" type="text" placeholder="Your Name" value={formData.name} onChange={handleChange} required />
              </div>
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" type="email" placeholder="you@example.com" value={formData.email} onChange={handleChange} required />
              </div>
              <div>
                <Label htmlFor="message">Message</Label>
                <Textarea id="message" placeholder="Your message..." value={formData.message} onChange={handleChange} required rows={5} />
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? 'Sending...' : 'Send Message'}
              </Button>
            </form>
          </div>

          {/* Contact Info */}
          <div className="space-y-8">
            <div className="flex items-start gap-4">
              <div className="bg-primary/10 p-3 rounded-full border border-primary/20">
                <Mail className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">General Inquiries</h3>
                <p className="text-muted-foreground">For general questions and information.</p>
                <a href="mailto:contact@creatorsurge.ai" className="text-primary hover:underline">contact@creatorsurge.ai</a>
              </div>
            </div>
             <div className="flex items-start gap-4">
              <div className="bg-primary/10 p-3 rounded-full border border-primary/20">
                <MessageSquare className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Sales & Partnerships</h3>
                <p className="text-muted-foreground">Interested in enterprise solutions or partnerships?</p>
                <a href="mailto:sales@creatorsurge.ai" className="text-primary hover:underline">sales@creatorsurge.ai</a>
              </div>
            </div>
             <div className="flex items-start gap-4">
               <div className="bg-primary/10 p-3 rounded-full border border-primary/20">
                <Building className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Our Headquarters</h3>
                <p className="text-muted-foreground">123 Futura Lane<br />Innovate City, CA 94105</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

    