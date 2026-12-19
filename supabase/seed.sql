-- REBUILT · starter data (clubs and events). Run after schema.sql.
-- Safe to run more than once.

insert into public.clubs (slug, name, tagline, category, domain, description, logo_code, accent_color, founded_year, activities, meeting_schedule, contact_email) values
  ('acm-coding-chapter', 'ACM Coding Chapter', 'Competitive programming, open source, and practical software engineering.', 'Coding Clubs', 'Software Engineering & Algorithms',
   'The official campus coding chapter hosting weekly problem-solving sprints, code reviews, system design bootcamps, and our flagship 36-hour HackCampus hackathon.',
   'AC', '#4F46E5', 2016, array['Weekly DSA & Codeforces Peer Labs', 'Campus Open-Source Maintenance Sprints', 'Freshers Git & Linux Bootcamp', 'Annual HackCampus 36-Hour Hackathon']::text[], 'Wednesdays, 5:30 PM · CS Block Seminar Hall 2', 'acm@campus.edu'),
  ('aurora-robotics-society', 'Aurora Robotics Society', 'From breadboard prototypes to autonomous rovers.', 'Robotics Clubs', 'Embedded Systems, Mechatronics & ROS',
   'An interdisciplinary hardware collective where mechanical, ECE, and CS students build combat bots, autonomous delivery drones, and assistive robotics hardware.',
   'AR', '#059669', 2018, array['Robowars & Line-Follower Prototyping', 'ROS2 & Gazebo Simulation Workshops', '3D Printing & PCB Fabrication Clinics']::text[], 'Saturdays, 10:00 AM · Makerspace Lab B', 'robotics@campus.edu'),
  ('tensor-aiml-guild', 'Tensor AI/ML Chapter', 'Applied machine learning, paper reading circles, and ethical AI.', 'AI/ML Chapters', 'Machine Learning, NLP & Computer Vision',
   'A student-led research and engineering chapter focused on reading foundational papers, building campus utility AI tools, and mentoring teams for national data challenges.',
   'TA', '#4F46E5', 2021, array['Bi-weekly Paper Reading & Implementation Circle', 'PyTorch & Fine-Tuning Hands-on Jams', 'Kaggle Squad Matching Sessions']::text[], 'Fridays, 4:30 PM · Innovation Center 304', 'tensor@campus.edu'),
  ('ignite-e-cell', 'Ignite Entrepreneurship Cell', 'Turning campus ideas into viable student ventures.', 'Entrepreneurship Clubs', 'Startups, Product Strategy & Pitching',
   'Helping student founders validate campus problems, meet co-founders across departments, and pitch prototypes to alumni mentors and seed funds.',
   'IE', '#059669', 2017, array['Zero-to-One Product Validation Clinics', 'Alumni Founder Fireside Chats', 'Campus Demo Day & Pitch Competition']::text[], 'Thursdays, 6:00 PM · Incubation Hub', 'ecell@campus.edu'),
  ('kalakriti-cultural-collective', 'Kalakriti Cultural Collective', 'Celebrating theatre, fine arts, design, and campus heritage.', 'Cultural Clubs', 'Theatre, Visual Arts & Festival Production',
   'Coordinates major campus cultural showcases, street plays, stage art installations, and cross-college cultural exchanges throughout the academic year.',
   'KC', '#4F46E5', 2014, array['Annual Tarang Cultural Fest Curation', 'Stage Design & Street Theatre Workshops', 'Weekend Sketch & Mural Walks']::text[], 'Tuesdays, 5:00 PM · Student Activity Center', 'kalakriti@campus.edu'),
  ('aperture-photography-club', 'Aperture Photography Club', 'Visual storytelling, campus photo walks, and editing labs.', 'Photography Clubs', 'Documentary Photography & Cinematography',
   'Covers every major campus festival and builds visual archives while teaching composition, lighting, and color grading to beginners.',
   'AP', '#059669', 2019, array['Sunrise Campus Photo Walks', 'Lightroom & Darktable Post-Processing Labs', 'Annual Campus Frames Exhibition']::text[], 'Sundays, 7:30 AM · Main Quad Steps', 'aperture@campus.edu'),
  ('resonance-music-dance', 'Resonance Music & Dance Society', 'Live acoustic sessions, choreography crews, and sound engineering.', 'Music and Dance Clubs', 'Performing Arts & Audio Production',
   'Brings together vocalists, instrumentalists, contemporary dancers, and student sound engineers for unplugged jam nights and inter-college competitions.',
   'RM', '#4F46E5', 2015, array['Open-Mic Unplugged Evenings', 'Choreography & Stage Lighting Rehearsals', 'Audio Mixing & Live Sound Workshops']::text[], 'Mondays & Thursdays, 6:30 PM · Jam Room 2', 'resonance@campus.edu'),
  ('titans-athletics-sports', 'Titans Sports & Athletics Club', 'Intramural leagues, fitness conditioning, and varsity prep.', 'Sports Clubs', 'Athletics, Badminton, Football & Conditioning',
   'Organizes inter-department tournaments, early-morning conditioning sessions, and equipment lending so every student can stay active.',
   'TS', '#059669', 2012, array['Inter-Department Premier Leagues', 'Beginner Badminton & Table Tennis Clinics', 'Campus 5K Morning Run Series']::text[], 'Mon–Fri, 6:00 AM & 5:30 PM · Indoor Sports Complex', 'sports@campus.edu'),
  ('veritas-literary-debate', 'Veritas Literary & Debate Society', 'Parliamentary debate, creative writing, and campus journalism.', 'Literary Clubs', 'Debate, Editorial & Public Speaking',
   'Runs British Parliamentary debate practice, publishes the semester campus magazine, and hosts poetry slams and policy roundtables.',
   'VL', '#4F46E5', 2013, array['Parliamentary Debate Sparring', 'Campus Chronicle Semester Magazine', 'Technical Writing & Storytelling Clinics']::text[], 'Wednesdays, 4:30 PM · Humanities Room 108', 'veritas@campus.edu')
