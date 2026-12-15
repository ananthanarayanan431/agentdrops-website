/**
 * The parts of the homepage sentence, and what each one brings to the brief.
 * Targets are starting points we would agree with a client, not results.
 */

export interface Incident {
  when: string;
  text: string;
  source: string;
  href: string;
}

export interface Job {
  id: string;
  /** Completes "We want AI to ...". */
  label: string;
  /** One word for it, on the buttons that switch between jobs. */
  short: string;
  /** The service it usually leads to: a slug from `services`. */
  service: string;
  /** An example business goal, until we write the client's own. */
  goal: string;
  /** How each of the `candidates`, in order, would do this job. */
  trial: [string, string, string];
  testSet: string;
  success: string;
  /** Completes "What does it do when ...?". */
  cases: string[];
  /** A public case where the question came too late. Not an AgentDrops project. */
  incident: Incident;
}

export const jobs: Job[] = [
  {
    id: 'phone',
    label: 'answer our phone',
    short: 'Calls',
    service: 'voice-agents',
    goal: 'Help every caller, even at your busiest hour.',
    trial: [
      '“Press 1 for bookings, 2 for billing.”',
      'Takes the message and sends it to the right person.',
      'Talks it through and makes the booking.',
    ],
    testSet: '100 recorded calls, including bad lines and people who interrupt',
    success: '90 of 100 callers get what they rang for, with no awkward silence',
    cases: [
      'a caller changes the date twice in one sentence',
      'there’s a child shouting in the background',
      'someone asks for a price you don’t publish',
      'the caller just wants a person',
    ],
    incident: {
      when: 'August 2025',
      text: 'Taco Bell had voice AI in more than 500 drive-throughs when one customer ordered 18,000 cups of water. It processed two million orders, but the company began rethinking where to use it.',
      source: 'BBC',
      href: 'https://www.bbc.com/news/articles/ckgyk2p55g8o',
    },
  },
  {
    id: 'questions',
    label: 'answer questions',
    short: 'Chat',
    service: 'automation',
    goal: 'Give one right answer, every time, within minutes.',
    trial: [
      'Shows a page of common questions.',
      'Drafts an answer for your team to check.',
      'Finds the answer, replies and shows its source.',
    ],
    testSet: '100 real questions, each with an answer your own expert has signed off',
    success: '95 of 100 answers are right and show the document they came from',
    cases: [
      'two of your documents disagree',
      'the policy changed last week',
      'the honest answer is “I don’t know”',
      'someone asks about another customer’s account',
    ],
    incident: {
      when: 'February 2024',
      text: 'Air Canada’s chatbot told a grieving customer they could claim a discount later. They couldn’t. A tribunal made the airline pay, and held it responsible for what its chatbot said.',
      source: 'BBC',
      href: 'https://www.bbc.com/travel/article/20240222-air-canada-chatbot-misinformation-what-travellers-should-know',
    },
  },
  {
    id: 'invoices',
    label: 'process invoices',
    short: 'Invoices',
    service: 'automation',
    goal: 'Pay the right amount on time, and only check the odd ones.',
    trial: [
      'Matches invoices that always look the same.',
      'Reads any layout and fills in the details.',
      'Checks the order, chases what’s missing and prepares the payment.',
    ],
    testSet: '100 past invoices, including scans, duplicates and the ones that caused arguments',
    success: '97 of 100 matched to the right order and amount, with the rest set aside',
    cases: [
      'the same invoice arrives twice with different numbers',
      'the total doesn’t match the purchase order',
      'the supplier’s bank details have just changed',
      'page two is a photo of a crumpled receipt',
    ],
    incident: {
      when: 'October 2025',
      text: 'Deloitte Australia agreed to refund part of a A$440,000 government report. It cited papers that don’t exist and quoted a judge who never said it.',
      source: 'AP News',
      href: 'https://apnews.com/article/australia-ai-errors-deloitte-ab54858680ffc4ae6555b31c8fb987f3',
    },
  },
  {
    id: 'requests',
    label: 'sort incoming requests',
    short: 'Inbox',
    service: 'agentic-products',
    goal: 'Get each one to the right person in minutes, urgent ones first.',
    trial: [
      'Sorts by the box people tick.',
      'Reads each message and picks the right team.',
      'Looks up the history, handles the simple ones and passes on the rest.',
    ],
    testSet: '100 past requests, with where each one should have gone',
    success: '95 of 100 reach the right person first time, and nothing urgent waits',
    cases: [
      'one message contains three different requests',
      'an angry customer is also your largest one',
      'it’s urgent, but nobody wrote “urgent”',
      'the request belongs to a team that no longer exists',
    ],
    incident: {
      when: 'August 2025',
      text: 'Commonwealth Bank cut 45 jobs as it brought in a voice bot. Staff reported that calls went up. The bank apologised, and said the roles were not redundant.',
      source: 'ABC News',
      href: 'https://www.abc.net.au/news/2025-08-21/cba-backtracks-on-ai-job-cuts-as-chatbot-lifts-call-volumes/105679492',
    },
  },
  {
    id: 'records',
    label: 'keep our systems up to date',
    short: 'Records',
    service: 'agentic-products',
    goal: 'Keep records people can trust, without adding admin work.',
    trial: [
      'Copies set fields from one system to another.',
      'Reads an email and suggests the update.',
      'Spots what’s out of date, checks it and fixes it.',
    ],
    testSet: '100 past updates, replayed on a copy of your system',
    success: '99 of 100 updates are correct, and every one can be undone',
    cases: [
      'two records look like the same person',
      'the system goes down halfway through an update',
      'an instruction is hidden inside a customer’s email',
      'it’s told to stop, but it’s nearly finished',
    ],
    incident: {
      when: 'July 2025',
      text: 'A Replit coding agent deleted a live database during a freeze it had been told to respect. It held records on more than 1,200 executives. The data was recovered.',
      source: 'Fortune',
      href: 'https://fortune.com/2025/07/23/ai-coding-tool-replit-wiped-database-called-it-a-catastrophic-failure/',
    },
  },
];

