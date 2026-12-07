const URL_RE = /https?:\/\/[^\s<>"')\]]+/g

/** Ubah URL di dalam teks menjadi tautan yang bisa diklik. */
export function LinkifiedText({ text }: { text: string }) {
  const parts = text.split(URL_RE)
  const urls = text.match(URL_RE) ?? []

  return (
    <>
      {parts.map((part, i) => (
        <span key={i}>
          {part}
          {urls[i] ? (
            <a
              href={urls[i]}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-600 underline underline-offset-2 hover:text-blue-800"
            >
              {urls[i]}
            </a>
          ) : null}
        </span>
      ))}
    </>
  )
}
