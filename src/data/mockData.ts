import type {
  AnnouncementItem,
  Bookmark,
  CampusEvent,
  Club,
  Comment,
  Discussion,
  EventExperience,
  Idea,
  NotificationItem,
  Project,
  ProjectJoinRequest,
  ReportItem,
  UserProfile,
} from '@/types/campus'

/**
 * Local demo-only admin credentials used ONLY when Supabase is not configured.
 * Replace with real Supabase authentication in production.
 */
export const DEMO_ADMIN_CREDENTIALS = {
  email: 'admin@campus.edu',
  password: 'rebuilt-admin-demo',
} as const

function makeEventSvg(title: string, subtitle: string, accent: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="420" viewBox="0 0 800 420">
    <rect width="800" height="420" rx="16" fill="#F8FAFC"/>
    <rect x="24" y="24" width="752" height="372" rx="12" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="2"/>
    <rect x="24" y="24" width="752" height="12" rx="6" fill="${accent}"/>
    <circle cx="90" cy="115" r="34" fill="${accent}" fill-opacity="0.12"/>
    <path d="M76 115l10 10 18-20" stroke="${accent}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="145" y="108" font-family="Inter,system-ui,sans-serif" font-size="26" font-weight="700" fill="#0F172A">${title}</text>
    <text x="145" y="138" font-family="Inter,system-ui,sans-serif" font-size="16" fill="#475569">${subtitle}</text>
    <rect x="56" y="185" width="215" height="165" rx="10" fill="#F8FAFC" stroke="#E2E8F0"/>
    <rect x="292" y="185" width="215" height="165" rx="10" fill="#F8FAFC" stroke="#E2E8F0"/>
    <rect x="528" y="185" width="215" height="165" rx="10" fill="#F8FAFC" stroke="#E2E8F0"/>
    <rect x="76" y="210" width="90" height="12" rx="6" fill="${accent}" fill-opacity="0.7"/>
    <rect x="76" y="236" width="170" height="10" rx="5" fill="#CBD5E1"/>
    <rect x="76" y="258" width="145" height="10" rx="5" fill="#E2E8F0"/>
    <rect x="76" y="280" width="160" height="10" rx="5" fill="#E2E8F0"/>
    <rect x="312" y="210" width="110" height="12" rx="6" fill="#059669" fill-opacity="0.75"/>
    <rect x="312" y="236" width="170" height="10" rx="5" fill="#CBD5E1"/>
    <rect x="312" y="258" width="150" height="10" rx="5" fill="#E2E8F0"/>
    <rect x="312" y="280" width="135" height="10" rx="5" fill="#E2E8F0"/>
    <rect x="548" y="210" width="95" height="12" rx="6" fill="#4F46E5" fill-opacity="0.7"/>
    <rect x="548" y="236" width="165" height="10" rx="5" fill="#CBD5E1"/>
    <rect x="548" y="258" width="140" height="10" rx="5" fill="#E2E8F0"/>
    <rect x="548" y="280" width="155" height="10" rx="5" fill="#E2E8F0"/>
  </svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

const daysAgo = (days: number, hoursOffset = 0) => {
  const d = new Date()
  d.setDate(d.getDate() - days)
  d.setHours(d.getHours() - hoursOffset)
  return d.toISOString()
}

const daysFromNow = (days: number) => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString()
}

export const INITIAL_USERS: UserProfile[] = [
  {
    id: 'user-1',
    email: 'aarav.mehta@campus.edu',
    fullName: 'Aarav Mehta',
    department: 'Computer Science & Engineering',
    academicYear: '3rd Year',
    bio: 'Full-stack builder & ACM Chapter Vice Lead. Passionate about developer tooling, campus accessibility, and helping juniors ship their first hackathon project.',
    skills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Python', 'UI Systems'],
    interests: ['Hackathons', 'Open Source', 'EdTech', 'Product Design'],
    clubIds: ['club-acm', 'club-aiml', 'club-ecell'],
    role: 'club_lead',
    joinedAt: daysAgo(240),
  },
  {
    id: 'user-2',
    email: 'diya.nair@campus.edu',
    fullName: 'Diya Nair',
    department: 'Electronics & Communication',
    academicYear: '4th Year',
    bio: 'Robotics Society President working on autonomous indoor navigation and low-power sensor networks.',
    skills: ['ROS2', 'C++', 'Embedded Linux', 'PCB Design', 'Computer Vision'],
    interests: ['Robotics', 'Autonomous Systems', 'Hardware Prototyping'],
    clubIds: ['club-robotics', 'club-acm'],
    role: 'club_lead',
    joinedAt: daysAgo(320),
  },
  {
    id: 'user-3',
    email: 'rohan.kulkarni@campus.edu',
    fullName: 'Rohan Kulkarni',
    department: 'Artificial Intelligence & Data Science',
    academicYear: '2nd Year',
    bio: 'Exploring NLP, RAG pipelines, and applied ML research. Always looking for collaborative Kaggle & hackathon squads.',
    skills: ['Python', 'PyTorch', 'FastAPI', 'LangChain', 'SQL'],
    interests: ['Machine Learning', 'Research Papers', 'Data Visualization'],
    clubIds: ['club-aiml', 'club-literary'],
    role: 'student',
    joinedAt: daysAgo(140),
  },
  {
    id: 'user-4',
    email: 'ananya.sharma@campus.edu',
    fullName: 'Ananya Sharma',
    department: 'Mechanical Engineering',
    academicYear: '3rd Year',
    bio: 'Design thinker, Cultural Fest Coordinator, and documentary photographer capturing campus life.',
    skills: ['Figma', 'Lightroom', 'Event Operations', 'CAD', 'Public Speaking'],
    interests: ['Photography', 'Cultural Arts', 'Sustainability', 'Campus Design'],
    clubIds: ['club-lens', 'club-cultural', 'club-ecell'],
    role: 'club_lead',
    joinedAt: daysAgo(290),
  },
  {
    id: 'user-5',
    email: 'kabir.verma@campus.edu',
    fullName: 'Kabir Verma',
    department: 'Information Technology',
    academicYear: '2nd Year',
    bio: 'Cybersecurity enthusiast, CTF player, and varsity badminton doubles captain.',
    skills: ['Network Security', 'Linux', 'Go', 'Burp Suite', 'Docker'],
    interests: ['CTFs', 'Cloud Security', 'Badminton', 'System Architecture'],
    clubIds: ['club-acm', 'club-sports'],
    role: 'student',
    joinedAt: daysAgo(110),
  },
  {
    id: 'user-6',
    email: 'meera.iyer@campus.edu',
    fullName: 'Meera Iyer',
    department: 'Biotechnology',
    academicYear: '1st Year',
    bio: 'First-year student curious about bioinformatics, music production, and debating.',
    skills: ['Python', 'R', 'Ableton Live', 'Research Writing'],
    interests: ['Bioinformatics', 'Acoustic Music', 'Debate', 'Volunteering'],
    clubIds: ['club-music', 'club-literary'],
    role: 'student',
    joinedAt: daysAgo(45),
  },
  {
    id: 'user-admin',
    email: 'admin@campus.edu',
    fullName: 'Vikram Rao',
    department: 'Campus Administration',
    academicYear: 'Faculty & Admin',
    bio: 'Platform administrator overseeing student innovation initiatives, club governance, and community safety on REBUILT.',
    skills: ['Community Moderation', 'Club Governance', 'Campus Operations'],
    interests: ['Student Innovation', 'Campus Policy'],
    clubIds: [],
    role: 'admin',
    joinedAt: daysAgo(365),
  },
]

