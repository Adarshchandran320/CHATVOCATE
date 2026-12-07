/**
 * Temporary local mock data for Chatvocate chat views.
 * Delete this file in Phase 8 once connected to the backend service.
 */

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

export const INITIAL_CONVERSATIONS = [
  {
    id: 'sec302',
    title: 'Section 302 · Murder',
    headerTitle: 'SECTION 302 · MURDER & CULPABLE HOMICIDE',
    date: '07 Dec 2026',
    messages: [
      {
        id: 'm1',
        role: 'user',
        content: 'What is Section 302 of the Indian Penal Code, and how does it relate to Section 300?',
        sources: [],
      },
      {
        id: 'm2',
        role: 'assistant',
        content: [
          'Section 302 of the Indian Penal Code sets out the punishment for murder. It provides that whoever commits murder shall be punished with death, or imprisonment for life, and shall also be liable to fine.',
          'While Section 302 specifies the penalty, the substantive definition of murder is contained in Section 300, which distinguishes murder from culpable homicide not amounting to murder under Section 299 through four specific clauses of intent and knowledge, subject to five statutory exceptions.',
        ],
        sources: [
          'SEC. 302 · PAGE 120 · ipc_reference.pdf',
          'SEC. 300 · PAGE 118 · ipc_reference.pdf',
        ],
      },
      {
        id: 'm3',
        role: 'user',
        content: 'Explain the difference between theft and robbery under the IPC.',
        sources: [],
      },
      {
        id: 'm4',
        role: 'assistant',
        content: [
          'Under Section 378, theft is the dishonest moving of movable property out of the possession of any person without that person’s consent. Under Section 390, robbery is an aggravated form of either theft or extortion: theft becomes robbery when, in order to commit theft, carry away property, or attempt to do so, the offender voluntarily causes or attempts to cause death, hurt, or wrongful restraint, or fear of instant death, hurt, or wrongful restraint.',
        ],
        sources: [
          'SEC. 378 · PAGE 152 · ipc_reference.pdf',
          'SEC. 390 · PAGE 157 · ipc_reference.pdf',
        ],
      },
    ],
  },
  {
    id: 'theft',
    title: 'Theft vs Robbery',
    headerTitle: 'SECTION 378 & 390 · THEFT VS ROBBERY',
    date: '05 Dec 2026',
    messages: [
      {
        id: 't1',
        role: 'user',
        content: 'Explain the difference between theft and robbery under the IPC.',
        sources: [],
      },
      {
        id: 't2',
        role: 'assistant',
        content: [
          'Section 378 defines theft as dishonestly taking any movable property out of the possession of another without consent. Section 379 prescribes imprisonment up to three years, or fine, or both.',
          'Section 390 defines when theft or extortion becomes robbery—specifically when violence, hurt, or wrongful restraint (or fear thereof) is used to commit or carry away the property. Section 392 sets rigorous imprisonment up to ten years, and up to fourteen years if committed on a highway between sunset and sunrise.',
        ],
        sources: [
          'SEC. 378 · PAGE 152 · ipc_reference.pdf',
          'SEC. 390 · PAGE 157 · ipc_reference.pdf',
          'SEC. 392 · PAGE 158 · ipc_reference.pdf',
        ],
      },
    ],
  },
  {
    id: 'defamation',
    title: 'Section 499 · Defamation',
    headerTitle: 'SECTION 499 & 500 · DEFAMATION',
    date: '02 Dec 2026',
    messages: [
      {
        id: 'd1',
        role: 'user',
        content: 'What constitutes defamation under Section 499 of the Indian Penal Code?',
        sources: [],
      },
      {
        id: 'd2',
        role: 'assistant',
        content: [
          'Section 499 defines defamation as making or publishing any imputation concerning any person by words (spoken or intended to be read), signs, or visible representations, intending to harm—or knowing or having reason to believe that such imputation will harm—the reputation of that person.',
          'Section 499 also lists ten statutory exceptions (such as imputation of truth for public good, fair comment on public conduct, and good-faith caution). Punishment under Section 500 is simple imprisonment up to two years, or fine, or both.',
        ],
        sources: [
          'SEC. 499 · PAGE 198 · ipc_reference.pdf',
          'SEC. 500 · PAGE 201 · ipc_reference.pdf',
        ],
      },
    ],
  },
  {
    id: 'selfdefense',
    title: 'Right of Private Defence',
    headerTitle: 'SECTIONS 96–106 · RIGHT OF PRIVATE DEFENCE',
    date: '28 Nov 2026',
    messages: [
      {
        id: 's1',
        role: 'user',
        content: 'When does the right of private defence apply under the IPC?',
        sources: [],
      },
      {
        id: 's2',
        role: 'assistant',
        content: [
          'Section 96 establishes that nothing is an offence which is done in the exercise of the right of private defence. Section 97 extends this right to defending one’s own body or the body of any other person, as well as movable or immovable property against specified offences.',
          'Section 99 limits the right: it does not extend to inflicting more harm than is necessary for the purpose of defence, nor where there is time to have recourse to the protection of public authorities.',
        ],
        sources: [
          'SEC. 96 · PAGE 42 · ipc_reference.pdf',
          'SEC. 97 · PAGE 42 · ipc_reference.pdf',
          'SEC. 99 · PAGE 43 · ipc_reference.pdf',
        ],
      },
    ],
  },
];

