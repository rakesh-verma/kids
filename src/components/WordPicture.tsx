import type { WordId } from '../data/words'

type WordPictureProps = {
  id: WordId
  className?: string
}

const IMAGE_SRC: Record<WordId, string> = {
  cat: 'images/cat.jpg',
  dog: 'images/dog.jpg',
  sun: 'images/sun.jpg',
  bus: 'images/bus.jpg',
  hat: 'images/hat.jpg',
  cup: 'images/cup.jpg',
  bed: 'images/bed.jpg',
  fox: 'images/fox.jpg',
  pig: 'images/pig.jpg',
  hen: 'images/hen.jpg',
  car: 'images/car.jpg',
  bee: 'images/bee.jpg',
}

export function WordPicture({ id, className }: WordPictureProps) {
  const src = `${import.meta.env.BASE_URL}${IMAGE_SRC[id]}`

  return (
    <figure className={className ? `picture-frame ${className}` : 'picture-frame'}>
      <img
        src={src}
        alt={`A real photo of a ${id}`}
        className="picture-img"
        draggable={false}
      />
    </figure>
  )
}
