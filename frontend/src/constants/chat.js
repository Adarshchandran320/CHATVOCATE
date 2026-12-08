export const WELCOME_MESSAGE = {
  id: 'welcome-1',
  role: 'assistant',
  content:
    'Hello! I am Chatvocate, your Indian Penal Code assistant. Ask me about IPC sections, legal terms, or legal provisions.',
  sources: [],
};

export const SUGGESTED_PROMPTS = [
  'What is Section 302?',
  'Explain the meaning of theft.',
  'What is the punishment for robbery?',
  'Explain the difference between theft and robbery.',
];

let idCounter = 0;

export function createMessageId(prefix = 'msg') {
  idCounter += 1;
  return `${prefix}-${Date.now()}-${idCounter}`;
}
