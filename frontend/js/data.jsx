// Demo data for v0 — matches the design prototype exactly.
// Backend wiring (/api/papers, /api/queue) happens in a later pass;
// for now this seeds the UI so the PWA is visually complete offline.

const SECTIONS = [
  { id: 'abstract', label: 'Abstract', short: '00' },
  { id: 'intro', label: 'Introduction', short: '01' },
  { id: 'related', label: 'Related Work', short: '02' },
  { id: 'method', label: 'Methodology', short: '03' },
  { id: 'experiments', label: 'Experiments', short: '04' },
  { id: 'conclusion', label: 'Conclusion', short: '05' },
];

const makeSections = (durations) =>
  SECTIONS.map((s, i) => ({ ...s, duration: durations[i] }));

const DEFAULT_SECTION_DURATIONS = [72, 248, 186, 412, 534, 164];
const COVER_POOL = [
  'covers/2604.01823.png',
  'covers/2604.00112.png',
  'covers/2603.17882.png',
  'covers/2603.14421.png',
  'covers/2603.09988.png',
  'covers/2603.07754.png',
  'covers/2602.21109.png',
  'covers/2602.18844.png',
];

function seedFromId(id = '') {
  return id.split('').reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
}

function buildDemoSections(id) {
  const seed = seedFromId(id);
  return makeSections(DEFAULT_SECTION_DURATIONS.map((duration, idx) => {
    const delta = ((seed + idx * 17) % 41) - 20;
    return Math.max(60, duration + delta);
  }));
}

function pickDemoCover(id) {
  return COVER_POOL[seedFromId(id) % COVER_POOL.length];
}

function buildDemoAbstract(paper) {
  const topicByTag = {
    'cs.CL': 'language models and retrieval systems',
    'cs.CV': 'video and visual generation systems',
    'cs.IR': 'search and retrieval systems',
    'cs.LO': 'formal reasoning systems',
    'cs.RO': 'robotics and embodied planning systems',
  };
  const topic = topicByTag[paper.tag] || 'modern machine learning systems';
  return `${paper.title} is presented here as a concise listening brief on ${topic}. The summary focuses on the main claim, the setup behind the result, the most important evidence, and the practical caveats worth keeping in mind.`;
}

function clonePaper(paper) {
  return {
    ...paper,
    authors: [...paper.authors],
    sections: paper.sections.map(section => ({ ...section })),
  };
}

function ensurePaperShape(seed, overrides = {}) {
  const paper = { ...seed, ...overrides };
  return {
    id: paper.id,
    title: paper.title,
    authors: paper.authors || ['Unknown author'],
    affiliation: paper.affiliation || 'Independent research',
    posted: paper.posted || 'Today',
    tag: paper.tag || 'cs.LG',
    cover: paper.cover || pickDemoCover(paper.id),
    sections: (paper.sections || buildDemoSections(paper.id)).map(section => ({ ...section })),
    progressSec: paper.progressSec ?? 0,
    sectionIdx: paper.sectionIdx ?? 0,
    source: paper.source || 'hf',
    abstract: paper.abstract || buildDemoAbstract(paper),
  };
}

