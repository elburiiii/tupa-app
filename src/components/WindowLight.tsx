/** Lamplight falling through a cottage window (tuparuutu) onto the wall behind the sign-in form. */
export function WindowLight() {
  return (
    <div
      aria-hidden
      className="window-light pointer-events-none absolute right-16 top-[31rem] h-80 w-36 opacity-70 sm:right-[calc(50%-19rem)] sm:top-28 sm:h-[34rem] sm:w-56 dark:opacity-40"
    >
      {[0, 1, 2, 3, 4, 5, 6, 7].map((pane) => <span key={pane} />)}
    </div>
  )
}
