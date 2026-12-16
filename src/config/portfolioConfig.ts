export interface SkillItem {
  id: string;
  name: string;
  category: 'technical' | 'creative';
  jpTag: string;
  rarity: string;
  description: string;
  flavor: string;
  accent: string;
  shape: 'crystal' | 'ribbon' | 'cube' | 'orbit' | 'prism';
}

export interface TimelineChapter {
  id: string;
  chapter: string;
  title: string;
  jpSubtitle: string;
  description: string;
  moodColor: string;
  badge: string;
}

export interface CollageTab {
  id: string;
  filename: string;
  trait: string;
  line: string;
  jpLabel: string;
  theme: 'pink' | 'green' | 'lavender' | 'dark';
  initialPos: { x: number; y: number; rotate: number };
}

export const PORTFOLIO_CONFIG = {
  identity: {
    name: 'AYUSHI KANT MANI',
    shortName: 'AYUSHI',
    education: 'B.Tech Computer Science Student',
    tagline: 'Not just learning to code. Learning to create entire worlds.',
    email: 'ayushi.m26089@nst.rishihood.edu.in',
    /**
     * Swap this video or fallback image path anytime in /public/videos/ or /public/images/
     */
    portraitVideo: './videos/character-video.mp4?v=2',
    eyePortalVideo: './videos/eye-portal.mp4',
    portraitImage: './images/ayushi-pink-bg.jpg',
    portraitCaption: 'PLAYER_01 // AYUSHI_KANT_MANI.MP4',
    locationLabel: 'CYBER-VERSE // CS_STUDENT',
  },

  /**
   * Background Music Configuration (Local Audio File):
   * 1. Place your licensed/user-provided .mp3 or .wav file in:
   *    public/audio/feels-like-you.mp3
   * 2. Set customAudioUrl: './audio/feels-like-you.mp3' and trackTitle: 'Feels Like You — Faime'.
   * When customAudioUrl is empty, the built-in dreamy anime WebAudio synth plays,
   * and you can also load any local audio file directly from the player UI.
   */
  music: {
    customAudioUrl: './audio/feels-like-you.mp3',
    trackTitle: 'Feels Like You — Faime',
    artistLabel: "FAIME // AYUSHI'S OST",
  },

  about: {
    osLabel: 'AYUSHI_OS v2.6 // CHARACTER PROFILE',
    paragraphs: [
      "Hey! I'm Ayushi Kant Mani, a B.Tech Computer Science student exploring the world of technology, creativity and digital experiences.",
      "I love turning ideas into something visual, interactive and meaningful. I'm curious about how things work, excited about learning new technologies, and always looking for creative ways to solve problems.",
      'For me, every new skill is another way to create something extraordinary.',
    ],
    attributes: [
      { label: 'CLASS', value: 'B.Tech CS Explorer', icon: 'sparkles' as const },
      { label: 'CURIOSITY', value: 'Always Online', icon: 'heart' as const },
      { label: 'CRAFT', value: 'Visual + Interactive', icon: 'gamepad' as const },
      { label: 'QUEST', value: 'World Building', icon: 'star' as const },
    ],
  },

  skills: [
    {
      id: 'python',
      name: 'Python',
      category: 'technical',
      jpTag: 'パイソン // LOGIC',
      rarity: 'CORE_MODULE',
      description: 'Writing clean scripts, exploring logic, and experimenting with problem-solving workflows.',
      flavor: 'A crisp lavender-pink logic core humming with readable syntax.',
      accent: '#FF76B7',
      shape: 'crystal',
    },
    {
      id: 'html',
      name: 'HTML',
      category: 'technical',
      jpTag: 'エイチティーエムエル // BONES',
      rarity: 'WEB_FOUNDATION',
      description: 'Structuring semantic pages and interactive canvases that bring ideas onto the screen.',
      flavor: 'The architectural blueprint behind every floating browser window.',
      accent: '#FFC5DF',
      shape: 'cube',
    },
    {
      id: 'css',
      name: 'CSS',
      category: 'technical',
      jpTag: 'シーエスエス // AESTHETIC',
      rarity: 'STYLE_ENGINE',
      description: 'Crafting expressive layouts, motion, neon glows, editorial typography, and tactile UI.',
      flavor: 'Turns raw structure into pink cyberpunk magic and motion.',
      accent: '#FF3D9A',
      shape: 'prism',
    },
    {
      id: 'git',
      name: 'Git',
      category: 'technical',
      jpTag: 'ギット // TIMELINE',
      rarity: 'VERSION_KEY',
      description: 'Tracking experiments, branching ideas safely, and collaborating across evolving builds.',
      flavor: 'A pocket time-machine for every commit and creative detour.',
      accent: '#D9B8FF',
      shape: 'orbit',
    },
    {
      id: 'ai',
      name: 'Artificial Intelligence (AI)',
      category: 'technical',
      jpTag: 'エーアイ // NEURAL',
      rarity: 'FUTURE_SPARK',
      description: 'Exploring intelligent systems, creative AI tools, and how machines amplify human imagination.',
      flavor: 'An iridescent prism pulsing at the edge of tomorrow.',
      accent: '#9EFF6E',
      shape: 'crystal',
    },
    {
      id: 'creative-thinking',
      name: 'Creative Thinking',
      category: 'creative',
      jpTag: '創造力 // VISION',
      rarity: 'MIND_ARTIFACT',
      description: 'Seeing possibilities everywhere and remixing unexpected references into original worlds.',
      flavor: 'Connects anime storytelling, Y2K nostalgia, and code into one voice.',
      accent: '#FF76B7',
      shape: 'ribbon',
    },
    {
      id: 'problem-solving',
      name: 'Problem Solving',
      category: 'creative',
      jpTag: '問題解決 // STRATEGY',
      rarity: 'MIND_ARTIFACT',
      description: "Finding another way when something doesn't work—and enjoying the puzzle along the way.",
      flavor: 'Every bug is just a locked door waiting for the right key.',
      accent: '#8B4DFF',
      shape: 'cube',
    },
    {
      id: 'design',
      name: 'Design',
      category: 'creative',
      jpTag: 'デザイン // VISUALS',
      rarity: 'MIND_ARTIFACT',
      description: 'Making ideas look and feel interesting through colour, composition, mood, and detail.',
      flavor: 'Balances dreamy softness with sharp futuristic attitude.',
      accent: '#FF3D9A',
      shape: 'prism',
    },
    {
      id: 'learning',
      name: 'Learning',
      category: 'creative',
      jpTag: '学習 // EXP_UP',
      rarity: 'PASSIVE_BUFF',
      description: 'Always exploring something new—asking questions, testing things out, and leveling up daily.',
      flavor: 'Infinite curiosity loop; never stops discovering new realms.',
      accent: '#FFC5DF',
      shape: 'orbit',
    },
    {
      id: 'adaptability',
      name: 'Adaptability',
      category: 'creative',
      jpTag: '適応力 // FLEX',
      rarity: 'PASSIVE_BUFF',
      description: 'Ready for unexpected plot twists, shifting requirements, and brand-new creative challenges.',
      flavor: 'Flows smoothly between chaotic experimentation and calm execution.',
      accent: '#9EFF6E',
      shape: 'ribbon',
    },
  ] satisfies SkillItem[],

  collageTabs: [
    {
      id: 'tab-creative',
      filename: 'creative_thinking.exe',
      trait: 'CREATIVE THINKING',
      line: 'Seeing possibilities everywhere.',
      jpLabel: '可能性は無限大',
      theme: 'pink',
      initialPos: { x: 0, y: 0, rotate: -2.5 },
    },
    {
      id: 'tab-problem',
      filename: 'problem_solving.sys',
      trait: 'PROBLEM SOLVING',
      line: "Finding another way when something doesn't work.",
      jpLabel: '別ルート探索中',
      theme: 'green',
      initialPos: { x: 0, y: 0, rotate: 2 },
    },
    {
      id: 'tab-design',
      filename: 'design_moodboard.psd',
      trait: 'DESIGN',
      line: 'Making ideas look and feel interesting.',
      jpLabel: '美学と直感',
      theme: 'lavender',
      initialPos: { x: 0, y: 0, rotate: -1.5 },
    },
    {
      id: 'tab-learning',
      filename: 'learning_loop.py',
      trait: 'LEARNING',
      line: 'Always exploring something new.',
      jpLabel: '毎日アップデート',
      theme: 'dark',
      initialPos: { x: 0, y: 0, rotate: 2.5 },
    },
    {
      id: 'tab-adaptability',
      filename: 'adaptability_patch.sh',
      trait: 'ADAPTABILITY',
      line: 'Ready for unexpected plot twists.',
      jpLabel: '予測不能も楽しむ',
      theme: 'pink',
      initialPos: { x: 0, y: 0, rotate: -1 },
    },
  ] satisfies CollageTab[],

  timeline: [
    {
      id: 'ch-01',
      chapter: 'CHAPTER 01 — THE BEGINNING',
      title: 'The Spark',
      jpSubtitle: '第01章・はじまり',
      description: 'Started my journey in Computer Science.',
      moodColor: '#FFC5DF',
      badge: 'ORIGIN',
    },
    {
      id: 'ch-02',
      chapter: 'CHAPTER 02 — THE EXPLORATION',
      title: 'Building the Toolkit',
      jpSubtitle: '第02章・探求',
      description: 'Exploring Python, HTML, CSS, Git and Artificial Intelligence.',
      moodColor: '#FF76B7',
      badge: 'TOOLKIT',
    },
    {
      id: 'ch-03',
      chapter: 'CHAPTER 03 — THE CREATIVE SIDE',
      title: 'Where Code Meets Art',
      jpSubtitle: '第03章・創造',
      description: 'Discovering the connection between technology, design and creativity.',
      moodColor: '#D9B8FF',
      badge: 'SYNTHESIS',
    },
    {
      id: 'ch-04',
      chapter: 'CHAPTER 04 — LOADING...',
      title: 'In Motion',
      jpSubtitle: '第04章・進行中',
      description: 'Learning, experimenting, building and discovering what comes next.',
      moodColor: '#FF3D9A',
      badge: 'ACTIVE',
    },
    {
      id: 'ch-05',
      chapter: 'CHAPTER 05 — THE FUTURE',
      title: 'Blank Canvas',
      jpSubtitle: '第05章・未来',
      description: 'Still unwritten.',
      moodColor: '#9EFF6E',
      badge: 'OPEN_WORLD',
    },
  ] satisfies TimelineChapter[],

  /**
   * Placeholder social links — replace '#' with your real profile URLs whenever ready.
   */
  socialPlaceholders: [
    { id: 'github', label: 'GitHub', handle: '@your-github (edit in config)', url: '#contact', isPlaceholder: true },
    { id: 'linkedin', label: 'LinkedIn', handle: '/in/your-linkedin (edit in config)', url: '#contact', isPlaceholder: true },
    { id: 'instagram', label: 'Instagram', handle: '@your-handle (edit in config)', url: '#contact', isPlaceholder: true },
  ],
};
