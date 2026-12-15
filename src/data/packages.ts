/** Our open-source Python packages. Every claim here comes from the package's own README. */
export interface Package {
  name: string;
  /** The part of the agent it looks after. */
  guards: string;
  headline: string;
  summary: string;
  /** The problem that made us write it. */
  why: string;
  points: string[];
  /** The shortest useful example, as in the README. */
  code: string;
  worksWith: string[];
}

export const packages: Package[] = [
  {
    name: 'redactllm',
    guards: 'What it sees',
    headline: 'Private details stay with you.',
    summary:
      'It masks personal data before a request leaves your server, then puts the real values back in the answer.',
    why: 'People type phone numbers, card numbers and ID numbers into AI apps. The model rarely needs the real ones to do its job.',
    points: [
      'Switches on with one line, and your client code stays the same',
      'Catches emails, phones, cards, API keys, Aadhaar, PAN and more',
      'Your tools still receive the real values',
      'Keeps an audit log of counts, never of the values',
    ],
    code: `import redactllm
redactllm.install()

from openai import OpenAI
client = OpenAI()  # unchanged`,
    worksWith: ['OpenAI', 'Anthropic', 'Gemini', 'LangChain', 'LiteLLM', 'Google ADK'],
  },
  {
    name: 'endofmodel',
    guards: 'What it runs on',
    headline: 'Know before your model disappears.',
    summary:
      'It warns you before a provider retires the model you depend on, and tells you what to switch to.',
    why: 'Providers retire models all the time. Your app then fails with a confusing error, or keeps running on a model you never tested.',
    points: [
      'Shows the retirement date, the days left and the replacement',
      'Notices when a different model answers',
      'Stops retired models in code review, before release',
      'Only watches: it never changes, delays or blocks a live request',
    ],
    code: `# pip install "endofmodel[guard]"
from openai import OpenAI
import endofmodel

client = OpenAI(
    http_client=endofmodel.http_client()
)`,
    worksWith: ['OpenAI', 'Anthropic', 'Azure OpenAI', 'OpenRouter', 'LangChain', 'LiteLLM'],
  },
  {
    name: 'toolglot',
    guards: 'What it can do',
    headline: 'Your limits hold on every model.',
    summary:
      'It rewrites your tool definitions so each provider accepts them, then checks what the model sends back against your original rules.',
    why: 'Every provider accepts a different part of the same standard. One tool definition it dislikes, and it rejects the whole request.',
    points: [
      'Reports every change it makes, so nothing is altered silently',
      'Moves a rule the provider can’t hold, and still enforces it',
      'Holds back a tool it can’t translate, so the others keep working',
      'Tells you when an outside tool server changes its tools',
    ],
    code: `import toolglot

tools, report = toolglot.fix(
    tools, model="claude-sonnet-5-5"
)

# later, when the model calls a tool
args = report.validate(
    "book_visit", tool_call.arguments
)`,
    worksWith: ['OpenAI', 'Anthropic', 'Gemini', 'DeepSeek', 'LangChain', 'MCP'],
  },
];

export const ORG_URL = 'https://github.com/Agentdrops';
export const repoUrl = (name: string) => `${ORG_URL}/${name}`;
export const pypiUrl = (name: string) => `https://pypi.org/project/${name}/`;
