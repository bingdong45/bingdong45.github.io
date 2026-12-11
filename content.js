// Content for all the overlays — Mason's (Bingyixuan Dong) CV-classroom.
// Kept deliberately light: names and titles, no descriptions. See EDITING.md for a field-by-field guide.

window.CONTENT = {
  profile: {
    name: 'Bingyixuan (Mason) Dong',
    role: 'Master\'s student in Computer Science at Cornell · interested in HCI and education',
    location: 'Ithaca, NY',
  },

  // ---- the big chalkboard: research ----
  // Names only, on purpose: each entry says the project exists and where — no descriptions.
  //   title — the project name.   lab / when — shown on the chalkboard and in the panel.   pi — shown in the panel.
  //   outcome — optional one-line result (e.g. a paper).   href + link — optional real link (omit href and none is shown).
  // Clicking the chalkboard walks you up to it; clicking again (or "Research" in the bottom bar) opens the panel.
  whiteboard: {
    kicker: 'The chalkboard · Research',
    title: 'What I\'ve worked on',
    sub: 'Labs and projects, most recent first.',
    items: [
      { num: '01', title: 'Starling — Tutor Moves Library', now: true,
        lab: 'National Tutoring Observatory', pi: 'Prof. René F. Kizilcec', when: 'Jul 2026 – Present',
        outcome: 'Demo and poster, LAK 2027 (to appear)',
        href: 'https://nationaltutoringobservatory.org/TutorMoveLib/', link: 'Open Starling' },
      { num: '02', title: 'Patterns in Student–LLM Conversations',
        lab: 'LearnLab, Carnegie Mellon', pi: 'Prof. Ken Koedinger', when: 'Summer 2026' },
      { num: '03', title: 'AI Tutor for Jupyter Notebooks',
        lab: 'MadCSE Lab, UW–Madison', pi: 'Prof. Meenakshi Syamkumar', when: 'Aug 2025 – Jun 2026',
        outcome: 'Full papers, SIGCSE TS 2027 and LAK 2027 (to appear)' },
      { num: '04', title: 'VisualCS — honors thesis',
        lab: 'Honors thesis, UW–Madison', pi: 'Prof. Bilge Mutlu', when: 'Sep 2025 – May 2026' },
      { num: '05', title: 'Immersive Geometric Reasoning (VR)',
        lab: 'MAGIC Lab, UW–Madison', pi: 'Prof. Mitchell J. Nathan', when: 'Oct 2025 – May 2026' },
      { num: '06', title: 'LLM Tools in CS Education — a review',
        lab: 'MadCSE Lab, UW–Madison', pi: 'Prof. Meenakshi Syamkumar', when: 'Sep 2025 – May 2026' },
      { num: '07', title: 'LLM Course Analysis Agent',
        lab: 'MadCSE Lab, UW–Madison', pi: 'Prof. Meenakshi Syamkumar', when: 'Sep 2025 – May 2026' },
      { num: '08', title: 'Learning Exploration Robot',
        lab: 'People and Robots Lab, UW–Madison', pi: 'Prof. Bilge Mutlu', when: 'Jul – Aug 2025' },
      { num: '09', title: 'RobotPlan B',
        lab: 'People and Robots Lab, UW–Madison', pi: 'Prof. Bilge Mutlu', when: 'May – Aug 2025' },
    ],
  },

  // ---- the left board: about ----
  leftboard: {
    kicker: 'The nametag',
    title: "Hi, I'm Mason.",
    sub: 'Bingyixuan Dong — master\'s student in Computer Science at Cornell.',
    // the three chalk lines + tags painted on the 3D board itself
    board: {
      line1: 'CS master\'s · Cornell',
      line2: 'HCI & education',
      tags: ['HCI', 'Education', 'Learning', 'LLMs'],
    },
    body: [
      'I\'m a master\'s student in Computer Science at Cornell, working with Prof. René F. Kizilcec at the <a href="https://nationaltutoringobservatory.org/" target="_blank" rel="noopener">National Tutoring Observatory</a>. I\'m interested in human-computer interaction (HCI) and education.',
      'Previously I was at UW–Madison, where I did my <a href="https://minds.wisc.edu/server/api/core/bitstreams/2f04222b-b2ba-4547-a3a0-3f76662df94b/content" target="_blank" rel="noopener">honors thesis</a> with Prof. Bilge Mutlu.',
    ],
    education: [
      { school: 'Cornell University', where: 'Ithaca, NY', when: 'Expected May 2027',
        degree: 'Master of Engineering in Computer Science' },
      { school: 'University of Wisconsin–Madison', where: 'Madison, WI', when: 'May 2026',
        degree: 'B.S. in Computer Sciences (Honors) and Data Science',
        notes: 'Certificates in Educational Policy Studies and in Education and Educational Services.' },
    ],
  },

  // ---- the ribbons on the right: contact ----
  rightboard: {
    kicker: 'Find me',
    title: 'Get in touch',
    sub: 'Email is best.',
    contacts: [
      { label: 'Email',    val: 'bingyxdong@gmail.com',  href: 'mailto:bingyxdong@gmail.com', icon: 'email' },
      { label: 'GitHub',   val: 'github.com/bingdong45', href: 'https://github.com/bingdong45', icon: 'github' },
      { label: 'LinkedIn', val: 'Bingyixuan Dong',       href: 'https://www.linkedin.com/in/bingyixuan-dong-866819302/', icon: 'linkedin' },
    ],
    now: 'My CV is available on request — just email me.',
  },

  // ---- the textbook: publications ----
  textbook: {
    kicker: 'The textbook',
    title: 'Publications & talks',
    sub: 'Papers, posters, demos, and talks.',
    pubs: [
      { tag: 'D1', year: '2027',
        authors: '<strong>Bingyixuan Dong</strong>, Zhuqian (Karen) Zhou, Longyu Zhang, Kirk Peter Vanacore, Rachel Slama, Jennifer St. John, and René F. Kizilcec.',
        title: 'Starling: A Prototype of Tutoring Move Library.',
        venue: '17th International Conference on Learning Analytics & Knowledge (LAK 2027). Demo, to appear.' },
      { tag: 'C1', year: '2027',
        authors: 'Yiyin Shen, <strong>Bingyixuan Dong</strong>, Louis Oliphant, Matthew Berland, Meenakshi Syamkumar, and Andrea C. Arpaci-Dusseau.',
        title: 'What Do Students Ask LLM Programming Assistants For? A Large-Scale Problem-Level Analysis of Student Interactions.',
        venue: 'Proceedings of the 58th ACM Technical Symposium on Computer Science Education (SIGCSE TS 2027). Full paper, to appear.' },
      { tag: 'C2', year: '2027',
        authors: 'Yiyin Shen, <strong>Bingyixuan Dong</strong>, Tongzhou Li, Jennifer Scianna, Louis Oliphant, Matthew Berland, Meenakshi Syamkumar, and Andrea C. Arpaci-Dusseau.',
        title: 'No Single Distance Fits All: A Project-Level Comparison of Code-Distance Measures in Introductory Data Science.',
        venue: '17th International Conference on Learning Analytics & Knowledge (LAK 2027). Full paper, to appear.' },
      { tag: 'P1', year: '2027',
        authors: '<strong>Bingyixuan Dong</strong>, Zhuqian (Karen) Zhou, Kirk Peter Vanacore, Longyu Zhang, and René F. Kizilcec.',
        title: 'Sequence Analysis of Tutoring Moves in On-Demand Human Tutoring Chats on an Online Mathematics Practice Platform.',
        venue: '17th International Conference on Learning Analytics & Knowledge (LAK 2027). Poster, to appear.' },
      { tag: 'R1', year: '2027',
        authors: '<strong>Bingyixuan Dong</strong>, Campbell James McColley, Deepthi Suresh, and Alexandra Werth.',
        title: 'Research Brief: Recovering Authentic-Learning Course Design from Syllabi and Learning Management System Pages.',
        venue: 'Abstract accepted; research brief under review at the ASEE Annual Conference & Exposition (ASEE 2027).' },
      { tag: 'T1', year: '2026',
        authors: '<strong>Bingyixuan Dong</strong>. Advisor: Bilge Mutlu.',
        title: 'VisualCS: Enhancing Visualization in Computer Science Education Through AI-Powered Visual Generation.',
        venue: 'Senior Honors Thesis Symposium, University of Wisconsin–Madison, April 24, 2026.' },
    ],
  },

  // ---- the sheet on the teacher's desk: honors thesis ----
  assignment: {
    kicker: 'Turned in · Honors thesis',
    title: 'VisualCS',
    sub: 'Enhancing Visualization in Computer Science Education With AI-Powered Visual Generation · Advisor: Prof. Bilge Mutlu · UW–Madison, 2026.',
    // handwritten lines on the 3D sheet of paper (keep each line short)
    paper: [
      'Honors thesis:',
      '',
      '"VisualCS: Enhancing',
      'Visualization in CS',
      'Education With AI"',
      '',
      'advisor: Prof. Bilge Mutlu',
      'UW–Madison, May 2026',
      '',
      '— Mason',
    ],
    body: [],
    href: 'https://minds.wisc.edu/server/api/core/bitstreams/2f04222b-b2ba-4547-a3a0-3f76662df94b/content',
    link: 'Read the thesis',
  },

  // ---- the starling: the bird perched on the laptop lid (the Starling project) ----
  // Name only, like the research list. The bird itself is built in starling.js.
  starling: {
    kicker: 'The starling · research project',
    title: 'Starling',
    sub: 'Tutor Moves Library · National Tutoring Observatory, Cornell · PI: Prof. René F. Kizilcec.',
    body: [
      '<a href="https://youtu.be/q1JDcu-Ms-0?t=2240" target="_blank" rel="noopener">Watch me present it</a> at the NTO Community of Practice, November 2026.',
    ],
    href: 'https://nationaltutoringobservatory.org/TutorMoveLib/',
    link: 'Open Starling',
  },

  // ---- the side desk: personal projects (the rabbit + the robot) ----
  maker: {
    kicker: 'The side desk · personal projects',
    title: 'Things I build for fun',
    sub: 'Two side projects: one with a working demo, one still being built.',
    rabbit: {
      title: 'The AI rabbit',
      status: 'Working demo',
      img: 'img/ai-rabbit-board.jpg',
      imgAlt: 'The real AI rabbit: a tan plush rabbit, wired to a small blue circuit board',
      desc: 'An educational plush rabbit with an AI built into it. The real one works; this one just hops around the desk.',
      href: 'https://drive.google.com/file/d/1FaiZRRytjN-DphoKMeA23VT3clBbeU0o/view',
      link: 'Watch the demo',
    },
    robot: {
      title: 'Rock-paper-scissors robot',
      status: 'In progress',
      desc: 'A small robot that plays rock-paper-scissors with you. The real one is still being built; this stand-in has googly eyes and a bad habit. Try it:',
      cheatNote: '“Yes, I will always win, because I wait for your move.”',
    },
  },

  // ---- experience (no object in the room — opened from the bottom bar) ----
  bulletin: {
    kicker: 'The record',
    title: 'Experience & honors',
    sub: 'Teaching, industry, service, and honors.',
    items: [
      { kind: 'Teaching', title: 'Peer Mentor, CS 639: Data Management for Data Science',
        org: 'UW–Madison, Department of Computer Sciences', meta: 'Spring 2024 & Spring 2025' },
      { kind: 'Industry', title: 'Software Engineering Intern',
        org: 'CrissCross Express, Los Angeles', meta: 'Summers 2023 & 2024' },
      { kind: 'Service', title: 'Advisory Board Member',
        org: 'UW–Madison University Housing', meta: 'Oct 2023 – May 2024' },
      { kind: 'Honor', title: 'Dean\'s List', org: 'University of Wisconsin–Madison', meta: '2024' },
      { kind: 'Honor', title: 'President\'s Silver Volunteer Service Award', org: '', meta: '2022' },
    ],
  },

  // ---- the bookshelf: favorite books ----
  // Add a book as { title: '…', author: '…', note: 'one line on why (optional)' }.
  // While the list is empty the panel shows `empty` instead.
  bookshelf: {
    kicker: 'The bookshelf',
    title: 'Favorite books',
    sub: 'The ones I keep coming back to.',
    books: [
    ],
    empty: 'Still deciding which ones make the shelf. Check back soon.',
  },

  // ---- small objects ----
  notebook: {
    kicker: 'The diary',
    title: 'Field notes',
    sub: "Short notes on things I'm learning. Nothing public yet.",
    entries: [
      { date: 'Coming soon', title: 'Nothing published yet' },
    ],
  },

  laptop: {
    kicker: 'On the laptop · demos',
    title: 'Things you can try',
    sub: 'Working prototypes that run in the browser.',
    demos: [
      { title: 'MathVisual', meta: 'AI-generated math animations',
        href: 'mathvisual/', link: 'Open the demo →' },
    ],
  },

  pencil: {
    kicker: 'The pencil',
    title: 'A fun fact',
    sub: 'One for now.',
    body: [
      'I sat on the UW–Madison housing advisory board, representing a residence hall of 800+ residents. I learned more about running a meeting there than anywhere else.',
    ],
  },

  mug: {
    kicker: 'The coffee mug',
    title: 'Currently',
    sub: 'What the coffee is fueling.',
    body: [
      '<strong>Studying:</strong> for my master\'s in Computer Science at Cornell.',
      '<strong>On the side:</strong> an AI rabbit and a rock-paper-scissors robot — look to your left.',
    ],
  },

  eraser: {
    kicker: 'The eraser',
    title: 'Things I changed my mind about',
    sub: 'A running list — coming soon as I collect good ones.',
    body: [
      'Nothing here yet. If you have one I should steal, email me.',
    ],
  },

  window: {
    kicker: 'Out the window',
    title: 'Weather & time',
    sub: 'The view follows your clock.',
    body: [
      'The window shows a time of day that matches the current hour wherever you are. The clock on the wall is synced to your browser.',
      'If it\'s after dark for you, you\'ll see the campus lights come on.',
    ],
  },

  clock: {
    kicker: 'The clock',
    title: 'Real time',
    sub: 'The hands on the classroom clock are your current local time.',
    body: ['You are not late. You are not early. You are right on time.'],
  },

  globe: {
    kicker: 'The globe',
    title: "Where I've been",
    sub: 'A short geographic story.',
    body: [
      'Grew up in mainland China. Now based in Ithaca, NY for my master\'s at Cornell, after undergrad in Madison, WI.',
      'A summer in Pittsburgh at Carnegie Mellon, and two summers in Los Angeles.',
    ],
  },
};