export const INITIAL_CLUBS: Club[] = [
  {
    id: 'club-acm',
    slug: 'acm-coding-chapter',
    name: 'ACM Coding Chapter',
    tagline: 'Competitive programming, open source, and practical software engineering.',
    category: 'Coding Clubs',
    domain: 'Software Engineering & Algorithms',
    description:
      'The official campus coding chapter hosting weekly problem-solving sprints, code reviews, system design bootcamps, and our flagship 36-hour HackCampus hackathon.',
    logoCode: 'AC',
    accentColor: '#4F46E5',
    foundedYear: 2016,
    meetingSchedule: 'Wednesdays, 5:30 PM · CS Block Seminar Hall 2',
    contactEmail: 'acm@campus.edu',
    coreTeam: [
      { userId: 'user-1', role: 'Vice President' },
      { userId: 'user-5', role: 'Security & Infra Lead' },
    ],
    memberIds: ['user-1', 'user-2', 'user-5'],
    activities: [
      'Weekly DSA & Codeforces Peer Labs',
      'Campus Open-Source Maintenance Sprints',
      'Freshers Git & Linux Bootcamp',
      'Annual HackCampus 36-Hour Hackathon',
    ],
  },
  {
    id: 'club-robotics',
    slug: 'aurora-robotics-society',
    name: 'Aurora Robotics Society',
    tagline: 'From breadboard prototypes to autonomous rovers.',
    category: 'Robotics Clubs',
    domain: 'Embedded Systems, Mechatronics & ROS',
    description:
      'An interdisciplinary hardware collective where mechanical, ECE, and CS students build combat bots, autonomous delivery drones, and assistive robotics hardware.',
    logoCode: 'AR',
    accentColor: '#059669',
    foundedYear: 2018,
    meetingSchedule: 'Saturdays, 10:00 AM · Makerspace Lab B',
    contactEmail: 'robotics@campus.edu',
    coreTeam: [{ userId: 'user-2', role: 'President' }],
    memberIds: ['user-2', 'user-4'],
    activities: [
      'Robowars & Line-Follower Prototyping',
      'ROS2 & Gazebo Simulation Workshops',
      '3D Printing & PCB Fabrication Clinics',
    ],
  },
  {
    id: 'club-aiml',
    slug: 'tensor-aiml-guild',
    name: 'Tensor AI/ML Chapter',
    tagline: 'Applied machine learning, paper reading circles, and ethical AI.',
    category: 'AI/ML Chapters',
    domain: 'Machine Learning, NLP & Computer Vision',
    description:
      'A student-led research and engineering chapter focused on reading foundational papers, building campus utility AI tools, and mentoring teams for national data challenges.',
    logoCode: 'TA',
    accentColor: '#4F46E5',
    foundedYear: 2021,
    meetingSchedule: 'Fridays, 4:30 PM · Innovation Center 304',
    contactEmail: 'tensor@campus.edu',
    coreTeam: [
      { userId: 'user-1', role: 'Technical Mentor' },
      { userId: 'user-3', role: 'Research Coordinator' },
    ],
    memberIds: ['user-1', 'user-3'],
    activities: [
      'Bi-weekly Paper Reading & Implementation Circle',
      'PyTorch & Fine-Tuning Hands-on Jams',
      'Kaggle Squad Matching Sessions',
    ],
  },
  {
    id: 'club-ecell',
    slug: 'ignite-e-cell',
    name: 'Ignite Entrepreneurship Cell',
    tagline: 'Turning campus ideas into viable student ventures.',
    category: 'Entrepreneurship Clubs',
    domain: 'Startups, Product Strategy & Pitching',
    description:
      'Helping student founders validate campus problems, meet co-founders across departments, and pitch prototypes to alumni mentors and seed funds.',
    logoCode: 'IE',
    accentColor: '#059669',
    foundedYear: 2017,
    meetingSchedule: 'Thursdays, 6:00 PM · Incubation Hub',
    contactEmail: 'ecell@campus.edu',
    coreTeam: [
      { userId: 'user-4', role: 'Design & Brand Lead' },
      { userId: 'user-1', role: 'Tech Advisor' },
    ],
    memberIds: ['user-1', 'user-4'],
    activities: [
      'Zero-to-One Product Validation Clinics',
      'Alumni Founder Fireside Chats',
      'Campus Demo Day & Pitch Competition',
    ],
  },
  {
    id: 'club-cultural',
    slug: 'kalakriti-cultural-collective',
    name: 'Kalakriti Cultural Collective',
    tagline: 'Celebrating theatre, fine arts, design, and campus heritage.',
    category: 'Cultural Clubs',
    domain: 'Theatre, Visual Arts & Festival Production',
    description:
      'Coordinates major campus cultural showcases, street plays, stage art installations, and cross-college cultural exchanges throughout the academic year.',
    logoCode: 'KC',
    accentColor: '#4F46E5',
    foundedYear: 2014,
    meetingSchedule: 'Tuesdays, 5:00 PM · Student Activity Center',
    contactEmail: 'kalakriti@campus.edu',
    coreTeam: [{ userId: 'user-4', role: 'Festival Coordinator' }],
    memberIds: ['user-4', 'user-6'],
    activities: [
      'Annual Tarang Cultural Fest Curation',
      'Stage Design & Street Theatre Workshops',
      'Weekend Sketch & Mural Walks',
    ],
  },
  {
    id: 'club-lens',
    slug: 'aperture-photography-club',
    name: 'Aperture Photography Club',
    tagline: 'Visual storytelling, campus photo walks, and editing labs.',
    category: 'Photography Clubs',
    domain: 'Documentary Photography & Cinematography',
    description:
      'Covers every major campus festival and builds visual archives while teaching composition, lighting, and color grading to beginners.',
    logoCode: 'AP',
    accentColor: '#059669',
    foundedYear: 2019,
    meetingSchedule: 'Sundays, 7:30 AM · Main Quad Steps',
    contactEmail: 'aperture@campus.edu',
    coreTeam: [{ userId: 'user-4', role: 'Lead Photographer' }],
    memberIds: ['user-4'],
    activities: [
      'Sunrise Campus Photo Walks',
      'Lightroom & Darktable Post-Processing Labs',
      'Annual Campus Frames Exhibition',
    ],
  },
  {
    id: 'club-music',
    slug: 'resonance-music-dance',
    name: 'Resonance Music & Dance Society',
    tagline: 'Live acoustic sessions, choreography crews, and sound engineering.',
    category: 'Music and Dance Clubs',
    domain: 'Performing Arts & Audio Production',
    description:
      'Brings together vocalists, instrumentalists, contemporary dancers, and student sound engineers for unplugged jam nights and inter-college competitions.',
    logoCode: 'RM',
    accentColor: '#4F46E5',
    foundedYear: 2015,
    meetingSchedule: 'Mondays & Thursdays, 6:30 PM · Jam Room 2',
    contactEmail: 'resonance@campus.edu',
    coreTeam: [{ userId: 'user-6', role: 'Acoustic Coordinator' }],
    memberIds: ['user-6'],
    activities: [
      'Open-Mic Unplugged Evenings',
      'Choreography & Stage Lighting Rehearsals',
      'Audio Mixing & Live Sound Workshops',
    ],
  },
  {
    id: 'club-sports',
    slug: 'titans-athletics-sports',
    name: 'Titans Sports & Athletics Club',
    tagline: 'Intramural leagues, fitness conditioning, and varsity prep.',
    category: 'Sports Clubs',
    domain: 'Athletics, Badminton, Football & Conditioning',
    description:
      'Organizes inter-department tournaments, early-morning conditioning sessions, and equipment lending so every student can stay active.',
    logoCode: 'TS',
    accentColor: '#059669',
    foundedYear: 2012,
    meetingSchedule: 'Mon–Fri, 6:00 AM & 5:30 PM · Indoor Sports Complex',
    contactEmail: 'sports@campus.edu',
    coreTeam: [{ userId: 'user-5', role: 'Badminton Captain' }],
    memberIds: ['user-5'],
    activities: [
      'Inter-Department Premier Leagues',
      'Beginner Badminton & Table Tennis Clinics',
      'Campus 5K Morning Run Series',
    ],
  },
  {
    id: 'club-literary',
    slug: 'veritas-literary-debate',
    name: 'Veritas Literary & Debate Society',
    tagline: 'Parliamentary debate, creative writing, and campus journalism.',
    category: 'Literary Clubs',
    domain: 'Debate, Editorial & Public Speaking',
    description:
      'Runs British Parliamentary debate practice, publishes the semester campus magazine, and hosts poetry slams and policy roundtables.',
    logoCode: 'VL',
    accentColor: '#4F46E5',
    foundedYear: 2013,
    meetingSchedule: 'Wednesdays, 4:30 PM · Humanities Room 108',
    contactEmail: 'veritas@campus.edu',
    coreTeam: [{ userId: 'user-3', role: 'Editorial Lead' }],
    memberIds: ['user-3', 'user-6'],
    activities: [
      'Parliamentary Debate Sparring',
      'Campus Chronicle Semester Magazine',
      'Technical Writing & Storytelling Clinics',
    ],
  },
]

