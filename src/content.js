// Everything the landing page says. Edit the words here; the page updates itself.

// ---------- Semester 1 ----------
// Every course gets two facing pages. Left: the professor and `about`, what the course covers.
// Right: `work`, one thing made or learned in it: a picture, a title, a few sentences and short rows.
// `pic` is a file in public/figures/ (made by tools/make_figures.py), `fig` is a drawing from src/figures.js.
// To add a professor's photo: put the picture in public/professors/ and write its name in `photo`.
// tools/add_professor.py crops a photo to match the others. After any change here, run tools/make_pages.cjs.
export const courses = [
  { name: 'Design Foundation for Engineers', code: '', professor: 'Prof. Pankaj Badoni', photo: 'pankaj-badoni.webp',
    about: 'How people see, and how to arrange things so they understand. We took one topic at a time: Gestalt, typography, colour and photography.',
    work: { pic: 'design', cap: 'Two Eyes, Raasta, Mind Type and a RawNazar photo', title: 'Four topics, four websites', text: 'Each topic became something I could build and put online.',
      rows: [['Gestalt', 'Raasta, a map of 31 campus places'], ['Typography', 'Mind Type, an exhibition about type'], ['Colour', 'Two Eyes, a 3D browser game'], ['Photography', 'RawNazar, shot on campus']] } },
  { name: 'Programming in C', code: 'PRC1002', professor: 'Abhishek Roshan', post: 'Assistant Professor', photo: 'abhishek-roshan.webp',
    about: 'What really happens between writing a line of code and seeing it run: variables, loops, pointers, memory and files.',
    work: { pic: 'spendwise', cap: 'SpendWise with sample data', title: 'SpendWise, an allowance planner', text: 'It spreads the money you have left over the days left in the month, and tells you what is safe to spend today. Built in C with a classmate; the daily limit, file saving and reports are mine.',
      rows: [['20', 'lab experiments in C'], ['96', 'programs in 100 Days of C']] } },
  { name: 'Digital Electronics', code: '', professor: 'Dr. Kapil Gupta', post: 'Assistant Professor', photo: 'kapil-gupta.webp',
    about: 'How a machine counts and decides with only 0 and 1: number systems, logic gates, K-maps, adders and flip-flops.',
    work: { pic: 'askeladd', cap: 'Askeladd showing its working', title: 'Askeladd, a converter you can talk to', text: 'Type or say “convert 101101 to decimal” and it shows every step. Plain Python does the arithmetic, not a language model, so it cannot make an answer up. Built with a classmate.',
      rows: [['8085', 'I also presented this 8-bit processor, block by block']] } },
  { name: 'Elements of AI/ML', code: '', professor: 'Gaytri', post: 'Assistant Professor', photo: 'gaytri.webp',
    about: 'What AI is and how it reasons, then the Python to try it: NumPy for numbers, Pandas for tables, Matplotlib for graphs.',
    work: { fig: 'papers', cap: 'Each dot is one study that built a model', title: 'Who needs help, before the exam?', text: 'I reviewed 30 papers on predicting student results. Very few looked at attendance, so I proposed a system that joins marks, attendance and behaviour, and tells a mentor why a student is at risk.',
      rows: [['7', 'lab practicals in NumPy, Pandas and Matplotlib']] } },
  { name: 'AI Foundations & Ethical AI', code: '', professor: 'Dr. Akashdeep Bhardwaj', post: 'Professor', photo: 'akashdeep-bhardwaj.webp',
    about: 'How to use AI and still answer for the result: what it gets wrong, who it leaves out, and how to check it.',
    work: { pic: 'coffee', cap: 'The menu on Coffee Darbar', title: 'Coffee Darbar, and the log behind it', text: 'Five of us built a café website with AI tools. We logged every use and how we checked it. We caught:',
      rows: [['A bug', 'one click added two coffees'], ['An error', 'one address pinned 5.5 km away'], ['Made up', 'reviews no customer wrote']] } },
  { name: 'Linear Algebra and Matrix Methods', code: 'LAM1001', professor: 'Dr. Kaushal Gupta', post: 'Assistant Professor', photo: 'kaushal-gupta.webp',
    about: 'The maths that moves, turns and scales everything in 3D: vector spaces, matrices, eigenvalues and linear systems.',
    work: { fig: 'svd', cap: 'What a matrix does to a circle', title: 'A turn, a stretch, a turn', text: 'That is all any matrix does. It turns (or flips) space, stretches it along straight lines, and turns it again. Splitting a matrix into those three steps is called SVD.',
      rows: [['LU', 'splits one hard system into two easy ones'], ['Least squares', 'finds the closest answer when no exact one exists']] } },
  { name: 'Physics for Engineers', code: 'PHE1001', professor: 'Dr. Parth Pratim Pandey', post: 'Assistant Professor', photo: 'parth-pratim-pandey.webp',
    about: 'Lasers, fibre optics and electromagnetism first. Then the strange part: quantum mechanics and semiconductors.',
    work: { fig: 'box', cap: 'The first three levels of a particle in a box', title: 'A trapped electron climbs in steps', text: 'Shut an electron in a tiny box and it cannot have just any energy. Only certain levels are allowed, and they grow as 1, 4, 9. Even the lowest one is never zero.',
      rows: [['Photoelectric effect', 'light arrives in packets'], ['Hall effect', 'tells n-type from p-type']] } },
  { name: 'Environment Sustainability and Climate Change', code: 'SSEN0101', professor: 'Dr. Balendu Shekher Giri', post: 'Associate Professor', photo: 'balendu-shekher-giri.webp',
    about: 'Ecosystems, pollution, a changing climate, and the laws and treaties meant to protect them.',
    work: { pic: 'campus', cap: 'The campus in November, my photo', title: 'A plan for a greener campus', text: 'As a group of five, we worked out how UPES could become more sustainable, with before and after pictures, the cost, and what is realistic.',
      rows: [['Video', 'six minutes on pollution and its effects, near and far']] } },
  { name: 'Managing Self', code: '', professor: 'Aparna Gautam', post: 'Visiting Faculty', photo: '',
    about: 'A course about people, starting with yourself. Our final work was a documentary.',
    work: { pic: 'kamyaabi', cap: 'The title card, made in After Effects', title: 'Kamyaabi: one question, five ages', text: 'We asked five people, from a teenager to a man over sixty, what success means. My teammates filmed the interviews. I edited the film.',
      rows: [['At 17', 'success is a dream'], ['At 40', 'it is doing what you love'], ['At 60', 'it is watching your children succeed']] } },
]
// The page of numbers at the front of the book.
export const numbers = [['9', 'courses, two pages each'], ['5', 'websites designed and built'], ['20', 'lab experiments in C'], ['30', 'research papers reviewed'], ['1', 'documentary edited']]