const PAPERS = [
  {
    id: '2604.01823',
    title: 'Emergent Tool Use from Scaled RLHF Trajectories',
    authors: ['A. Chen', 'V. Ramesh', 'J. Liu', 'S. Ho', '+8'],
    affiliation: 'Stanford · Anthropic',
    posted: 'Apr 15',
    tag: 'cs.LG',
    cover: 'covers/2604.01823.png',
    sections: makeSections([72, 248, 186, 412, 534, 164]),
    progressSec: 0, sectionIdx: 0,
    source: 'hf',
  },
  {
    id: '2604.00112',
    title: 'Sparse Autoencoders Recover Monosemantic Features at Scale',
    authors: ['M. Park', 'T. Nguyen', 'R. Bhatt', 'L. Yao'],
    affiliation: 'MIT CSAIL · DeepMind',
    posted: 'Apr 14',
    tag: 'cs.LG',
    cover: 'covers/2604.00112.png',
    sections: makeSections([68, 220, 142, 388, 476, 138]),
    progressSec: 0, sectionIdx: 0,
    source: 'twitter',
  },
  {
    id: '2603.17882',
    title: 'A Closer Look at In-Context Learning at Million-Token Contexts',
    authors: ['O. Okonkwo', 'D. Rossi', 'Y. Tanaka'],
    affiliation: 'Princeton · Google Research',
    posted: 'Apr 12',
    tag: 'cs.CL',
    cover: 'covers/2603.17882.png',
    sections: makeSections([80, 264, 198, 442, 568, 172]),
    progressSec: 0, sectionIdx: 0,
    source: 'alphaxiv',
  },
  {
    id: '2603.14421',
    title: 'Test-Time Compute Scaling Laws for Reasoning Models',
    authors: ['H. Weiss', 'A. Patel', 'M. Ivanov', 'K. Zhang'],
    affiliation: 'CMU · OpenAI',
    posted: 'Apr 10',
    tag: 'cs.LG',
    cover: 'covers/2603.14421.png',
    sections: makeSections([74, 232, 158, 396, 512, 156]),
    progressSec: 0, sectionIdx: 0,
    source: 'twitter',
  },
  {
    id: '2603.09988',
    title: 'Diffusion Forcing for Long-Horizon Video Generation',
    authors: ['D. Kim', 'L. Arnaud', 'P. Smith', 'A. Chen'],
    affiliation: 'UC Berkeley · Meta FAIR',
    posted: 'Apr 7',
    tag: 'cs.CV',
    cover: 'covers/2603.09988.png',
    sections: makeSections([66, 204, 172, 358, 488, 144]),
    progressSec: 0, sectionIdx: 0,
    source: 'hf',
  },
  {
    id: '2603.07754',
    title: 'Mechanistic Interpretability of Chain-of-Thought in Small Models',
    authors: ['G. Dalton', 'S. Yu', 'P. Ferreira'],
    affiliation: 'Oxford · Anthropic',
    posted: 'Apr 5',
    tag: 'cs.LG',
    cover: 'covers/2603.07754.png',
    sections: makeSections([78, 256, 192, 424, 548, 168]),
    progressSec: 0, sectionIdx: 0,
    source: 'alphaxiv',
  },
  {
    id: '2602.21109',
    title: 'Learning to Retrieve by Trying: An RL Approach to RAG',
    authors: ['R. Agrawal', 'C. Moreno', 'J. Kim'],
    affiliation: 'NYU · Cohere',
    posted: 'Apr 2',
    tag: 'cs.CL',
    cover: 'covers/2602.21109.png',
    sections: makeSections([70, 228, 164, 372, 496, 148]),
    progressSec: 0, sectionIdx: 0,
    source: 'hf',
  },
  {
    id: '2602.18844',
    title: 'Memory-Efficient Fine-Tuning with Quantized LoRA v3',
    authors: ['N. Hassan', 'T. Wright', 'M. Park'],
    affiliation: 'UW · Together AI',
    posted: 'Mar 30',
    tag: 'cs.LG',
    cover: 'covers/2602.18844.png',
    sections: makeSections([64, 196, 148, 344, 452, 132]),
    progressSec: 0, sectionIdx: 0,
    source: 'twitter',
  },
];

// seed the currently-playing paper partway through
PAPERS[0].sectionIdx = 2;
PAPERS[0].progressSec = 74;

