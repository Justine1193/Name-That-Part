// ─────────────────────────────────────────────────────────────────────────────
// GamePanel — the "Find it" game's card. It takes the place of the station
// board while you play: it asks for a part, says whether your click was right,
// and shows the score at the end. The rules live in Inspector.jsx.
//   <GamePanel />          the full card (desktop)
//   <GamePanel compact />  the bar at the bottom (small screens)
// ─────────────────────────────────────────────────────────────────────────────
import { useEffect } from 'react'
import { useInspector } from './Inspector.jsx'
import { useProgress } from '../../lib/progress.js'

const solid = 'rounded-full bg-ink px-4 py-2 text-[15px] font-extrabold text-surface transition-colors hover:bg-ink-2'
const outline = 'rounded-full border-2 border-ink px-4 py-1.5 text-[15px] font-extrabold text-ink transition-colors hover:bg-ink hover:text-surface'

function Icon({ ok }) {
  return (
    <svg viewBox="0 0 16 16" className={`size-4 shrink-0 ${ok ? 'text-ok' : 'text-bad'}`} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={ok ? 'Found first try' : 'Missed'}>
      {ok ? <path d="M3 8.5l3 3 7-7" /> : <path d="M4 4l8 8M12 4l-8 8" />}
    </svg>
  )
}

// One small stop per round, filled in as you go.
function Rounds({ game, onDark }) {
  return (
    <div className="flex gap-1" aria-hidden="true">
      {game.queue.map((id, i) => {
        const r = game.results[i]
        const tone = r ? (r.ok ? 'bg-accent' : 'bg-accent/50') : i === game.i ? (onDark ? 'bg-white' : 'bg-ink') : onDark ? 'bg-white/25' : 'bg-line-strong'
        return <span key={id} className={`h-1.5 flex-1 rounded-full ${tone}`} />
      })}
    </div>
  )
}

function Score({ game, compact }) {
  const { terms, layer, startGame, stopGame, goTo } = useInspector()
  const { quiz } = useProgress()
  const score = game.results.filter((r) => r.ok).length
  const missed = game.results.filter((r) => !r.ok)
  const best = quiz[`find:${layer.route}`]
  return (
    <div className={compact ? 'max-h-[55vh] overflow-y-auto px-4 py-4' : 'px-6 py-5'}>
      <p className="font-mono text-[40px] font-medium leading-none text-ink">
        {score} <span className="text-mute">/ {game.queue.length}</span>
      </p>
      <p className="mt-2 text-[16px] text-ink">
        {score === game.queue.length ? 'Perfect. You know this screen by name.' : 'Found on the first try.'}
        {best && best.attempts > 1 && <span className="text-ink-2"> Your best is {best.best}/{best.total}.</span>}
      </p>
      {missed.length > 0 && (
        <>
          <h3 className="mt-5 text-[13px] font-extrabold uppercase tracking-[0.08em] text-ink">Look at these again</h3>
          <ul className="mt-1.5 grid gap-0.5">
            {missed.map(({ id }) => (
              <li key={id}>
                <button type="button" onClick={() => goTo(id)} className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-[15px] text-ink hover:bg-surface-2">
                  <Icon />
                  <span className="min-w-0 flex-1">
                    {terms[id].term} <span className="text-mute">({terms[id].board.title})</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="mt-5 flex flex-wrap gap-2.5">
        <button type="button" onClick={startGame} className={solid}>Play again</button>
        <button type="button" onClick={stopGame} className={outline}>Back to exploring</button>
      </div>
    </div>
  )
}

export default function GamePanel({ compact }) {
  const { game, terms, nextRound, showAnswer, stopGame } = useInspector()
  const { phase, wrong } = game
  const info = terms[game.queue[game.i]]
  const answered = phase === 'right' || phase === 'shown'

  // Enter goes on after an answer. (Only one of the two cards listens.)
  useEffect(() => {
    if (!answered || compact) return
    const onKey = (e) => {
      if (e.key !== 'Enter' || e.repeat || e.defaultPrevented || e.target.closest?.('button, a, input, dialog')) return
      nextRound()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [answered, compact, nextRound])

  if (phase === 'done') {
    return (
      <>
        {!compact && (
          <div className="border-b-[8px] border-accent bg-ink px-6 py-5 text-white">
            <h2 className="text-[30px] font-extrabold leading-[1.1] tracking-[-0.02em]">End of the line</h2>
          </div>
        )}
        <Score game={game} compact={compact} />
      </>
    )
  }

  const pad = compact ? 'px-4' : 'px-6'
  return (
    <>
      <div className={`border-b-accent bg-ink text-white ${compact ? 'border-b-[5px] px-4 py-3' : 'border-b-[8px] px-6 py-5'}`}>
        <Rounds game={game} onDark />
        <div className={`flex items-baseline justify-between gap-3 text-[13px] font-semibold text-[#c9d1e0] ${compact ? 'mt-2' : 'mt-4'}`}>
          <span>{answered ? 'This is the' : 'Find the'}</span>
          <span className="font-mono">{game.i + 1} / {game.queue.length}</span>
        </div>
        <h2 className={`font-extrabold tracking-[-0.02em] ${compact ? 'text-[20px] leading-tight' : 'mt-0.5 text-[30px] leading-[1.1]'}`}>{info.term}</h2>
        <p className={`text-[15px] text-[#c9d1e0] ${compact ? '' : 'mt-1.5'}`}>Part of the {info.board.title}</p>
      </div>

      <div className={`${pad} ${compact ? 'py-3' : 'py-5'}`}>
        {phase === 'ask' && !wrong && <p className="text-[15px] leading-relaxed text-ink-2">{compact ? 'Tap it on the screen. You may need to scroll.' : 'Click it on the screen. You may need to scroll. The names are hidden while you play.'}</p>}
        {phase === 'ask' && wrong && (
          <p className="text-[15px] leading-relaxed text-ink">
            <strong className="text-bad">Not that one.</strong>{' '}
            {wrong === 'nothing' ? 'Nothing there has a name.' : <>That is the <strong>{terms[wrong].term}</strong>{terms[wrong].part && terms[wrong].board !== info.board && <> of the {terms[wrong].board.title}</>}.</>}
          </p>
        )}
        {phase === 'ask' && game.tries > 0 && (
          <p className="mt-2 text-[15px] leading-relaxed text-ink-2">
            <strong className="text-ink">Hint:</strong> {info.part.definition}
          </p>
        )}
        {answered && (
          <>
            {phase === 'right' && <p className="text-[16px] font-extrabold text-ok">{game.tries === 0 ? 'Yes, first try!' : 'Yes, you found it.'}</p>}
            <p className={`text-[15px] leading-relaxed text-ink ${phase === 'right' ? 'mt-1' : ''}`}>{info.part.definition}</p>
          </>
        )}
        <div className={`flex flex-wrap items-center justify-between gap-2.5 ${compact ? 'mt-3' : 'mt-5'}`}>
          {answered ? (
            <button type="button" onClick={nextRound} className={solid}>{game.i + 1 === game.queue.length ? 'See your score' : 'Next one'}</button>
          ) : (
            <button type="button" onClick={showAnswer} className={outline}>Show me</button>
          )}
          <button type="button" onClick={stopGame} className="rounded-full px-2 py-1.5 text-[15px] font-semibold text-ink-2 underline-offset-4 hover:text-ink hover:underline">
            Stop playing
          </button>
        </div>
      </div>
    </>
  )
}
