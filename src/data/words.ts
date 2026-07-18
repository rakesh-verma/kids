export type WordId =
  | 'cat'
  | 'dog'
  | 'sun'
  | 'bus'
  | 'hat'
  | 'cup'
  | 'bed'
  | 'fox'
  | 'pig'
  | 'hen'
  | 'car'
  | 'bee'

export type Word = {
  id: WordId
  word: string
  hint: string
}

export const WORDS: Word[] = [
  { id: 'cat', word: 'cat', hint: 'A soft pet that says meow' },
  { id: 'dog', word: 'dog', hint: 'A friendly pet that wags its tail' },
  { id: 'sun', word: 'sun', hint: 'Bright and warm in the sky' },
  { id: 'bus', word: 'bus', hint: 'A big vehicle kids ride to school' },
  { id: 'hat', word: 'hat', hint: 'Something you wear on your head' },
  { id: 'cup', word: 'cup', hint: 'You drink from it' },
  { id: 'bed', word: 'bed', hint: 'Where you sleep at night' },
  { id: 'fox', word: 'fox', hint: 'A clever animal with a bushy tail' },
  { id: 'pig', word: 'pig', hint: 'A pink farm animal that oinks' },
  { id: 'hen', word: 'hen', hint: 'A bird that lays eggs' },
  { id: 'car', word: 'car', hint: 'A vehicle that drives on roads' },
  { id: 'bee', word: 'bee', hint: 'A buzzing insect that makes honey' },
]

export const DISTRACTORS = ['m', 'r', 'l', 'n', 'p', 't', 's', 'w']

export function shuffleLetters(letters: string[]): string[] {
  const copy = [...letters]
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export type Difficulty = 'simple' | 'advance' | 'complex'

export function buildLetterBank(
  word: string,
  difficulty: Difficulty = 'advance',
): string[] {
  const needed = word.toLowerCase().split('')

  if (difficulty === 'simple') {
    return shuffleLetters(needed)
  }

  const extraCount = difficulty === 'complex' ? 5 : 2
  const extras = DISTRACTORS.filter((letter) => !needed.includes(letter)).slice(
    0,
    extraCount,
  )
  return shuffleLetters([...needed, ...extras])
}