const HISTORY = [
  {
    date: 'Yesterday · Apr 20',
    papers: [
      {
        id: '2602.16044', title: 'Scaling Speech Recognition via Self-Distilled CTC',
        authors: ['J. Lee', 'R. Kapoor', '+4'], affiliation: 'Meta AI',
        cover: 'covers/2602.18844.png', tag: 'cs.CL', source: 'hf',
        heardAt: '7:42 AM',
      },
      {
        id: '2602.14402', title: 'Preference-Free RLHF with Implicit Reward Models',
        authors: ['K. Anand', 'T. Miller', '+2'], affiliation: 'Stanford',
        cover: 'covers/2602.21109.png', tag: 'cs.LG', source: 'twitter',
        heardAt: '7:58 AM',
      },
    ],
  },
  {
    date: 'Sat · Apr 18',
    papers: [
      {
        id: '2602.09871', title: 'Neural Theorem Proving at Olympiad Level',
        authors: ['H. Wu', 'M. Silva', '+3'], affiliation: 'DeepMind',
        cover: 'covers/2603.07754.png', tag: 'cs.LO', source: 'alphaxiv',
        heardAt: '8:15 AM',
      },
      {
        id: '2602.07110', title: 'Rectified Flow for Audio Synthesis',
        authors: ['E. Park', 'D. Ito'], affiliation: 'Sony AI',
        cover: 'covers/2603.09988.png', tag: 'cs.SD', source: 'hf',
        heardAt: '8:33 AM',
      },
      {
        id: '2602.04281', title: 'Speculative Decoding with Verifier-Guided Rollback',
        authors: ['A. Zhao', 'S. Rhee', '+2'], affiliation: 'NVIDIA',
        cover: 'covers/2603.14421.png', tag: 'cs.LG', source: 'twitter',
        heardAt: '8:48 AM',
      },
    ],
  },
  {
    date: 'Thu · Apr 16',
    papers: [
      {
        id: '2601.29884', title: 'Vision-Language Models as Embodied Planners',
        authors: ['R. Banerjee', 'L. Chen', '+5'], affiliation: 'UC Berkeley',
        cover: 'covers/2603.17882.png', tag: 'cs.RO', source: 'hf',
        heardAt: '7:35 AM',
      },
    ],
  },
];

const SUGGESTIONS = [
  {
    id: '2604.02955',
    title: 'Agentic Search: Tool-Use for Open-Ended Retrieval',
    authors: ['F. Silva', 'E. Johannsen', '+3'],
    affiliation: 'EPFL · Perplexity',
    source: 'twitter',
    note: 'karpathy reposted',
    tag: 'cs.IR',
  },
  {
    id: '2604.02488',
    title: 'Distilling World Models from Pretrained Video Diffusion',
    authors: ['B. Reyes', 'J. Matsuda', '+2'],
    affiliation: 'NYU · Runway',
    source: 'hf',
    note: '412 upvotes · #1 trending',
    tag: 'cs.CV',
  },
  {
    id: '2604.01904',
    title: 'Sharpness-Aware Minimization Revisited for 100B+ Models',
    authors: ['C. Novák', 'H. Abadi', '+4'],
    affiliation: 'Google DeepMind',
    source: 'alphaxiv',
    note: 'in your field · high relevance',
    tag: 'cs.LG',
  },
  {
    id: '2604.01221',
    title: 'Why Do Transformers Overfit on Reasoning Benchmarks?',
    authors: ['Y. Oh', 'D. Gupta'],
    affiliation: 'UW · Allen AI',
    source: 'twitter',
    note: 'jason wei discussed',
    tag: 'cs.LG',
  },
  {
    id: '2604.00742',
    title: 'Flash-Attention 4: Sub-Linear Memory for 10M Contexts',
    authors: ['T. Dao', 'A. Gu', '+2'],
    affiliation: 'Princeton · Together',
    source: 'hf',
    note: '891 upvotes',
    tag: 'cs.LG',
  },
];

Object.assign(window, {
  SECTIONS,
  PAPERS,
  SUGGESTIONS,
  HISTORY,
  clonePaper,
  ensurePaperShape,
});
