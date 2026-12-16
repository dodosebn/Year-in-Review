import { chapters } from './story'

type Moment = {
  id: string
  title: string
  body?: string
  kicker?: string
  value?: number
  decimals?: number
  photo?: boolean
}

const [academic, professional, leadership, personal, future] = chapters

export const acts = [
  { id: 'intro', title: '2026 in review', moments: [
    { id: 'opening', title: 'A year of becoming.', body: 'Growth, grace, impact & becoming.', kicker: 'My 2026 in review' },
  ] },
  { id: academic.id, title: academic.title, moments: [
    { id: 'degree', title: 'M.Sc. in Biotechnology', body: academic.notes[0], kicker: academic.line, photo: true },
    { id: 'cgpa', title: 'Graduation CGPA', value: 5, decimals: 1 },
    { id: 'rna', title: 'From reads to results', body: academic.notes[1] },
    { id: 'benchmark', title: 'How well did it work?', body: academic.notes[2] },
  ] },
  { id: professional.id, title: professional.title, moments: [
    { id: 'thesis', title: 'Biotechnology meets software', body: professional.notes[0], kicker: professional.line },
    { id: 'systems', title: 'I learned to build systems', body: professional.notes[1] },
    { id: 'skills', title: 'Skills I’ll take forward', body: professional.notes[2] },
  ] },
  { id: leadership.id, title: leadership.title, moments: [
    { id: 'welfare', title: 'I stepped into leadership', body: leadership.notes[0], kicker: leadership.line },
    { id: 'team', title: 'Team members I led', value: 15 },
    { id: 'programmes', title: 'Church programmes', value: 10, body: 'Together we welcomed guests and managed spending responsibly across our church programmes.' },
    { id: 'orphanages', title: 'Care beyond our church', body: 'We extended love and support to orphanages.' },
    { id: 'mentoring', title: 'Brilliant minds I began mentoring', value: 2, body: leadership.notes[2] },
  ] },
  { id: personal.id, title: personal.title, moments: [
    { id: 'birthday', title: 'January 25', body: 'I celebrated another beautiful year of life.', kicker: personal.line },
    { id: 'anniversary', title: 'August 31', body: 'We celebrated our wedding anniversary.' },
    { id: 'faith', title: 'Closer to God', body: 'I deepened my relationship with God and grew spiritually.' },
    { id: 'his-birthday', title: 'His day, in grand style', body: 'I celebrated my husband’s birthday in grand style.' },
    { id: 'beach', title: 'A day at the beach', body: 'I made beautiful memories at the beach with my husband.' },

    { id: 'travel', title: '4 cities across 3 countries', body: 'I made time to travel, from two cities in Poland to Italy and Austria.', kicker: '2026 travel highlight' },
    { id: 'gdansk', title: 'Gdańsk, Poland', kicker: 'May', body: 'A moment by the waterfront.' },
    { id: 'wroclaw', title: 'Wrocław, Poland', kicker: 'August' },
    { id: 'florence', title: 'Florence, Italy', kicker: 'September', body: 'Taking in the city from above.' },
    { id: 'vienna', title: 'Vienna, Austria', kicker: 'September' },
    { id: 'wishlist', title: 'Every item checked off', body: 'I fulfilled every item on my annual wishlist.' },
    { id: 'books', title: 'Books beyond work and study', value: 6, body: 'I made time to read for pleasure.' },
    { id: 'series', title: 'TV series I made time for', value: 1 },
  ] },
  { id: future.id, title: future.title, moments: [
    { id: 'data-science', title: 'Further into data science', body: future.notes[0], kicker: future.line },
    { id: 'phd', title: 'A PhD in Poznań', body: future.notes[1] },
    { id: 'surprise', title: 'A birthday surprise', body: future.notes[2] },
    { id: 'investing', title: 'Learning to invest', body: future.notes[3] },
  ] },
  { id: 'reflection', title: 'Closing reflection', moments: [
    { id: 'gratitude', title: 'Growth, purpose, love and impact.', body: 'I expanded my knowledge, strengthened my faith, embraced leadership and celebrated the beautiful moments of life.' },
    { id: '2027', title: 'Here’s to greater possibilities.', body: 'I’m grateful for how far I’ve come and excited about who I’m becoming. Here’s to 2027!' },
  ] },
] satisfies { id: string; title: string; moments: Moment[] }[]

export const scenes = acts.flatMap((act, chapter) =>
  act.moments.map((moment: Moment, beat) => ({ ...moment, chapter, beat, act: act.id, label: act.title })),
)
