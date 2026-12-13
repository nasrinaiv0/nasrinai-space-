import { AudioLines, ChefHat, Clapperboard, CodeXml, Folder, Images, Cloud, MessagesSquare, Terminal, Store, UsersRound, Wallet } from 'lucide-react'

export const email = 'support@nasrinai.com'
const nasrin = 'https://nasrinai.com/'
const project = 'https://github.com/nasrinaiv0/'
export const featured = [
  {
    id: 'movo', name: 'MOVO', category: 'Personal finance', image: 'movo.svg', hue: 0,
    url: 'https://movo.nasrinai.com/',
    summary: 'Scan receipts, track spending, and plan your budget with NasrinAI.',
    detail: 'Keep cash, cards, and e-wallets together. Scan receipts to log purchases, set spending limits, and ask NasrinAI for a breakdown of your month.',
  },
  {
    id: 'nasrin', name: 'NasrinAI', category: 'AI assistant', image: 'nasrin-assistant.png', hue: 32,
    url: nasrin,
    summary: 'Ask questions, create images, and work through ideas with your AI assistant.',
    detail: 'Bring chats, files, and instructions together in a project. Open the Space menu in NasrinAI to find Library, Projects, Coding, and Connect.',
  },
  {
    id: 'orbit', name: 'Orbit', category: 'Productivity', hue: -20,
    url: 'https://orbit.nasrinai.com/',
    summary: 'Keep notes, tasks, timers, and web panels together in one floating workspace.',
    detail: 'Launch a timer alongside a task list or keep a note open next to a web page. Arrange each panel around the work you’re doing.',
  },
  {
    id: 'vayad', name: 'Vayad', category: 'Invoicing', image: 'vayad.ico', hue: 180,
    url: 'https://vayad.nasrinai.com/',
    summary: 'Turn a list of billable items into a polished, ready-to-share PDF invoice.',
    detail: 'Choose a template, add line items, and let Vayad calculate the total. Preview your invoice before exporting the PDF.',
  },
  {
    id: 'studio', name: 'Studio', fullName: 'Video Studio', category: 'Video creation', Icon: Clapperboard, hue: 65,
    url: nasrin + 'video-studio.html',
    summary: 'Generate video clips, arrange your timeline, and add sound in NasrinAI Studio.',
    detail: 'Start with a prompt, then bring clips together on a timeline. Adjust the order and add audio as you build your video.',
  },
  {
    id: 'qswipe', name: 'QSwipe', category: 'Attendance', image: 'qswipe.svg', hue: -48,
    url: 'https://qswipe.nasrinai.com/',
    summary: 'Welcome people with QR passes and take attendance with a swipe.',
    detail: 'Register members, mark attendance, and follow up on team commitments. Bring the group together with games between sessions.',
  },
  {
    id: 'nforce', name: 'NForce', category: 'Workforce', image: 'nforce.ico', hue: -10,
    url: 'https://nforce.nasrinai.com/',
    summary: 'Plan shifts, review timesheets, and keep leave requests in one place.',
    detail: 'Bring schedules and hours into one team workspace. Switch between employee and manager workflows to see how requests are submitted and reviewed.',
  },
]

const suite = [
  ['Connect', MessagesSquare, 'Add a SmartChat assistant to your website.'],
  ['Library', Images, 'Find saved assets from your NasrinAI conversations.'],
  ['Projects', Folder, 'Keep chats, files, tasks, and instructions together.'],
  ['Coding', CodeXml, 'Pick a project and start a coding conversation.'],
].map(([name, Icon, summary]) => ({
  id: name.toLowerCase(), name, Icon, summary, category: 'In NasrinAI', url: nasrin,
  action: 'Open NasrinAI', detail: summary + ' In NasrinAI, open the Space menu and select ' + name + '.',
}))

const lab = [
  {id: 'nn', name: 'NN', category: 'Audio', Icon: AudioLines, url: project + 'NN---The-noise-canceling-app', summary: 'Check microphone levels, try noise suppression, and save meeting notes on your device.'},
  {id: 'koda', name: 'Koda', category: 'Education', Icon: Terminal, summary: 'Write and run code in the browser with graded exercises for students in the Philippines.'},
  {id: 'orders', name: 'NasrinAI Orders', category: 'Food service', Icon: Store, summary: 'Manage delivery, pickup, and dine-in orders across restaurant and support teams.'},
  {id: 'ncodex', name: 'Ncodex', category: 'Research', Icon: CodeXml, url: project + 'Ncodex', summary: 'Study Solana launches and simulate trades offline with virtual funds.'},
  {id: 'kucino', name: 'Kucino', category: 'Cooking', Icon: ChefHat, url: project + 'Kucino', summary: 'A concept for finding local dishes, planning a food budget, and following guided recipes.'},
  {id: 'tracker', name: 'Financial Tracker', category: 'Prototype', Icon: Wallet, url: project + 'nasrinai-Android-App', summary: 'An early finance prototype for logging transactions locally.'},
  {id: 'cloud', name: 'Cloud', category: 'In NasrinAI', Icon: Cloud, summary: 'A planned addition to the NasrinAI Space menu.'},
].map(app => ({...app, action: app.url ? 'View project' : 'Ask about ' + app.name, url: app.url || 'mailto:' + email + '?subject=' + encodeURIComponent(app.name)}))

export const groups = {
  'Live apps': featured,
  'In NasrinAI': [...suite, {
    id: 'ncc', name: 'NCC', fullName: 'Nasrin Client Connect', category: 'Enterprise', Icon: UsersRound,
    summary: 'Manage client relationships and automate follow-ups for your enterprise.',
    action: 'Contact the team', url: 'mailto:' + email + '?subject=NCC%20enterprise%20enquiry',
  }],
  'In development': lab,
}
