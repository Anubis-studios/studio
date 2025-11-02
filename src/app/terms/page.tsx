import { Icons } from '@/components/icons';
import Link from 'next/link';

export default function TermsOfServicePage() {
  return (
    <div className="bg-background text-foreground min-h-screen">
      <header className="py-4 px-4 sm:px-6 lg:px-8 border-b border-border/30 sticky top-0 bg-background/80 backdrop-blur-lg z-10">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
            <Link href="/" className="flex items-center gap-2">
                 <Icons.logo className="h-8 w-8 text-primary" />
                <h1 className="text-2xl font-headline">Creator Surge A.I</h1>
            </Link>
            <Link href="/" className="text-sm font-medium hover:text-primary transition-colors">
                Back to App
            </Link>
        </div>
      </header>
      <main className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <article className="prose prose-invert prose-headings:font-headline prose-headings:text-primary prose-a:text-primary hover:prose-a:text-primary/80 prose-strong:text-foreground">
          <h2>Terms of Service</h2>
          <p className="text-muted-foreground">Last Updated: November 1, 2025</p>

          <p>Welcome to Creator Surge A.I ("we," "our," or "us"). These Terms of Service ("Terms") govern your use of our web application (the "Service"). By accessing or using our Service, you agree to be bound by these Terms.</p>

          <h3>1. Description of Service</h3>
          <p>Creator Surge A.I is an all-in-one AI hub for creators to build, manage, and deploy AI influencers, content, and bots with zero code. Our features include:</p>
          <ul>
            <li><strong>AI Influencer Creation:</strong> Design and customize virtual influencers with unique personalities, appearances, and styles.</li>
            <li><strong>Content Studio:</strong> Generate text-based content like social media posts, blog ideas, and video scripts using AI-powered templates.</li>
            <li><strong>AI Agent Orchestrator:</strong> Use high-level commands to direct an AI agent to plan content calendars, generate media, and execute content strategies.</li>
            <li><strong>Bot & Mini-App Builder:</strong> Create and configure automated bots for platforms like Telegram and deploy simple web applications.</li>
            <li><strong>TikTok-Style Upload System:</strong> Upload your own media (images, videos) to be used with or by your AI influencers.</li>
            <li><strong>Direct Messaging:</strong> Communicate with your AI influencers or other users within the platform.</li>
            <li><strong>Credit System:</strong> Purchase and use credits to access generative AI features.</li>
          </ul>

          <h3>2. User Accounts</h3>
          <p>To use most features of the Service, you must create an account. You are responsible for maintaining the confidentiality of your account password and for all activities that occur under your account. You agree to notify us immediately of any unauthorized use of your account.</p>
          
          <h2>Community Guidelines & Code of Conduct</h2>
          <p>Our mission is to empower creativity through AI. To achieve this, we must ensure our platform is a safe, respectful, and positive environment for all users. This Code of Conduct applies to all content created, uploaded, or generated on Creator Surge A.I, including AI influencers, their generated content, and user interactions.</p>

          <h3>3. Safety and Respectful Interaction</h3>
          <h4>3.1. Hate Speech and Hateful Behavior</h4>
          <p>We do not permit content that attacks, demeans, or promotes discrimination against individuals or groups based on race, ethnicity, national origin, religion, sexual orientation, gender identity, disability, or other protected characteristics. This applies to both user-uploaded content and AI-generated content.</p>
          <h4>3.2. Harassment and Bullying</h4>
          <p>Do not engage in or create content that targets individuals with abuse, threats, or humiliation. This includes creating AI influencers designed to bully or harass real people or using the direct messaging feature to send unwanted, offensive messages.</p>
          <h4>3.3. Dangerous Content and Self-Harm</h4>
          <p>Content that glorifies, promotes, or provides instructions for self-harm, suicide, or dangerous acts is strictly prohibited. You may not use Creator Surge A.I to generate content that could realistically lead to physical harm.</p>
          <h4>3.4. Nudity and Sexually Explicit Content</h4>
          <p>Do not create or upload content that is pornographic or sexually explicit. While artistic and non-sexual nudity may be permitted in some contexts, we reserve the right to remove any content we deem inappropriate. The creation of AI-generated explicit material, especially involving realistic depictions, is forbidden.</p>

          <h3>4. Authenticity and Platform Integrity</h3>
          <h4>4.1. Impersonation and Deceptive Content</h4>
          <p>Do not impersonate other individuals, brands, or organizations in a way that is intended to deceive. While creating AI influencers involves crafting a persona, you may not use them to fraudulently represent a real person or entity without permission. AI-generated content that is indistinguishable from reality (deepfakes) must not be used for malicious deception, such as spreading misinformation or creating non-consensual imagery.</p>
          <h4>4.2. Spam and Misleading Schemes</h4>
          <p>Do not use Creator Surge A.I to generate spam, engage in phishing, or promote fraudulent financial schemes. The platform is for creative purposes, not for deceptive mass-messaging or financial fraud.</p>
          <h4>4.3. Misinformation</h4>
          <p>Do not use our tools to create and spread harmful misinformation that could cause real-world harm, such as content that undermines civic processes (e.g., elections) or public health and safety.</p>

          <h3>5. Intellectual Property</h3>
          <p>Respect the intellectual property of others. Do not upload content for which you do not own the rights, or use our AI tools to knowingly replicate copyrighted characters, logos, or other protected materials in a way that infringes on copyright or trademark law.</p>

          <h3>6. Credit System & Payments</h3>
          <h4>6.1. Purchasing Credits</h4>
          <p>Certain features of the Service, particularly those involving generative AI, require "Credits." You can purchase Credits through the "Credits" page in your dashboard. We offer various bundles at different price points.</p>
          <h4>6.2. Stripe Integration</h4>
          <p>All payments are processed securely through our third-party payment processor, Stripe. When you make a purchase, you are providing your payment information directly to Stripe. We do not store your full credit card information.</p>
          <h4>6.3. Webhook for Credit Allocation</h4>
          <p>Upon a successful payment via Stripe, a webhook notifies our system. We then automatically and securely update your account balance with the purchased number of credits. This process typically occurs within moments of a successful transaction.</p>
          <h4>6.4. Credit Usage and Refunds</h4>
          <p>Credits are non-refundable and have no cash value outside of the Creator Surge A.I platform. They are used to pay for the computational resources required for AI generation tasks. The number of credits required for each task may vary and will be displayed before you confirm the action.</p>

          <h3>7. User-Generated Content</h3>
          <p>You retain ownership of the content you create and upload to the Service ("User Content"). However, by using the Service, you grant us a worldwide, non-exclusive, royalty-free license to use, reproduce, modify, and display your User Content solely for the purpose of operating and providing the Service to you.</p>

          <h3>8. Intellectual Property of Generated Content</h3>
          <p>The ownership of content generated by AI through the Service (e.g., images, text, videos) is subject to the terms of the underlying AI models (e.g., Google's Gemini, Imagen, Veo). While you may use the generated content in accordance with these Terms, you must ensure your use complies with the policies of those third-party providers. We do not claim any ownership over the content generated by AI for you.</p>

          <h3>9. Prohibited Conduct</h3>
          <p>You agree not to use the Service to:</p>
          <ul>
            <li>Create or disseminate content that is illegal, harmful, harassing, or violates the rights of others.</li>
            <li>Generate content that violates the safety policies of our underlying AI model providers.</li>
            <li>Attempt to reverse-engineer or gain unauthorized access to the Service or its systems.</li>
            <li>Use the Service for any purpose other than its intended use.</li>
          </ul>

          <h3>10. Termination</h3>
          <p>We may terminate or suspend your account at any time, without prior notice or liability, for any reason, including if you breach these Terms. Upon termination, your right to use the Service will immediately cease.</p>

          <h3>11. Disclaimers and Limitation of Liability</h3>
          <p>The Service is provided "as is" without any warranties. We do not guarantee that the Service will be error-free or that the content generated will be accurate or suitable for any purpose. In no event shall Creator Surge A.I be liable for any indirect, incidental, or consequential damages arising out of your use of the Service.</p>

          <h3>12. Changes to Terms</h3>
          <p>We reserve the right to modify these Terms at any time. We will notify you of any changes by posting the new Terms on this page. Your continued use of the Service after any such changes constitutes your acceptance of the new Terms.</p>

          <h3>13. Contact Us</h3>
          <p>If you have any questions about these Terms, please contact us at support@aicreatorsurge.com.</p>
        </article>
      </main>
    </div>
  );
}