export const INITIAL_IDEAS: Idea[] = [
  {
    id: 'idea-1',
    authorId: 'user-1',
    clubId: 'club-acm',
    title: 'Weekend Cross-Club "First Pull Request" Mentorship Clinics',
    description:
      'Many first-year students want to contribute to open source and club codebases, but get stuck setting up Git, branches, and PRs. Let us host a monthly 2-hour Saturday clinic pairing 1st-years with 3rd/4th-year maintainers using real campus repo issues.',
    category: 'Technical Clubs',
    tags: ['open-source', 'mentorship', 'freshers', 'git'],
    status: 'Approved',
    expectedImpact: 'Help 80+ juniors make their first meaningful contribution before mid-sems.',
    upvoterIds: ['user-1', 'user-2', 'user-3', 'user-4', 'user-5', 'user-6'],
    createdAt: daysAgo(6),
    updatedAt: daysAgo(2),
  },
  {
    id: 'idea-2',
    authorId: 'user-2',
    clubId: 'club-robotics',
    title: 'Shared Makerspace Component Inventory & QR Checkout System',
    description:
      'Students often buy duplicate Arduino boards, LiPo batteries, and sensors because nobody knows what is available in Makerspace Lab B. Building a simple QR-code inventory tracker would save money and cut e-waste.',
    category: 'College Infrastructure',
    tags: ['makerspace', 'hardware', 'inventory', 'sustainability'],
    status: 'Under Review',
    expectedImpact: 'Reduce duplicate component purchases by 40% across hardware clubs.',
    upvoterIds: ['user-1', 'user-2', 'user-3', 'user-5'],
    createdAt: daysAgo(4),
    updatedAt: daysAgo(1),
  },
  {
    id: 'idea-3',
    authorId: 'user-4',
    clubId: 'club-cultural',
    title: 'Acoustic & Quiet Study Zones During Cultural Fest Rehearsal Weeks',
    description:
      'During the two weeks before Tarang Fest, music and dance rehearsals near the library block disturb students preparing for quizzes. Designating sound-buffered rehearsal slots and extended library quiet wings would balance both needs.',
    category: 'General Campus Improvements',
    tags: ['campus-life', 'study-spaces', 'fest-planning'],
    status: 'Implemented',
    expectedImpact: 'Zero noise complaints while keeping evening rehearsal access intact.',
    upvoterIds: ['user-1', 'user-3', 'user-4', 'user-6'],
    createdAt: daysAgo(15),
    updatedAt: daysAgo(3),
  },
  {
    id: 'idea-4',
    authorId: 'user-3',
    clubId: 'club-aiml',
    title: 'Department-Wide Peer Repository for Verified Lab Notes & Past Paper Walkthroughs',
    description:
      'Instead of scattered WhatsApp PDFs that expire, create a moderated academic archive organized by course code where seniors add annotated solutions and conceptual pitfalls.',
    category: 'Academics',
    tags: ['academics', 'peer-learning', 'notes-archive'],
    status: 'Under Discussion',
    expectedImpact: 'Centralized exam prep resource accessible to every semester cohort.',
    upvoterIds: ['user-1', 'user-3', 'user-5', 'user-6'],
    createdAt: daysAgo(2),
    updatedAt: daysAgo(1),
  },
  {
    id: 'idea-5',
    authorId: 'user-5',
    clubId: 'club-sports',
    title: 'Real-Time Court Availability Board for Indoor Badminton & Table Tennis',
    description:
      'Students walk 15 minutes to the sports complex only to find all 4 badminton courts occupied. A lightweight status board updated by the court attendant or slot check-in QR would solve wasted trips.',
    category: 'Sports Clubs',
    tags: ['sports', 'booking', 'utility'],
    status: 'Proposed',
    expectedImpact: 'Fairer court rotation and higher utilization during off-peak hours.',
    upvoterIds: ['user-2', 'user-5'],
    createdAt: daysAgo(1, 5),
    updatedAt: daysAgo(1, 5),
  },
  {
    id: 'idea-6',
    authorId: 'user-6',
    clubId: 'club-music',
    title: 'Inter-Club "Tech Meets Arts" Mini Showcase Before Midterms',
    description:
      'Combine Aperture photography prints, Resonance acoustic sets, and Aurora interactive LED installations into one low-stress Friday evening courtyard showcase.',
    category: 'Cultural Clubs',
    tags: ['collaboration', 'showcase', 'arts-and-tech'],
    status: 'Under Discussion',
    expectedImpact: 'Stronger cross-pollination between technical and cultural clubs.',
    upvoterIds: ['user-4', 'user-6', 'user-1'],
    createdAt: daysAgo(3),
    updatedAt: daysAgo(2),
  },
  {
    id: 'idea-7',
    authorId: 'user-1',
    clubId: 'club-ecell',
    title: 'Pre-Hackathon Team Mixer & Problem Statement Pitch Night',
    description:
      'Most solo first-years skip hackathons because they do not know teammates yet. Running a 60-minute mixer 5 days before HackCampus helps designers, frontend devs, and ML builders form balanced squads.',
    category: 'Events and Workshops',
    tags: ['hackathon', 'networking', 'team-building'],
    status: 'Approved',
    expectedImpact: 'Increase first-year hackathon participation by 50%.',
    upvoterIds: ['user-1', 'user-3', 'user-4', 'user-5', 'user-6'],
    createdAt: daysAgo(8),
    updatedAt: daysAgo(4),
  },
  {
    id: 'idea-8',
    authorId: 'user-3',
    clubId: 'club-aiml',
    title: 'Student Chapter Joint Research Poster Symposium',
    description:
      'Host an informal semester-end poster walk where IEEE, ACM, and Tensor chapter teams present ongoing semester projects and get constructive feedback from faculty and peers.',
    category: 'Student Chapters',
    tags: ['research', 'symposium', 'chapters'],
    status: 'Proposed',
    expectedImpact: 'Better visibility for undergraduate research and easier lab recruitment.',
    upvoterIds: ['user-2', 'user-3'],
    createdAt: daysAgo(5),
    updatedAt: daysAgo(5),
  },
]

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    ownerId: 'user-1',
    clubId: 'club-acm',
    title: 'CampusTransit Live — Shuttle & Crowd Tracker',
    description:
      'Building a low-bandwidth web & PWA tracker showing live campus shuttle locations, ETA at hostel gates, and peak-hour bus occupancy using crowdsourced student check-ins and GPS beacons.',
    domain: 'Web Development',
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Leaflet'],
    requiredSkills: ['Frontend UI', 'Geolocation APIs', 'Realtime Subscriptions'],
    teamSize: 5,
    availablePositions: 2,
    openRoles: ['Mobile PWA Developer', 'Backend & Realtime Engineer'],
    recruitmentStatus: 'Recruiting',
    timeline: '8 weeks · Target launch before Spring Semester',
    repoUrl: 'https://github.com/campus-oss/campus-transit',
    members: [
      { userId: 'user-1', roleTitle: 'Project Lead & Frontend', joinedAt: daysAgo(12) },
      { userId: 'user-4', roleTitle: 'Product Designer', joinedAt: daysAgo(10) },
      { userId: 'user-5', roleTitle: 'DevOps & Auth', joinedAt: daysAgo(9) },
    ],
    upvoterIds: ['user-1', 'user-2', 'user-3', 'user-4'],
    createdAt: daysAgo(12),
    updatedAt: daysAgo(1),
  },
  {
    id: 'proj-2',
    ownerId: 'user-3',
    clubId: 'club-aiml',
    title: 'SyllabusRAG — Verified Course & Lab Assistant',
    description:
      'An open-source retrieval-augmented assistant indexed exclusively on our university syllabi, approved lab manuals, and academic calendar so students get cited answers without hallucinations.',
    domain: 'Artificial Intelligence and Machine Learning',
    technologies: ['Python', 'FastAPI', 'PyTorch', 'pgvector', 'React'],
    requiredSkills: ['NLP / Embeddings', 'Evaluation Benchmarks', 'UI Integration'],
    teamSize: 4,
    availablePositions: 1,
    openRoles: ['Frontend Chat & Citation UI Engineer'],
    recruitmentStatus: 'Recruiting',
    timeline: '6 weeks · MVP ready for CS & ECE departments',
    repoUrl: 'https://github.com/tensor-guild/syllabus-rag',
    members: [
      { userId: 'user-3', roleTitle: 'ML Pipeline Lead', joinedAt: daysAgo(9) },
      { userId: 'user-1', roleTitle: 'Architecture Reviewer', joinedAt: daysAgo(7) },
      { userId: 'user-6', roleTitle: 'Dataset Curator', joinedAt: daysAgo(5) },
    ],
    upvoterIds: ['user-1', 'user-3', 'user-5', 'user-6'],
    createdAt: daysAgo(9),
    updatedAt: daysAgo(2),
  },
  {
    id: 'proj-3',
    ownerId: 'user-2',
    clubId: 'club-robotics',
    title: 'Library Autonomous Book-Return Cart',
    description:
      'Designing a quiet, obstacle-avoiding indoor robot cart that transports returned books from the library lobby kiosk to floor sorting bays during off-peak hours.',
    domain: 'Robotics',
    technologies: ['ROS2', 'C++', 'LiDAR', 'Raspberry Pi 5', 'Fusion 360'],
    requiredSkills: ['SLAM / Navigation', 'Motor Control', 'CAD Enclosure'],
    teamSize: 6,
    availablePositions: 2,
    openRoles: ['Embedded Firmware Engineer', 'Mechanical CAD Designer'],
    recruitmentStatus: 'Recruiting',
    timeline: '12 weeks · Prototype demo at TechExpo',
    members: [
      { userId: 'user-2', roleTitle: 'Robotics Lead', joinedAt: daysAgo(18) },
      { userId: 'user-4', roleTitle: 'Industrial Design', joinedAt: daysAgo(15) },
      { userId: 'user-5', roleTitle: 'Telemetry & Wi-Fi Security', joinedAt: daysAgo(11) },
      { userId: 'user-3', roleTitle: 'Vision Obstacle Classifier', joinedAt: daysAgo(8) },
    ],
    upvoterIds: ['user-1', 'user-2', 'user-4'],
    createdAt: daysAgo(18),
    updatedAt: daysAgo(3),
  },
  {
    id: 'proj-4',
    ownerId: 'user-5',
    clubId: 'club-acm',
    title: 'ZeroTrust Club Portal & CTF Scoring Engine',
    description:
      'A containerized Jeopardy-style CTF platform with per-team dynamic Docker challenge instances and automated flag verification for inter-college security competitions.',
    domain: 'Cybersecurity',
    technologies: ['Go', 'Docker', 'PostgreSQL', 'React', 'Redis'],
    requiredSkills: ['Container Sandboxing', 'Go Backend', 'Challenge Authoring'],
    teamSize: 4,
    availablePositions: 1,
    openRoles: ['Web Exploitation Challenge Author'],
    recruitmentStatus: 'Recruiting',
    timeline: '5 weeks · Ready for Autumn CTF',
    members: [
      { userId: 'user-5', roleTitle: 'Security Architect', joinedAt: daysAgo(7) },
      { userId: 'user-1', roleTitle: 'Frontend Dashboard', joinedAt: daysAgo(5) },
      { userId: 'user-2', roleTitle: 'Hardware Reverse Engineering', joinedAt: daysAgo(4) },
    ],
    upvoterIds: ['user-1', 'user-5'],
    createdAt: daysAgo(7),
    updatedAt: daysAgo(1),
  },
  {
    id: 'proj-5',
    ownerId: 'user-4',
    clubId: 'club-ecell',
    title: 'GreenMeter — Smart Hostel Energy & Water Telemetry',
    description:
      'IoT sensor nodes + analytics dashboard tracking hostel wing electricity and water usage spikes to help sustainability committees cut waste.',
    domain: 'Internet of Things',
    technologies: ['ESP32', 'MQTT', 'InfluxDB', 'Next.js', 'Tailwind CSS'],
    requiredSkills: ['ESP32 Sensors', 'Time-Series Data Viz'],
    teamSize: 4,
    availablePositions: 0,
    openRoles: [],
    recruitmentStatus: 'In Progress',
    timeline: '10 weeks · Pilot running in Hostel Block C',
    members: [
      { userId: 'user-4', roleTitle: 'Product & UX', joinedAt: daysAgo(25) },
      { userId: 'user-2', roleTitle: 'Hardware & MQTT', joinedAt: daysAgo(24) },
      { userId: 'user-3', roleTitle: 'Anomaly Detection', joinedAt: daysAgo(20) },
      { userId: 'user-1', roleTitle: 'Dashboard UI', joinedAt: daysAgo(19) },
    ],
    upvoterIds: ['user-2', 'user-4', 'user-6'],
    createdAt: daysAgo(25),
    updatedAt: daysAgo(4),
  },
  {
    id: 'proj-6',
    ownerId: 'user-6',
    clubId: 'club-aiml',
    title: 'MessPulse — Food Waste & Meal Forecast Analytics',
    description:
      'Analyzing historical dining hall swipe counts, exam schedules, and weather patterns to help student mess committees reduce daily food overproduction.',
    domain: 'Data Science',
    technologies: ['Python', 'Pandas', 'scikit-learn', 'Streamlit', 'PostgreSQL'],
    requiredSkills: ['Time-Series Forecasting', 'Data Cleaning', 'Stakeholder Visualization'],
    teamSize: 3,
    availablePositions: 1,
    openRoles: ['Data Visualization & Dashboard Contributor'],
    recruitmentStatus: 'Recruiting',
    timeline: '4 weeks · Presenting to Mess Committee',
    members: [
      { userId: 'user-6', roleTitle: 'Data Analyst', joinedAt: daysAgo(3) },
      { userId: 'user-3', roleTitle: 'Forecasting Mentor', joinedAt: daysAgo(2) },
    ],
    upvoterIds: ['user-3', 'user-4', 'user-6'],
    createdAt: daysAgo(3),
    updatedAt: daysAgo(1),
  },
]

