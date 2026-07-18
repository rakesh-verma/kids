import { useEffect, useId, useState } from 'react'
import { WordPicture } from './components/WordPicture'
import {
  WORDS,
  buildLetterBank,
  type Difficulty,
  type Word,
} from './data/words'
import { speak, speakSpelling } from './utils/speech'
import './App.css'

type Slot = string | null

type Tile = {
  id: string
  letter: string
}

type Screen = 'setup' | 'playing'

const LEVELS: { value: Difficulty; label: string; blurb: string }[] = [
  {
    value: 'simple',
    label: 'Simple',
    blurb: 'Letter hints appear inside the empty slots.',
  },
  {
    value: 'advance',
    label: 'Advance',
    blurb: 'Spell with a few extra letters and no slot hints.',
  },
  {
    value: 'complex',
    label: 'Complex',
    blurb: 'More tricky letters, no written hint, and no auto voice.',
  },
]

function makeTiles(letters: string[]): Tile[] {
  return letters.map((letter, index) => ({
    id: `${letter}-${index}-${Math.random().toString(36).slice(2, 7)}`,
    letter,
  }))
}

function App() {
  const [screen, setScreen] = useState<Screen>('setup')
  const [difficulty, setDifficulty] = useState<Difficulty>('simple')
  const [order, setOrder] = useState(() =>
    WORDS.map((_, index) => index).sort(() => Math.random() - 0.5),
  )
  const [position, setPosition] = useState(0)
  const [slots, setSlots] = useState<Slot[]>([null, null, null])
  const [bank, setBank] = useState<Tile[]>([])
  const [status, setStatus] = useState<'playing' | 'wrong' | 'correct'>('playing')
  const [stars, setStars] = useState(0)
  const liveId = useId()

  const wordIndex = order[position % order.length]
  const current: Word = WORDS[wordIndex]
  const expectedLetters = current.word.toLowerCase().split('')

  useEffect(() => {
    if (screen !== 'playing') return
    const letters = buildLetterBank(current.word, difficulty)
    setBank(makeTiles(letters))
    setSlots([null, null, null])
    setStatus('playing')
  }, [current.word, position, difficulty, screen])

  useEffect(() => {
    if (screen !== 'playing') return
    if (difficulty === 'complex') return
    const timer = window.setTimeout(() => speak(current.word), 350)
    return () => window.clearTimeout(timer)
  }, [current.word, position, difficulty, screen])

  const filled = slots.every((slot) => slot !== null)
  const spelled = slots.join('')

  function startGame() {
    setOrder(WORDS.map((_, index) => index).sort(() => Math.random() - 0.5))
    setPosition(0)
    setStars(0)
    setSlots([null, null, null])
    setStatus('playing')
    setScreen('playing')
  }

  function placeLetter(tile: Tile) {
    if (status === 'correct') return
    const emptyIndex = slots.findIndex((slot) => slot === null)
    if (emptyIndex === -1) return

    const nextSlots = [...slots]
    nextSlots[emptyIndex] = tile.letter
    setSlots(nextSlots)
    setBank((prev) => prev.filter((item) => item.id !== tile.id))
    setStatus('playing')
    speak(tile.letter)
  }

  function removeLetter(index: number) {
    if (status === 'correct') return
    const letter = slots[index]
    if (!letter) return

    const nextSlots = [...slots]
    nextSlots[index] = null
    setSlots(nextSlots)
    setBank((prev) => [...prev, { id: `${letter}-back-${Date.now()}`, letter }])
    setStatus('playing')
  }

  function checkSpelling() {
    if (!filled) return

    if (spelled === current.word) {
      setStatus('correct')
      setStars((value) => value + 1)
      speakSpelling(current.word)
      return
    }

    setStatus('wrong')
    speak('Try again')
  }

  function nextWord() {
    if (position + 1 >= order.length) {
      setOrder(WORDS.map((_, index) => index).sort(() => Math.random() - 0.5))
      setPosition(0)
      return
    }
    setPosition((value) => value + 1)
  }

  function clearSlots() {
    if (status === 'correct') return
    const letters = slots.filter((slot): slot is string => slot !== null)
    if (letters.length === 0) return
    setBank((prev) => [
      ...prev,
      ...letters.map((letter, index) => ({
        id: `${letter}-clear-${index}-${Date.now()}`,
        letter,
      })),
    ])
    setSlots([null, null, null])
    setStatus('playing')
  }

  if (screen === 'setup') {
    const selected = LEVELS.find((level) => level.value === difficulty)!

    return (
      <div className="app">
        <header className="top">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">
              Aa
            </span>
            <div>
              <p className="brand-name">Spell Garden</p>
              <p className="brand-tag">Read · Hear · Spell</p>
            </div>
          </div>
        </header>

        <main className="setup">
          <h1 className="prompt">Choose your level</h1>
          <p className="setup-blurb">Pick how hard spelling practice should be.</p>

          <label className="level-field" htmlFor="level-select">
            Complexity
            <select
              id="level-select"
              className="level-select"
              value={difficulty}
              onChange={(event) =>
                setDifficulty(event.target.value as Difficulty)
              }
            >
              {LEVELS.map((level) => (
                <option key={level.value} value={level.value}>
                  {level.label}
                </option>
              ))}
            </select>
          </label>

          <p className="level-detail">{selected.blurb}</p>

          <button type="button" className="next-btn start-btn" onClick={startGame}>
            Start game <span aria-hidden="true">→</span>
          </button>
        </main>
      </div>
    )
  }

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            Aa
          </span>
          <div>
            <p className="brand-name">Spell Garden</p>
            <p className="brand-tag">
              {LEVELS.find((level) => level.value === difficulty)?.label} level
            </p>
          </div>
        </div>
        <div className="header-actions">
          <button
            type="button"
            className="level-chip"
            onClick={() => setScreen('setup')}
          >
            Change level
          </button>
          <div className="progress" aria-label={`${stars} words spelled`}>
            <span className="star" aria-hidden="true">
              ★
            </span>
            <span>{stars}</span>
          </div>
        </div>
      </header>

      <main className="stage">
        <section className="picture-panel">
          <WordPicture id={current.id} className="picture" key={current.id} />
          {difficulty !== 'complex' && <p className="hint">{current.hint}</p>}
          <div className="sound-row">
            <button
              type="button"
              className="sound-btn"
              onClick={() => speak(current.word)}
            >
              Hear the word
            </button>
            {difficulty !== 'complex' && (
              <button
                type="button"
                className="sound-btn ghost"
                onClick={() => speakSpelling(current.word)}
              >
                Hear the letters
              </button>
            )}
          </div>
        </section>

        <section className="spell-panel">
          <h1 className="prompt">Spell the word</h1>

          <div className="slots" aria-label="Letter slots">
            {slots.map((letter, index) => {
              const expected = expectedLetters[index]
              const showHint = difficulty === 'simple' && !letter

              return (
                <button
                  key={`slot-${index}`}
                  type="button"
                  className={`slot ${letter ? 'filled' : ''} ${showHint ? 'hinted' : ''} ${status === 'correct' ? 'success' : ''} ${status === 'wrong' && filled ? 'shake' : ''}`}
                  onClick={() => removeLetter(index)}
                  aria-label={
                    letter
                      ? `Remove letter ${letter.toUpperCase()}`
                      : showHint
                        ? `Letter slot ${index + 1}, hint ${expected.toUpperCase()}`
                        : `Empty letter slot ${index + 1}`
                  }
                >
                  {letter ? (
                    letter.toUpperCase()
                  ) : showHint ? (
                    <span className="slot-hint">{expected.toUpperCase()}</span>
                  ) : (
                    ''
                  )}
                </button>
              )
            })}
          </div>

          <p className="status" id={liveId} aria-live="polite">
            {status === 'correct' && 'Great job! You spelled it!'}
            {status === 'wrong' && 'Almost — tap a letter to change it.'}
            {status === 'playing' && 'Tap letters to build the word.'}
          </p>

          <div className="bank" aria-label="Letter choices">
            {bank.map((tile) => (
              <button
                key={tile.id}
                type="button"
                className="tile"
                onClick={() => placeLetter(tile)}
                disabled={status === 'correct' || filled}
              >
                {tile.letter.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="actions">
            {status === 'correct' ? (
              <button type="button" className="next-btn" onClick={nextWord}>
                Next word <span aria-hidden="true">→</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="primary"
                  onClick={checkSpelling}
                  disabled={!filled}
                >
                  Check
                </button>
                <button
                  type="button"
                  className="secondary"
                  onClick={clearSlots}
                  disabled={slots.every((slot) => slot === null)}
                >
                  Clear
                </button>
              </>
            )}
          </div>
        </section>
      </main>

      <footer className="dots" aria-hidden="true">
        {order.map((wordPos, index) => (
          <span
            key={wordPos}
            className={`dot ${index === position ? 'active' : ''} ${index < position ? 'done' : ''}`}
          />
        ))}
      </footer>
    </div>
  )
}

export default App
