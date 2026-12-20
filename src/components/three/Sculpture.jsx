import Image from 'next/image'
import s from './Sculpture.module.css'

// The original folds remain as a static foreground frame around the portrait.
export default function Sculpture() {
  return <div className={s.layer} aria-hidden="true">
    <picture>
      <source media="(max-width: 767px)" srcSet="/images/fold-mobile.webp"/>
      <Image src="/images/fold.webp" alt="" width={1050} height={1050} className={s.still}
        fetchPriority="high" loading="eager" unoptimized/>
    </picture>
  </div>
}
