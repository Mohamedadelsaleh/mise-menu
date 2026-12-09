import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="card mt-10 flex flex-col items-start gap-3 p-8">
      <p className="label">404</p>
      <h1 className="text-[30px] font-extrabold leading-none">That page is not on the menu</h1>
      <p className="max-w-[48ch] text-[13px] text-soft">The dish or page you asked for is not in this kitchen.</p>
      <Link href="/" className="btn">
        Back to the overview
      </Link>
    </div>
  )
}
