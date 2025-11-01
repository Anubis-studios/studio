# **App Name**: AI Forge

## Core Features:

- Firebase Authentication: Enable user authentication via email/password, Google, Apple, and anonymous login through Firebase Auth.
- User Profile Management: Manage user profiles, including bio, avatar, subscription tier, and project gallery, stored in Firestore.
- AI Influencer Headshot Generation: Automatically generate AI influencer headshot variants (age, style, emotion) using Gemini Vision + Imagen 3, enabling diverse avatar creation.
- Text Content Generation: Generate scripts, captions, bios, tweets, and threads using Gemini 1.5 Pro with templates for various social media platforms; allows one-click copy and export to TXT/Markdown.
- Image Generation: Generate multiple image variants using Imagen 3 via Vertex AI or Stable Diffusion via Replit/Genkit based on text prompts; includes batch generation, upscaling, face swap, and outfit changer functionalities; save images to Firestore.
- Video Generation: Generate lip-synced talking-head videos (15-30s) from uploaded images and scripts using Runway Gen-3 or Pika Labs API; add ElevenLabs voice cloning by uploading a 30s voice sample; export watermark-free 1080p MP4 videos.
- Genkit AI Agent Orchestration: A central Genkit Agent, powered by Gemini 1.5 Flash, provides content calendar planning, image/video/tweet generation, engagement analysis, and deployment, as well as automatic execution.

## Style Guidelines:

- Primary color: Indigo (#4B0082) to evoke a sense of creativity, intelligence, and digital innovation, avoiding cliches. It provides a modern feel without being overly trendy.
- Background color: Light indigo (#E6E6FA), a heavily desaturated tint of the primary color. The brightness is calibrated to create a soft, modern, dark theme with good contrast.
- Accent color: Violet (#8F00FF), analogous to indigo. It is more saturated and brighter to highlight key interactive elements and CTAs, ensuring visibility against the light indigo background.
- Body and headline font: 'Inter', a grotesque-style sans-serif that is modern, machined, objective, and neutral in its appearance.
- Use modern, minimalist icons to represent different AI influencer categories and content types, ensuring clarity and visual appeal in the dashboard.
- Implement a responsive grid layout with glassmorphism cards for a sleek, mobile-first dashboard, ensuring fast loading and installability as a PWA.
- Incorporate subtle animations (e.g., confetti on success) and transitions using Framer Motion to enhance user experience and provide visual feedback.