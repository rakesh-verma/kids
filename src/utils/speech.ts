export function speak(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return
  }

  window.speechSynthesis.cancel()

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.rate = 0.85
  utterance.pitch = 1.1
  utterance.lang = 'en-US'
  window.speechSynthesis.speak(utterance)
}

export function speakSpelling(word: string) {
  const letters = word.toUpperCase().split('').join('. ')
  speak(`${word}. ${letters}. ${word}`)
}