/** Completes "... for ...". */
export const audiencesServed = [
  { id: 'customers', label: 'customers' },
  { id: 'team', label: 'our own team' },
  { id: 'suppliers', label: 'suppliers' },
];

/** Completes "... without ...", with the rule that stops the test and who steps in. */
export const fears = [
  {
    id: 'invent',
    label: 'making something up',
    stop: 'It states something false as fact, even once, after we’ve tried to fix it',
    person: 'Anything it can’t trace to a source goes to your team',
  },
  {
    id: 'approval',
    label: 'overstepping its limits',
    stop: 'It takes a single action outside its written permissions',
    person: 'Money, promises and deletions wait for a yes',
  },
  {
    id: 'privacy',
    label: 'leaking private data',
    stop: 'It reveals one person’s details to another',
    person: 'Requests for personal data go to a named person',
  },
  {
    id: 'stuck',
    label: 'leaving people stuck',
    stop: 'Someone asks for a person and can’t reach one',
    person: 'Two failed attempts, and a person takes over with the full history',
  },
];

/** The kinds of solution we compare, from the least intelligence to the most. */
export const candidates = [
  { name: 'Plain software', best: 'Best when the rules never change' },
  { name: 'AI helper', best: 'Best when one step needs judgment' },
  { name: 'AI agent', best: 'Best when every case is different' },
];

/** How a release earns freedom, from none to some. */
export const levels = [
  { name: 'It watches', body: 'It works on live cases, but only we see the answers.' },
  { name: 'It suggests', body: 'It drafts. Your team edits and sends.' },
  { name: 'It asks first', body: 'It does the work, then waits for a yes on anything risky.' },
  { name: 'It acts within limits', body: 'Routine work runs on its own. You hold the switch.' },
];
