
import { BrainCircuit, Video, Type, Briefcase, Bot, Code, Palette, Mic, Beaker, Users, Gamepad, Zap } from 'lucide-react';

export const aiToolsCategories = [
  {
    category: 'AI Productivity Tools',
    icon: BrainCircuit,
    subCategories: [
      {
        title: 'Personal Assistant',
        tools: [
          { name: 'MagicTrips', description: 'Builds personalized travel itineraries.', isInternal: true },
          { name: 'Monica', description: 'Multifunctional AI assistant for chat, writing, coding.' },
          { name: 'You', description: 'AI-powered private search engine.' },
          { name: 'Jigso', description: 'Automates alerts and data retrieval for teams.' },
        ],
      },
      {
        title: 'Research',
        tools: [
          { name: 'SoBrief', description: 'Book summaries in 40 languages.' },
          { name: 'Consensus', description: 'Searches 200M+ scientific papers.' },
          { name: 'Julius AI', description: 'Real-time data analysis and automation.' },
          { name: 'Scite', description: 'Smart citations and research insights.' },
        ],
      },
      {
        title: 'Spreadsheets',
        tools: [
          { name: 'Lido', description: 'Converts PDFs to Excel.' },
          { name: 'Gigasheet', description: 'No-code big data analysis.' },
          { name: 'Rows AI', description: 'AI-powered spreadsheet dashboards.' },
          { name: 'Zoho Sheet', description: 'Collaborative online spreadsheet platform.' },
        ],
      },
      {
        title: 'Translator',
        tools: [
          { name: 'DeepL Translator', description: 'High-accuracy translation.' },
          { name: 'Google Translate', description: 'Supports 100+ languages.' },
          { name: 'Microsoft Translator', description: 'Real-time multilingual translation.' },
          { name: 'Synthesia', description: 'Multilingual video creation with voice translation.' },
        ],
      },
      {
        title: 'Presentations',
        tools: [
          { name: 'Plus AI', description: 'Enhances Google Slides.' },
          { name: 'Tome', description: 'Auto-generates presentations.' },
          { name: 'Simplified', description: 'Design and marketing suite.' },
          { name: 'PowerMode AI', description: 'Startup-focused pitch decks.' },
        ],
      },
    ],
  },
  {
    category: 'AI Video Tools',
    icon: Video,
    subCategories: [
      {
        title: 'Video Enhancer',
        tools: [
          { name: 'Topaz Video AI', description: 'Upscales and restores video quality.' },
          { name: 'AVCLabs Video Enhancer AI', description: 'Noise removal and sharpening.' },
          { name: 'HitPaw Video Enhancer', description: 'One-click video enhancement.' },
          { name: 'Pixop', description: 'Cloud-based video remastering.' },
        ],
      },
      {
        title: 'Video Editing',
        tools: [
          { name: 'Descript', description: 'Edit video by editing transcript.' },
          { name: 'Runway', description: 'Real-time editing with AI tools.' },
          { name: 'CapCut', description: 'Mobile editor with AI effects.' },
          { name: 'Wondershare Filmora', description: 'Easy editor with scene detection.' },
        ],
      },
      {
        title: 'Video Generators',
        tools: [
          { name: 'Synthesia', description: 'Avatar-led videos from text.' },
          { name: 'Pictory', description: 'Turns scripts into videos.' },
          { name: 'Lumen5', description: 'Converts articles into videos.' },
          { name: 'invideo AI', description: 'Full-length video generation.' },
        ],
      },
      {
        title: 'Text to Video',
        tools: [
          { name: 'Text to Video', description: 'Create a talking head video from an image and a script.', isInternal: true },
          { name: 'Fliki', description: 'Blog-to-video with narration.' },
          { name: 'Steve.AI', description: 'Text to animated/live-action video.' },
          { name: 'Animoto', description: 'Drag-and-drop video builder.' },
          { name: 'Veed.io', description: 'Text-to-video and voiceovers.' },
        ],
      },
    ],
  },
  {
    category: 'AI Text Generators',
    icon: Type,
    subCategories: [
      {
        title: 'Prompt Generators',
        tools: [
          { name: 'Promptimize', description: 'Enhances prompt quality.' },
          { name: 'PromptHero', description: 'Discover and share prompts.' },
          { name: 'PromptPerfect', description: 'Real-time prompt optimization.' },
        ],
      },
      {
        title: 'Writing Generators',
        tools: [
          { name: 'Writing Generators', description: 'Generate text content for social media, blogs, and more.', isInternal: true },
          { name: 'ChatGPT', description: 'Research, writing, automation.' },
          { name: 'Jasper', description: 'Marketing copy and content.' },
          { name: 'Writesonic', description: 'Real-time content generation.' },
        ],
      },
      {
        title: 'Paraphrasing',
        tools: [
          { name: 'Quillbot', description: 'Paraphrasing and summarizing.' },
          { name: 'Aithor', description: 'Rewrites and checks plagiarism.' },
          { name: 'Rytr', description: 'Multilingual content generation.' },
        ],
      },
      {
        title: 'Storyteller',
        tools: [
          { name: 'Talefy', description: 'Illustrated storytelling.' },
          { name: 'Sudowrite', description: 'Creative writing and editing.' },
          { name: 'NovelAI', description: 'Secure, customizable storytelling.' },
        ],
      },
      {
        title: 'Copywriting',
        tools: [
          { name: 'Anyword', description: 'Optimized marketing copy.' },
          { name: 'AI Text Humanizer', description: 'Natural-sounding AI text.' },
          { name: 'HubSpot', description: 'CRM-integrated marketing copy.' },
        ],
      },
    ],
  },
  {
    category: 'AI Business Tools',
    icon: Briefcase,
    subCategories: [
        { title: 'Website Builders', tools: [
            { name: 'AI Website Architect', description: 'Build with AI in seconds. Free domain, email, and SSL.' },
            { name: 'Durable', description: 'Instant websites with branding.' },
            { name: 'Bookmark', description: 'Smart design suggestions.' },
            { name: 'Webflow', description: 'Design + CMS + hosting.' },
            { name: 'Zyro', description: 'Drag-and-drop builder with AI content.' },
        ]},
        { title: 'Marketing', tools: [
            { name: 'Ocoya', description: 'Social media automation.' },
            { name: 'Copy.ai', description: 'Ad headlines and product descriptions.' },
            { name: 'AdCreative.ai', description: 'High-converting ad creatives.' },
            { name: 'Unbounce', description: 'Landing page builder with optimization.' },
        ]},
        { title: 'Finance', tools: [
            { name: 'Truewind', description: 'Bookkeeping and reporting.' },
            { name: 'Trovata', description: 'Cash flow forecasting.' },
            { name: 'Zeni', description: 'AI-powered accounting.' },
            { name: 'Numeral', description: 'Financial ops and compliance.' },
        ]},
        { title: 'Project Management', tools: [
            { name: 'Motion', description: 'Calendar + task manager.' },
            { name: 'ClickUp', description: 'AI-enhanced productivity.' },
            { name: 'Notion AI', description: 'Smart writing and summaries.' },
            { name: 'Asana', description: 'AI for task prediction and reporting.' },
        ]},
        { title: 'Social Media', tools: [
            { name: 'Predis.ai', description: 'Generates posts and hashtags.' },
            { name: 'Lately', description: 'Repurposes long-form content.' },
            { name: 'SocialBee', description: 'Scheduling and targeting.' },
            { name: 'Metricool', description: 'Analytics and planning.' },
        ]},
    ]
  },
  {
    category: 'AI Image Tools',
    icon: Palette,
    subCategories: [
        { title: 'Design Generators', tools: [
            { name: 'Canva', description: 'Templates for logos and posts.' },
            { name: 'Looka', description: 'Brand kits and logos.' },
            { name: 'Visme', description: 'Infographics and reports.' },
            { name: 'Simplified', description: 'Design + marketing suite.' },
        ]},
        { title: 'Image Generators', tools: [
            { name: 'Image Generators', description: 'Generate multiple image variants from a text prompt.', isInternal: true },
            { name: 'Midjourney', description: 'Artistic image generation.' },
            { name: 'DALL·E', description: 'Realistic and imaginative visuals.' },
            { name: 'Artbreeder', description: 'Image blending and evolution.' },
            { name: 'NightCafe', description: 'Multiple styles and community features.' },
        ]},
        { title: 'Image Editing', tools: [
            { name: 'Remove.bg', description: 'Background removal.' },
            { name: 'Cleanup.pictures', description: 'Erases unwanted elements.' },
            { name: 'Pixlr', description: 'Browser-based editor.' },
            { name: 'Luminar Neo', description: 'Professional photo editing.' },
        ]},
        { title: 'Text to Image', tools: [
            { name: 'Craiyon', description: 'Fast, quirky image generation.' },
            { name: 'DeepAI', description: 'Stylized image creation.' },
            { name: 'Dream by Wombo', description: 'Mobile art generator.' },
            { name: 'Playground AI', description: 'Multiple models and styles.' },
        ]},
    ]
  },
  {
    category: 'AI Audio Generators',
    icon: Mic,
    subCategories: [
        { title: 'Audio Editing', tools: [
            { name: 'Auphonic', description: 'Levels and enhances audio.' },
            { name: 'Adobe Audition', description: 'Noise reduction and mastering.' },
            { name: 'Descript', description: 'Edit audio via transcript.' },
            { name: 'Cleanvoice AI', description: 'Removes stutters and noise.' },
        ]},
        { title: 'Text to Speech', tools: [
            { name: 'ElevenLabs', description: 'Realistic voice synthesis.' },
            { name: 'Play.ht', description: 'Lifelike speech in many languages.' },
            { name: 'Murf.ai', description: 'Studio-quality voiceovers.' },
            { name: 'LOVO', description: '400+ voices across 100+ languages.' },
        ]},
        { title: 'Music', tools: [
            { name: 'Soundraw', description: 'Royalty-free music generation.' },
            { name: 'AIVA', description: 'Composes cinematic music.' },
            { name: 'Boomy', description: 'Create and publish songs.' },
            { name: 'Amper Music', description: 'Music for video and games.' },
        ]},
        { title: 'Transcriber', tools: [
            { name: 'Otter.ai', description: 'Real-time transcription.' },
            { name: 'Whisper by OpenAI', description: 'Multilingual transcription.' },
            { name: 'Sonix', description: 'Fast transcription with editing.' },
            { name: 'Trint', description: 'Transcribes and translates audio.' },
        ]},
    ]
  },
  {
    category: 'AI Art Generators',
    icon: Palette,
    subCategories: [
        { title: 'Cartoon Generators', tools: [
            { name: 'Toongineer Cartoonizer', description: 'Photo to cartoon.' },
            { name: 'Cartoonify', description: 'Selfie to animated character.' },
            { name: 'AI Picasso', description: 'Stylized cartoon filters.' },
            { name: 'Avatoon', description: 'Personalized cartoon avatars.' },
        ]},
        { title: 'Portrait Generators', tools: [
            { name: 'Artbreeder', description: 'Portrait blending.' },
            { name: 'Remini', description: 'Restores blurry portraits.' },
            { name: 'Portrait AI', description: 'Renaissance-style portraits.' },
            { name: 'Fotor AI Portraits', description: 'Stylized headshots.' },
        ]},
        { title: 'Avatars', tools: [
            { name: 'Ready Player Me', description: 'Cross-platform avatars.' },
            { name: 'Zmoji', description: 'Emoji-style avatars.' },
            { name: 'Lensa AI', description: 'Artistic avatars from selfies.' },
            { name: 'Avatarify', description: 'Real-time animated avatars.' },
        ]},
        { title: 'Logo Generator', tools: [
            { name: 'Looka', description: 'Logos and brand kits.' },
            { name: 'Brandmark', description: 'Keyword-based logo creation.' },
            { name: 'Tailor Brands', description: 'Logos + business tools.' },
            { name: 'LogoMakr', description: 'Drag-and-drop logo builder.' },
        ]},
        { title: '3D', tools: [
            { name: 'Spline', description: 'Interactive 3D design.' },
            { name: 'Kaedim', description: '2D to 3D model conversion.' },
            { name: 'Masterpiece Studio', description: '3D sculpting and animation.' },
            { name: 'Luma AI', description: 'Photorealistic 3D scenes.' },
        ]},
    ]
  },
  {
    category: 'Automation Tools',
    icon: Zap,
    subCategories: [
        { title: 'Workflows', tools: [
            { name: 'Zapier', description: 'Connects apps and automates tasks.' },
            { name: 'Make', description: 'Visual builder for complex logic.' },
            { name: 'Bardeen', description: 'Automates browser tasks.' },
            { name: 'Parabola', description: 'Data-heavy workflow automation.' },
        ]},
        { title: 'AI Agents', tools: [
            { name: 'AI Agents', description: 'Orchestrate an AI agent to perform tasks.', isInternal: true },
            { name: 'AutoGPT', description: 'Autonomous GPT agent.' },
            { name: 'AgentGPT', description: 'Custom deployable agents.' },
            { name: 'Taskade AI', description: 'Task manager with agents.' },
            { name: 'HyperWrite', description: 'Browses and writes for you.' },
        ]},
    ]
  },
  {
    category: 'AI Code Tools',
    icon: Code,
    subCategories: [
        { title: 'Code Assistant', tools: [
            { name: 'GitHub Copilot', description: 'Autocompletes and suggests code.' },
            { name: 'Codeium', description: 'Free assistant for 70+ languages.' },
            { name: 'Tabnine', description: 'Code completion from open-source.' },
            { name: 'Kite', description: 'Real-time suggestions and docs.' },
        ]},
        { title: 'Low-Code/No-Code', tools: [
            { name: 'Bubble', description: 'Visual full-stack builder.' },
            { name: 'Thunkable', description: 'Mobile app builder.' },
            { name: 'Adalo', description: 'Native app creation.' },
            { name: 'Glide', description: 'Spreadsheet to mobile app.' },
        ]},
        { title: 'SQL', tools: [
            { name: 'SeekWell', description: 'SQL from plain English.' },
            { name: 'AI2sql', description: 'Natural language to SQL.' },
            { name: 'Text2SQL.AI', description: 'Questions to SQL queries.' },
            { name: 'Dataherald', description: 'SQL generation and dashboards.' },
        ]},
    ]
  },
  {
    category: 'Miscellaneous AI Tools',
    icon: Beaker,
    subCategories: [
        { title: 'Fitness', tools: [
            { name: 'Fitbod', description: 'Personalized workout plans.' },
            { name: 'Freeletics', description: 'AI coaching for bodyweight training.' },
            { name: 'Aaptiv', description: 'Audio-guided workouts.' },
            { name: 'Jefit', description: 'Gym plans with AI suggestions.' },
        ]},
        { title: 'Religion', tools: [
            { name: 'BibleGPT', description: 'Answers and explains Bible passages.' },
            { name: 'QuranGPT', description: 'AI interpretation of the Quran.' },
            { name: 'Spiritual AI', description: 'Meditative reflections.' },
            { name: 'Faith Forward', description: 'AI devotionals and study aids.' },
        ]},
        { title: 'Students', tools: [
            { name: 'Quizlet', description: 'Flashcards and study sets.' },
            { name: 'Socratic by Google', description: 'Homework help.' },
            { name: 'StudyMonkey', description: 'Quizzes from textbooks.' },
            { name: 'Knowji', description: 'Vocabulary learning with AI.' },
        ]},
        { title: 'Fashion', tools: [
            { name: 'Vue.ai', description: 'Styling and product tagging.' },
            { name: 'Fashwell', description: 'Visual search and outfit ideas.' },
            { name: 'AI Stylist', description: 'Personal fashion assistant.' },
            { name: 'Revery AI', description: 'Virtual try-on and personalization.' },
        ]},
        { title: 'Gift Ideas', tools: [
            { name: 'Giftastic', description: 'Curated gift suggestions.' },
            { name: 'AI Gift Finder', description: 'Matches gifts to traits.' },
            { name: 'SmartGift', description: 'Lets recipients choose gifts.' },
            { name: 'GiftWizard', description: 'Gifting assistant for e-commerce.' },
        ]},
    ]
  },
];