export const INITIAL_PROJECT_JOIN_REQUESTS: ProjectJoinRequest[] = [
  {
    id: 'req-1',
    projectId: 'proj-1',
    applicantId: 'user-3',
    desiredRole: 'Backend & Realtime Engineer',
    pitch:
      'Built FastAPI + Postgres realtime feeds for two hackathon projects and would love to help wire up shuttle ETA caching and Supabase realtime channels.',
    portfolioUrl: 'https://github.com/rohan-kulkarni',
    status: 'Pending',
    createdAt: daysAgo(1, 2),
  },
  {
    id: 'req-2',
    projectId: 'proj-2',
    applicantId: 'user-5',
    desiredRole: 'Frontend Chat & Citation UI Engineer',
    pitch:
      'Can build the clean citation side-panel and keyboard-accessible search filters in React.',
    status: 'Pending',
    createdAt: daysAgo(1),
  },
]

export const INITIAL_EXPERIENCES: EventExperience[] = [
  {
    id: 'exp-1',
    authorId: 'user-1',
    clubId: 'club-acm',
    eventName: 'HackCampus 2026 (36-Hour National Hackathon)',
    organizer: 'ACM Coding Chapter & CS Department',
    eventCategory: 'Hackathons',
    eventDate: '2026-11-18',
    title: 'How Our 4-Person Team Shipped a Working Offline Campus Mesh App in 36 Hours',
    detailedExperience:
      'We entered HackCampus with two 2nd-years and two 3rd-years on the Emergency Campus Resilience track. Instead of trying to train a custom AI model from scratch, we spent the first 3 hours locking down a razor-sharp user journey: offline peer-to-peer SOS relays using WebRTC/Bluetooth fallback mocks and a clean triage map for campus security.',
    whatLearned:
      'Scope discipline beats feature count every single time. Judges cared far more about seeing a real end-to-end demo running on two phones in the auditorium than 12 half-finished microservices.',
    preparationTips:
      'Pre-configure your starter monorepo, auth/DB boilerplate, and UI component library the weekend before. Sleep in staggered 3-hour blocks so at least two teammates stay sharp for debugging at 4 AM.',
    whatWentWell:
      'Assigning one person exclusively to the pitch deck, demo script, and edge-case testing starting at hour 26 saved us from last-minute panic.',
    whatCouldImprove:
      'Power strip distribution in Auditorium Wing B was tight, and Wi-Fi dropped briefly during midnight submissions—bring a mobile hotspot and an extension cord.',
    adviceForFuture:
      'Spend 15 minutes talking to mentors at hour 4, not hour 30. Early mentor feedback helped us pivot away from an over-engineered backend before writing a single API route.',
    attachments: [
      {
        id: 'att-1',
        name: 'HackCampus_Architecture_Snapshot.svg',
        url: makeEventSvg(
          'HackCampus 2026 · Finalists Architecture',
          'Offline-First Campus Triage Map · 36-Hour Build Summary',
          '#4F46E5',
        ),
        caption: 'System architecture board we presented to the final judging panel.',
      },
    ],
    tags: ['hackathon', 'teamwork', 'pitching', 'web-dev'],
    upvoterIds: ['user-1', 'user-2', 'user-3', 'user-4', 'user-5', 'user-6'],
    createdAt: daysAgo(10),
  },
  {
    id: 'exp-2',
    authorId: 'user-2',
    clubId: 'club-robotics',
    eventName: 'National Autonomous Rover Challenge',
    organizer: 'Aurora Robotics Society & IEEE Student Branch',
    eventCategory: 'Competitions',
    eventDate: '2026-10-29',
    title: 'Lessons From Qualifying Top 5 After Our Motor Driver Burned Out on Day 1',
    detailedExperience:
      'Our autonomous rover passed mechanical inspection cleanly, then during calibration on uneven gravel, an uncooled motor driver overheated and smoked 90 minutes before qualifiers. Because we had packed a spare driver module with pre-crimped JST connectors, we swapped it in 18 minutes and tuned PID gains on the grass courtyard.',
    whatLearned:
      'Mechanical reliability and modular wiring harnesses matter more than fancy path-planning algorithms under competition pressure.',
    preparationTips:
      'Always carry duplicate motor drivers, voltage regulators, fuses, and pre-labeled wire harnesses. Test on the exact surface texture (gravel/grass/tile) mentioned in the rulebook.',
    whatWentWell:
      'Having a hardware checklist laminated inside our toolbox kept the whole team calm during the emergency swap.',
    whatCouldImprove:
      'Practice runs started 40 minutes late because battery charging stations lacked clear slot booking.',
    adviceForFuture:
      'Freeze your firmware 48 hours before travel and spend the last two days purely on stress testing and spare-parts packing.',
    attachments: [
      {
        id: 'att-2',
        name: 'Rover_Reliability_Checklist.svg',
        url: makeEventSvg(
          'Autonomous Rover Competition Notes',
          'Field Diagnostics & Modular Harness Layout',
          '#059669',
        ),
        caption: 'Quick-swap power & driver bus layout that saved our qualifier run.',
      },
    ],
    tags: ['robotics', 'ros2', 'hardware', 'competition'],
    upvoterIds: ['user-1', 'user-2', 'user-4', 'user-5'],
    createdAt: daysAgo(14),
  },
  {
    id: 'exp-3',
    authorId: 'user-3',
    clubId: 'club-aiml',
    eventName: 'Applied LLM Evaluation & RAG Workshop',
    organizer: 'Tensor AI/ML Chapter',
    eventCategory: 'Workshops',
    eventDate: '2026-11-28',
    title: 'Practical Takeaways From Building a Grounded Q&A Pipeline in 3 Hours',
    detailedExperience:
      'Unlike typical slide-heavy seminars, this hands-on workshop walked through chunking strategies, hybrid BM25 + dense retrieval, and automated faithfulness scoring using open-weight models on Colab T4 GPUs.',
    whatLearned:
      'Bad chunking (splitting tables mid-row) hurts retrieval quality far more than choosing between two similar embedding models.',
    preparationTips:
      'Download the starter notebook and verify your GPU runtime before arriving so you do not spend the first 25 minutes waiting on pip installs.',
    whatWentWell:
      'Mentors circulated among rows continuously, and the shared evaluation dataset made comparing chunk sizes immediately visible.',
    whatCouldImprove:
      'Provide a small cheat-sheet PDF of vector index parameters for beginners unfamiliar with cosine vs dot-product similarity.',
    adviceForFuture:
      'Bring your own messy PDF (like a course syllabus or lab manual) to test the pipeline on real campus documents during the last 30 minutes.',
    attachments: [],
    tags: ['ai-ml', 'rag', 'workshop', 'python'],
    upvoterIds: ['user-1', 'user-3', 'user-6'],
    createdAt: daysAgo(5),
  },
  {
    id: 'exp-4',
    authorId: 'user-4',
    clubId: 'club-cultural',
    eventName: 'Tarang Annual Cultural Festival',
    organizer: 'Kalakriti Cultural Collective',
    eventCategory: 'Cultural festivals',
    eventDate: '2026-10-12',
    title: 'Behind the Scenes of Coordinating 14 Stage Events With Zero Schedule Drift',
    detailedExperience:
      'As stage & volunteer coordinator for Tarang Main Stage, our crew managed 14 dance, theatre, and band performances across two days with 1,800+ student attendees.',
    whatLearned:
      'Backstage transition buffers (dedicated 6-minute mic & prop checks) are what keep an entire evening on schedule.',
    preparationTips:
      'Collect all backing tracks in MP3/WAV on two redundant USB drives 24 hours prior—never rely on streaming audio during a live stage cue.',
    whatWentWell:
      'Color-coded volunteer wristbands and a shared radio channel between sound desk and backstage prevented any confusion.',
    whatCouldImprove:
      'Outdoor drinking water refill stations near the amphitheater ran empty during the peak evening crowd.',
    adviceForFuture:
      'Document every vendor contact and stage cue sheet in a shared drive right after the fest while memories are fresh.',
    attachments: [],
    tags: ['cultural-fest', 'event-management', 'leadership'],
    upvoterIds: ['user-1', 'user-4', 'user-6'],
    createdAt: daysAgo(21),
  },
  {
    id: 'exp-5',
    authorId: 'user-5',
    clubId: 'club-sports',
    eventName: 'Inter-University Badminton & Athletics Meet',
    organizer: 'Titans Sports & Athletics Club',
    eventCategory: 'Sports events',
    eventDate: '2026-11-05',
    title: 'Competing in Varsity Doubles: Conditioning, Court Strategy & Recovery',
    detailedExperience:
      'Played 6 back-to-back matches over two days against visiting university teams. Footwork drills and consistent serve-return patterns carried us into the semifinals.',
    whatLearned:
      'Mental reset between sets matters just as much as smash speed when playing in unfamiliar indoor lighting.',
    preparationTips:
      'Break in new court shoes two weeks before the tournament and pack extra grip tape, electrolytes, and a spare strung racket.',
    whatWentWell:
      'Our squad cheered from courtside between rounds and tracked opponent service habits for the next pair.',
    whatCouldImprove:
      'Warm-up mat space behind courts 3 and 4 was cramped during morning fixtures.',
    adviceForFuture:
      'Do not skip morning mobility warm-ups—two opposing players pulled calves in round one due to rushing onto court cold.',
    attachments: [],
    tags: ['sports', 'badminton', 'fitness'],
    upvoterIds: ['user-2', 'user-5', 'user-6'],
    createdAt: daysAgo(12),
  },
]