// ---------- How I designed this ----------
// Pictures are real screenshots of this site, public/figures/way-<pic>.webp (tools/make_shots.cjs, then
// tools/make_figures.py), and of the projects, public/figures/how-<pic>.webp.
export const design = {
  site: [
    { pic: 'focal', alt: 'The first screen: one big sentence and one black button among the books', name: 'Focal point', text: 'The first screen has one big sentence and one black button. Everything else is quieter, so you know where to start.' },
    { pic: 'similar', alt: 'The Programming in C tile, its blue dot in the contents and its blue page', name: 'Similarity', text: 'Each course keeps one colour, on its tile, in the contents list and on its page.' },
    { pic: 'ground', alt: 'One open book on an empty page', name: 'Figure and ground', text: 'When you open a book, the others disappear. One thing to read at a time.' },
    { pic: 'line', alt: 'The journey line, filled as far as September', name: 'Continuity', text: 'A single line runs through my journey and fills as you scroll.' },
    { pic: 'contrast', alt: 'The loud red cover beside a calm page set in a serif', name: 'Contrast and hierarchy', text: 'The covers are loud and the page is calm paper. Inside the books the type changes to a serif, because that part is for reading.' },
    { pic: 'control', alt: 'Typing design in the search box and seeing the matches', name: 'User control', text: 'You can drag, click, search or use the keyboard. If your device asks for less motion, the books stay still.' },
  ],
  projects: [
    { pic: 'raasta', name: 'Raasta', about: 'Gestalt and UX', link: '/project/raasta', alt: 'A campus map with one red route and the rest faded back', text: "Every type of place on the map has its own colour, shape and symbol, so it still works if you can't tell colours apart. When you pick a route, the rest of the map fades back." },
    { pic: 'two-eyes', name: 'Two Eyes', about: 'Colour', link: '/project/two-eyes', alt: 'The title screen of Two Eyes', text: 'Two brothers see the same room differently. The puzzles use shape, pattern and brightness, so colour is never the only clue.' },
    { pic: 'mind-type', name: 'Mind Type', about: 'Typography', link: '/project/mind-type', alt: 'The words We need to talk, set in four typefaces', text: 'Set the same words in four typefaces and they feel like four different messages.' },
  ],
}

