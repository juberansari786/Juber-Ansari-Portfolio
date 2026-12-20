'use client'
export default function ErrorPage({reset}) {
  return <main className="wrap error-page"><h1 className="display">The portfolio couldn’t load.</h1>
    <button className="btn primary" onClick={reset}>Try again</button></main>
}