export const INITIAL_DISCUSSIONS: Discussion[] = [
  {
    id: 'disc-1',
    authorId: 'user-6',
    clubId: 'club-acm',
    title: 'How should a 1st-year balance DSA practice with building real web/ML projects?',
    body: 'I am in my second semester and getting conflicting advice from seniors—some say grind 300 LeetCode problems first, others say skip DSA and build full-stack apps. What worked best for students here when preparing for 2nd-year internships and hackathons?',
    category: 'Questions & Help',
    tags: ['freshers', 'career-advice', 'dsa', 'projects'],
    isResolved: true,
    upvoterIds: ['user-1', 'user-3', 'user-5', 'user-6'],
    createdAt: daysAgo(3),
    updatedAt: daysAgo(1),
  },
  {
    id: 'disc-2',
    authorId: 'user-5',
    clubId: 'club-acm',
    title: 'Campus Wi-Fi eduroam DNS latency & Linux setup guide (tested on Ubuntu/Arch)',
    body: 'Several students asked during the Linux bootcamp why package installs stall on campus Wi-Fi. Switching IPv6 to link-local and using systemd-resolved with DoT fixes 90% of dropouts. Dropping our tested config notes here—feel free to share distro-specific quirks!',
    category: 'Technical Topics',
    tags: ['linux', 'networking', 'campus-wifi'],
    isResolved: false,
    upvoterIds: ['user-1', 'user-2', 'user-5'],
    createdAt: daysAgo(2),
    updatedAt: daysAgo(2),
  },
  {
    id: 'disc-3',
    authorId: 'user-1',
    clubId: 'club-ecell',
    title: 'Summer Research & Engineering Internship Applications — Open Deadlines Thread',
    body: 'Let us maintain a single clean thread of verified summer research fellowships, open-source stipends (GSoC, LFX, Outreachy), and alumni-referred engineering internships open to 2nd and 3rd years.',
    category: 'Opportunities & Internships',
    tags: ['internships', 'gsoc', 'research', 'opportunities'],
    isResolved: false,
    upvoterIds: ['user-1', 'user-3', 'user-4', 'user-5', 'user-6'],
    createdAt: daysAgo(4),
    updatedAt: daysAgo(1),
  },
  {
    id: 'disc-4',
    authorId: 'user-4',
    clubId: 'club-lens',
    title: 'Looking for volunteer photographers & video editors for TechExpo next month',
    body: 'Aperture Club is partnering with Aurora Robotics and ACM to document project demos and interview student builders. Beginners welcome—we will pair you with a senior mentor and lend tripod rigs.',
    category: 'Club Activities',
    tags: ['photography', 'volunteering', 'techexpo'],
    isResolved: false,
    upvoterIds: ['user-2', 'user-4', 'user-6'],
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
  },
  {
    id: 'disc-5',
    authorId: 'user-3',
    title: 'Best spots on campus for quiet group project calls after 6 PM?',
    body: 'Library floors 2 and 3 are strictly silent, and the food court gets too noisy for standup calls. Which academic block rooms or incubator corners stay open with good outlets after 6 PM?',
    category: 'Campus Life',
    tags: ['campus-spaces', 'study-spots'],
    isResolved: false,
    upvoterIds: ['user-1', 'user-3', 'user-4'],
    createdAt: daysAgo(5),
    updatedAt: daysAgo(3),
  },
]