on conflict (slug) do nothing;

-- Events are dated relative to the day you run this file.
insert into public.events (club_id, title, description, category, event_date, venue)
select c.id, v.title, v.description, v.category, now() + v.offset_days * interval '1 day', v.venue
from (values
  ('acm-coding-chapter', 'First Pull Request & Git Clinic', 'Hands-on mentorship session helping students set up Git, fork campus repositories, and land their first verified PR.', 'Workshops', 3, 'CS Block Seminar Hall 2'),
  ('tensor-aiml-guild', 'Paper Reading: Multimodal Agents & Tool Use', 'Informal whiteboard breakdown of recent agent evaluation benchmarks followed by a live Python demo.', 'Seminars', 6, 'Innovation Center 304'),
  ('aurora-robotics-society', 'ROS2 & Autonomous Navigation Lab', 'Bring your laptop to simulate differential-drive SLAM in Gazebo and inspect our library delivery cart hardware.', 'Technical events', 9, 'Makerspace Lab B'),
  ('ignite-e-cell', 'Campus Founder Pitch & Teammate Mixer', '60-second problem pitches from student builders looking for engineering, design, and research co-founders.', 'Competitions', 14, 'Incubation Hub Auditorium'),
  ('acm-coding-chapter', 'HackCampus 2026 (36-Hour Hackathon)', 'Annual flagship campus hackathon with 240+ participants across 4 innovation tracks.', 'Hackathons', -31, 'Main Auditorium'),
  ('kalakriti-cultural-collective', 'Tarang Annual Cultural Festival', 'Two-day celebration of music, street theatre, photography exhibitions, and design.', 'Cultural festivals', -68, 'Amphitheater & Main Quad')
) as v(slug, title, description, category, offset_days, venue)
join public.clubs c on c.slug = v.slug
where not exists (select 1 from public.events e where e.title = v.title);

