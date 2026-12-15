export const chapters = [
  {
    id: 'academic', nav: 'Academic Excellence', title: 'Academic Excellence', line: 'Turning knowledge into achievement.',
    stats: [{ value: 5, decimals: 1, label: 'Graduation CGPA' }],
    notes: [
      'I earned my M.Sc. in Biotechnology from Poznań University of Life Sciences, Poland.',
      'For my master’s research, I built a reproducible RNA-Seq analysis workflow and used Python and R to simulate datasets and benchmark accuracy.',
      'I measured mapping precision and how well the workflow recovered alternative splicing against known reference data.',
    ],
  },
  {
    id: 'professional', nav: 'Professional Growth', title: 'Professional Growth', line: 'Beyond writing code, towards engineering systems.',
    stats: [],
    notes: [
      'My thesis brought my biotechnology education and software engineering experience together.',
      'I learned to design modular systems, automate complex workflows, use computing resources efficiently and build reliable, reproducible data pipelines.',
      'I strengthened my backend and data engineering skills, grew more confident in R and learned to manage and meet project deadlines.',
    ],
  },
  {
    id: 'leadership', nav: 'Leadership & Impact', title: 'Leadership & Community Impact', line: 'Growing while helping others grow.',
    stats: [{ value: 15, decimals: 0, label: 'Team members' }, { value: 10, decimals: 0, label: 'Church programmes' }, { value: 2, decimals: 0, label: 'Mentees' }],
    notes: [
      'I was appointed my church’s welfare leader and led a dedicated team.',
      'Together we welcomed guests and managed spending responsibly across our church programmes. We also extended love and support to orphanages.',
      'I began mentoring two brilliant minds as they developed new skills and worked towards their potential.',
    ],
  },
  {
    id: 'personal', nav: 'Personal Life', title: 'Personal Life', line: 'Finding joy in the moments that matter.',
    stats: [{ value: 6, decimals: 0, label: 'Books read for pleasure' }, { value: 1, decimals: 0, label: 'TV series enjoyed' }],
    notes: [
      'I celebrated my birthday on January 25 and our wedding anniversary on August 31.',
      'I deepened my relationship with God, celebrated my husband’s birthday in grand style and made beautiful memories with him at the beach.',
      'I fulfilled every item on my annual wishlist and made time for books beyond work and study.',
    ],
  },
  {
    id: 'future', nav: 'Looking Ahead', title: 'Looking Ahead', line: '2027. Bigger dreams, intentional growth.',
    stats: [],
    notes: [
      'Deepen my knowledge of statistics and pursue further studies in data science.',
      'Secure a scholarship for a PhD in Biotechnology in Poznań.',
      'Surprise my husband with a memorable birthday celebration and gift him a car.',
      'Build my financial literacy by studying the US stock market and investments.',
    ],
  },
] as const

export const stops = [
  { id: 'intro', nav: 'Opening' },
  ...chapters,
  { id: 'reflection', nav: 'Reflection' },
]