export const INITIAL_COMMENTS: Comment[] = [
  {
    id: 'comm-1',
    authorId: 'user-2',
    targetType: 'idea',
    targetId: 'idea-1',
    body: 'Aurora Robotics would love to join this! We have 15+ beginner-friendly documentation and calibration script issues juniors could tackle.',
    upvoterIds: ['user-1', 'user-3'],
    createdAt: daysAgo(5),
  },
  {
    id: 'comm-2',
    authorId: 'user-6',
    targetType: 'idea',
    targetId: 'idea-1',
    parentId: 'comm-1',
    body: 'As a 1st-year, this would make open source way less intimidating. Having mentors physically in the lab to debug SSH keys helps a ton.',
    upvoterIds: ['user-1', 'user-2'],
    createdAt: daysAgo(4),
  },
  {
    id: 'comm-3',
    authorId: 'user-1',
    targetType: 'idea',
    targetId: 'idea-2',
    body: 'If you need a simple web UI + Supabase backend for the QR checkouts, two of us from ACM can help build it over a weekend.',
    upvoterIds: ['user-2'],
    createdAt: daysAgo(3),
  },
  {
    id: 'comm-4',
    authorId: 'user-3',
    targetType: 'experience',
    targetId: 'exp-1',
    body: 'The advice on talking to mentors at hour 4 instead of hour 30 is gold. Saved us in our last datathon too!',
    upvoterIds: ['user-1', 'user-4'],
    createdAt: daysAgo(9),
  },
  {
    id: 'comm-5',
    authorId: 'user-1',
    targetType: 'discussion',
    targetId: 'disc-1',
    body: 'Aim for a 60/40 split: 3–4 medium DSA problems a week to keep fundamentals sharp, and spend your weekend energy shipping one real project you can demo live.',
    upvoterIds: ['user-3', 'user-5', 'user-6'],
    createdAt: daysAgo(2, 12),
  },
  {
    id: 'comm-6',
    authorId: 'user-3',
    targetType: 'discussion',
    targetId: 'disc-1',
    parentId: 'comm-5',
    body: 'Strongly agree. Also, participating in 2 campus hackathons forces you to learn Git, deployment, and API integration faster than watching tutorials.',
    upvoterIds: ['user-1', 'user-6'],
    createdAt: daysAgo(2, 6),
  },
  {
    id: 'comm-7',
    authorId: 'user-4',
    targetType: 'project',
    targetId: 'proj-1',
    body: 'Updated the Figma wireframes for the shuttle stop card and low-bandwidth mode—ready for review!',
    upvoterIds: ['user-1', 'user-5'],
    createdAt: daysAgo(2),
  },
]

