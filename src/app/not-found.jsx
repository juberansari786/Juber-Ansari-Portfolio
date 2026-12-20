import Link from 'next/link'
import Mark from '@/components/layout/Mark'
export default function NotFound() {
  return <main className="wrap error-page"><Mark/><h1 className="display">Page not found</h1>
    <Link className="btn primary" href="/">Back to portfolio</Link></main>
}