const MOCK_KNOWLEDGE = [
  {
    keywords: ['302', 'murder', '300', '299', 'homicide'],
    paragraphs: [
      'Section 302 of the Indian Penal Code prescribes the punishment for murder: whoever commits murder shall be punished with death, or imprisonment for life, and shall also be liable to fine.',
      'The substantive elements of murder are defined in Section 300, which sets out four clauses of intention or knowledge and five exceptions under which culpable homicide does not amount to murder.',
    ],
    sources: [
      'SEC. 302 · PAGE 120 · ipc_reference.pdf',
      'SEC. 300 · PAGE 118 · ipc_reference.pdf',
    ],
  },
  {
    keywords: ['robbery', '390', '392'],
    paragraphs: [
      'Under Section 390 of the Indian Penal Code, in all robbery there is either theft or extortion. Theft becomes robbery when, in order to commit theft, carry away property, or attempt to do so, the offender voluntarily causes or attempts to cause death, hurt, or wrongful restraint, or fear of instant death, hurt, or wrongful restraint.',
      'Under Section 392, whoever commits robbery shall be punished with rigorous imprisonment for a term which may extend to ten years, and shall also be liable to fine (extending to fourteen years if committed on a highway between sunset and sunrise).',
    ],
    sources: [
      'SEC. 390 · PAGE 157 · ipc_reference.pdf',
      'SEC. 392 · PAGE 158 · ipc_reference.pdf',
    ],
  },
  {
    keywords: ['theft', '378', '379'],
    paragraphs: [
      'Under Section 378 of the Indian Penal Code, whoever, intending to take dishonestly any movable property out of the possession of any person without that person’s consent, moves that property in order to such taking, is said to commit theft.',
      'Section 379 sets the punishment for theft as imprisonment of either description for a term which may extend to three years, or with fine, or with both.',
    ],
    sources: [
      'SEC. 378 · PAGE 152 · ipc_reference.pdf',
      'SEC. 379 · PAGE 154 · ipc_reference.pdf',
    ],
  },
  {
    keywords: ['499', '500', 'defamation'],
    paragraphs: [
      'Section 499 of the Indian Penal Code defines defamation as making or publishing any imputation concerning a person intending to harm, or knowing it will harm, that person’s reputation, subject to ten statutory exceptions.',
      'Section 500 prescribes simple imprisonment up to two years, or fine, or both.',
    ],
    sources: [
      'SEC. 499 · PAGE 198 · ipc_reference.pdf',
      'SEC. 500 · PAGE 201 · ipc_reference.pdf',
    ],
  },
  {
    keywords: ['420', 'cheating'],
    paragraphs: [
      'Section 420 covers cheating and dishonestly inducing delivery of property. Whoever cheats and thereby dishonestly induces the person deceived to deliver any property, or to make, alter, or destroy a valuable security, is punishable with imprisonment up to seven years and fine.',
    ],
    sources: [
      'SEC. 415 · PAGE 168 · ipc_reference.pdf',
      'SEC. 420 · PAGE 170 · ipc_reference.pdf',
    ],
  },
];

export function createMockId(prefix) {
  mockIdCounter += 1;
  return `${prefix}-${mockIdCounter}`;
}

let mockIdCounter = 0;

export function getMockLegalReply(query) {
  const normalized = query.toLowerCase();

  if (normalized.includes('theft') && normalized.includes('robbery')) {
    return {
      paragraphs: [
        'Under Section 378, theft is the dishonest moving of movable property out of another person’s possession without consent. Under Section 390, robbery is an aggravated form of theft or extortion where the offender voluntarily causes or attempts to cause death, hurt, or wrongful restraint (or fear of instant harm) in order to commit the offence or carry away the property.',
      ],
      sources: [
        'SEC. 378 · PAGE 152 · ipc_reference.pdf',
        'SEC. 390 · PAGE 157 · ipc_reference.pdf',
      ],
    };
  }

  const matched = MOCK_KNOWLEDGE.find((item) =>
    item.keywords.some((kw) => normalized.includes(kw))
  );

  if (matched) {
    return {
      paragraphs: matched.paragraphs,
      sources: matched.sources,
    };
  }

  return {
    paragraphs: [
      'Based on the Indian Penal Code reference archive, statutory provisions are organized by chapter, offence definition, and prescribed punishment. Please specify a section number (for example Section 302, Section 378, Section 390, or Section 499) or offence name for a detailed breakdown.',
    ],
    sources: ['IPC INDEX · CHAPTERS I–XXIII · ipc_reference.pdf'],
  };
}