export const INITIAL_EVENTS: CampusEvent[] = [
  {
    id: 'evt-1',
    clubId: 'club-acm',
    title: 'First Pull Request & Git Clinic',
    description:
      'Hands-on mentorship session helping students set up Git, fork campus repositories, and land their first verified PR.',
    category: 'Workshops',
    eventDate: daysFromNow(3),
    venue: 'CS Block Seminar Hall 2',
    isPast: false,
    rsvpUserIds: ['user-1', 'user-6'],
  },
  {
    id: 'evt-2',
    clubId: 'club-aiml',
    title: 'Paper Reading: Multimodal Agents & Tool Use',
    description:
      'Informal whiteboard breakdown of recent agent evaluation benchmarks followed by a live Python demo.',
    category: 'Seminars',
    eventDate: daysFromNow(6),
    venue: 'Innovation Center 304',
    isPast: false,
    rsvpUserIds: ['user-3', 'user-1'],
  },
  {
    id: 'evt-3',
    clubId: 'club-robotics',
    title: 'ROS2 & Autonomous Navigation Lab',
    description:
      'Bring your laptop to simulate differential-drive SLAM in Gazebo and inspect our library delivery cart hardware.',
    category: 'Technical events',
    eventDate: daysFromNow(9),
    venue: 'Makerspace Lab B',
    isPast: false,
    rsvpUserIds: ['user-2'],
  },
  {
    id: 'evt-4',
    clubId: 'club-ecell',
    title: 'Campus Founder Pitch & Teammate Mixer',
    description:
      '60-second problem pitches from student builders looking for engineering, design, and research co-founders.',
    category: 'Competitions',
    eventDate: daysFromNow(14),
    venue: 'Incubation Hub Auditorium',
    isPast: false,
    rsvpUserIds: ['user-4', 'user-1'],
  },
  {
    id: 'evt-5',
    clubId: 'club-acm',
    title: 'HackCampus 2026 (36-Hour Hackathon)',
    description: 'Annual flagship campus hackathon with 240+ participants across 4 innovation tracks.',
    category: 'Hackathons',
    eventDate: '2026-11-18T09:00:00Z',
    venue: 'Main Auditorium',
    isPast: true,
    rsvpUserIds: ['user-1', 'user-3', 'user-5'],
  },
  {
    id: 'evt-6',
    clubId: 'club-cultural',
    title: 'Tarang Annual Cultural Festival',
    description: 'Two-day celebration of music, street theatre, photography exhibitions, and design.',
    category: 'Cultural festivals',
    eventDate: '2026-10-12T10:00:00Z',
    venue: 'Amphitheater & Main Quad',
    isPast: true,
    rsvpUserIds: ['user-4', 'user-6'],
  },
]