// ---------- My journey ----------
export const journey = [
  { when: 'August', year: '2026', title: 'Semester 1 begins', book: 'study',
    text: 'I start B.Tech CSE in Immersive Technology at UPES Dehradun. By the end of the month I have given my first group presentation.' },
  { when: 'September', year: '2026', title: 'Mind Type', book: 'mind-type', link: '/project/mind-type',
    text: 'A typography lab turns into an interactive exhibition about how typefaces shape the way we read.' },
  { when: 'October', year: '2026', title: 'Two Eyes', book: 'two-eyes', link: '/project/two-eyes',
    text: 'My first 3D browser game. It teaches colour theory through colour blindness.' },
  { when: 'November', year: '2026', title: 'Raasta and Coffee Darbar', book: 'raasta', link: '/project/raasta',
    text: 'A wayfinding website for the campus, a café website with a team of five, and a documentary to edit. The busiest month so far.' },
  { when: 'December', year: '2026', title: 'RawNazar and final exams', book: 'rawnazar', link: '/project/rawnazar',
    text: 'A photography website, the end of semester exams, and this portfolio.' },
  { when: 'Next', year: '', title: 'Semester 2', book: 'goals',
    text: 'More 3D, more AI, and learning to use them together.' },
]

// ---------- The floating books ----------
// facts: up to three [big, small] pairs. actions: [label, where it goes]; the first one is the main button.
// Inside an opened book: the left page is the cover drawing (public/books/plates/<id>.svg, made by tools/make_covers.py),
// the right page prints `page` large and `lines` below it.
// A book with `goes` skips the panel and takes you straight there.
export const books = [
  { id: 'me', title: 'Who I am', kind: 'About me', by: 'Hardik Kumar', bg: '#efe6d4', spine: '#d6ccb8', end: '#f26b1d',
    page: 'I like making things that feel alive on a screen.', lines: ['First-year B.Tech CSE', 'Immersive Technology', 'UPES Dehradun'],
    note: "I'm Hardik, a first-year student from UPES Dehradun. I'm drawn to 3D, interaction and interfaces that make the screen feel a little more alive.",
    facts: [['1st year', 'B.Tech CSE'], ['Dehradun', 'India']], actions: [['Read more', '#about'], ['My journey', '#journey']] },
  { id: 'do', title: 'What I do', kind: 'About me', by: 'I design it. Then I build it.', bg: '#f26b1d', spine: '#c9520f', end: '#141414',
    page: 'I design before I code. Coding is the second draft.', lines: ['Websites', 'Browser games', 'Interactive pages', 'Video edits'],
    note: 'I make websites, games and interactive pages, and I do both halves: the design and the code. I design before I code. Coding is the second draft.',
    facts: [['Design', 'comes first'], ['Code', 'comes second']], actions: [['See my projects', '/projects'], ['About me', '#about']] },
  { id: 'projects', title: 'My projects', kind: 'Five websites', goes: '/projects', bg: '#f5d92d', spine: '#d2b81c', end: '#141414',
    note: 'Two Eyes, Raasta, Mind Type, RawNazar and Coffee Darbar, on one shelf.' },
  { id: 'study', title: 'What I study', kind: 'About me', by: 'UPES Dehradun', bg: '#1f4a3a', spine: '#163629', end: '#f5d92d',
    page: 'The side of computing you can step inside.', lines: ['Design and code', 'Electronics and AI', 'The maths behind 3D'],
    note: 'B.Tech in Computer Science and Engineering, specialising in Immersive Technology: the side of computing where people step inside the work.',
    facts: [['B.Tech CSE', 'degree'], ['Immersive Tech', 'specialisation']], actions: [['Open Semester 1', '#semester'], ['About me', '#about']] },
  { id: 'semester', title: 'Semester 1', kind: 'My courses', by: 'August to December 2026', bg: '#e5402a', spine: '#b92f1d', end: '#efe6d4',
    page: 'Nine courses, kept in one red book.', lines: ['Two pages for every course', 'The people who taught them', 'Pictures of what I made'],
    note: 'Nine courses and the professors who taught them, kept together in one book. Each course has two pages: who taught it, and something I made or understood.',
    facts: [['9', 'courses'], ['2026', 'year']], actions: [['Open the book', '#semester'], ['My journey', '#journey']] },
  { id: 'goals', title: 'My goals', kind: 'About me', by: 'What comes next', bg: '#c9b8ee', spine: '#a995d8', end: '#e5402a',
    page: 'Work people can step into, not only look at.', lines: ['Go deeper into 3D', 'Get very good at AI', 'Use one to build the other'],
    note: 'To make 3D and immersive work that people can step into, and to get very good at AI so I can build it better.',
    facts: [['3D', 'what I want to make'], ['AI', 'how I want to make it']], actions: [['Read my goals', '#about'], ['My journey', '#journey']] },
  { id: 'journey', title: 'My journey', kind: 'Timeline', by: 'Month by month', bg: '#1d4fd6', spine: '#153ba3', end: '#f5d92d',
    page: 'From the first week of college to this website.', lines: ['August: college begins', 'October: my first 3D game', 'December: this portfolio'],
    note: 'From the first week of college to this website, one month at a time.',
    facts: [['Aug 2026', 'started'], ['Semester 2', 'next']], actions: [['See the timeline', '#journey'], ['Semester 1', '#semester']] },
  { id: 'tools', title: 'My toolkit', kind: 'About me', by: 'What I work with', bg: '#b9b7b2', spine: '#8f8d88', end: '#141414',
    page: 'Draw it first. Then build it.', lines: ['Figma and Canva to design', 'After Effects to edit', 'JavaScript and Three.js to build', 'Python and C for the rest'],
    note: 'Figma and Canva to design. After Effects to edit. HTML, CSS, JavaScript, TypeScript, Three.js and Vite to build. Python, C and Streamlit for everything else.',
    facts: [['Figma', 'to design'], ['Three.js', 'for 3D']], actions: [['About me', '#about'], ['See my projects', '/projects']] },
  { id: 'hobby', title: 'My hobbies', kind: 'Video editing', by: 'HRX.AE7 on YouTube', bg: '#141414', spine: '#000000', end: '#c9b8ee',
    page: 'Clean cuts. Bold visuals. Timeless stories.', lines: ['Movie edits under 60 seconds', 'Made in After Effects', 'Posted as HRX.AE7'],
    note: "I'm also a video editor. I make movie edits in After Effects and post them as Shorts on my YouTube channel, HRX.AE7. Each one takes a scene I love, from Breaking Bad, Batman or Game of Thrones to Messi and Ronaldo, and retells it in under 60 seconds.",
    facts: [['5.8K', 'subscribers'], ['980K', 'top edit views'], ['After Effects', 'my software']],
    actions: [['Watch my channel', 'https://www.youtube.com/@hrx.ae7'], ['About me', '#about']] },
  { id: 'hello', title: 'Say hello', kind: 'Contact', by: 'Hardik Kumar', bg: '#f08ab4', spine: '#cf6a95', end: '#141414',
    page: 'Have an idea? Write to me.', lines: ['Email is the quickest way', 'My code is on GitHub', 'My edits are on YouTube'],
    note: 'Questions, feedback or an idea for something to build together: my inbox is open.',
    facts: [['Email', 'hardikjangra29@gmail.com'], ['College', 'Hardik.37988@stu.upes.ac.in']], actions: [['Email me', 'mailto:hardikjangra29@gmail.com'], ['GitHub', 'https://github.com/hardik2988']] },
]