export const INITIAL_BOOKMARKS: Bookmark[] = [
  {
    id: 'bm-1',
    userId: 'user-1',
    targetType: 'experience',
    targetId: 'exp-2',
    createdAt: daysAgo(4),
  },
  {
    id: 'bm-2',
    userId: 'user-1',
    targetType: 'idea',
    targetId: 'idea-2',
    createdAt: daysAgo(2),
  },
  {
    id: 'bm-3',
    userId: 'user-1',
    targetType: 'discussion',
    targetId: 'disc-3',
    createdAt: daysAgo(1),
  },
]

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    userId: 'user-1',
    title: 'New project join request',
    message: 'Rohan Kulkarni applied to join CampusTransit Live as Backend & Realtime Engineer.',
    link: '/projects/proj-1',
    type: 'project_request',
    isRead: false,
    createdAt: daysAgo(1, 2),
  },
  {
    id: 'notif-2',
    userId: 'user-1',
    title: 'Idea status updated',
    message: 'Your idea "Weekend Cross-Club First Pull Request Clinics" was marked Approved.',
    link: '/ideas/idea-1',
    type: 'status_update',
    isRead: false,
    createdAt: daysAgo(2),
  },
  {
    id: 'notif-3',
    userId: 'user-1',
    title: 'New reply on your experience',
    message: 'Rohan Kulkarni commented on "How Our 4-Person Team Shipped a Working Offline Campus Mesh App".',
    link: '/experiences/exp-1',
    type: 'comment',
    isRead: true,
    createdAt: daysAgo(9),
  },
]

export const INITIAL_REPORTS: ReportItem[] = [
  {
    id: 'rep-1',
    reporterId: 'user-3',
    targetType: 'discussion',
    targetId: 'disc-2',
    reason: 'Off-topic promotional links posted in the thread replies.',
    status: 'Pending',
    createdAt: daysAgo(1, 3),
    updatedAt: daysAgo(1, 3),
  },
  {
    id: 'rep-2',
    reporterId: 'user-5',
    targetType: 'idea',
    targetId: 'idea-3',
    reason: 'Duplicate submission of an already approved campus transit proposal.',
    status: 'Pending',
    createdAt: daysAgo(2, 5),
    updatedAt: daysAgo(2, 5),
  },
  {
    id: 'rep-3',
    reporterId: 'user-4',
    targetType: 'experience',
    targetId: 'exp-2',
    reason: 'Contains outdated event venue details from last semester.',
    status: 'Dismissed',
    reviewedBy: 'user-admin',
    createdAt: daysAgo(4),
    updatedAt: daysAgo(3),
  },
]

export const INITIAL_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'ann-welcome',
    authorId: 'user-admin',
    title: 'Spring Semester Club Recruitment Open',
    body: 'Explore technical and cultural chapters in Clubs & Chapters and submit your membership applications online.',
    isActive: true,
    createdAt: daysAgo(2),
    updatedAt: daysAgo(2),
  },
  {
    id: 'ann-hackathon',
    authorId: 'user-admin',
    title: 'HackCampus 2026 Project Submissions Due Friday',
    body: 'Make sure your team repository link and open roles are updated in Project Collaboration before 11:59 PM.',
    isActive: true,
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
  },
]

