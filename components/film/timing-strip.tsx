import { PAUSE_INDEX, TASK_T, WARMUP_T } from '@/lib/session-sample'

const WIDTH = 560
const SPAN = Math.max(TASK_T[TASK_T.length - 1], WARMUP_T[WARMUP_T.length - 1])
const x = (time: number) => 12 + time / SPAN * (WIDTH - 24)

/** Both traces use elapsed milliseconds on the same horizontal scale. */
export default function TimingStrip({ task = false }: { task?: boolean }) {
  const times = task ? TASK_T : WARMUP_T
  const gapStart = x(TASK_T[PAUSE_INDEX - 1])
  const gapEnd = x(TASK_T[PAUSE_INDEX])
  return (
    <svg className="timing-strip" viewBox={`0 0 ${WIDTH} 112`} role="img" aria-label={task ? 'Guided task timing, including a 0.90 second gap between keystrokes.' : 'Warm-up timing on the same elapsed-time scale as the task.'}>
      {[0, 1000, 2000, 3000].map((time) => (
        <g key={time} className="timing-tick">
          <line x1={x(time)} x2={x(time)} y1="27" y2="87" />
          <text x={x(time)} y="106">{time / 1000} s</text>
        </g>
      ))}
      {task && <rect className="timing-gap" x={gapStart + 3} y="25" width={gapEnd - gapStart - 6} height="62" rx="5" />}
      <line className="timing-base" x1="0" x2={WIDTH} y1="84" y2="84" />
      {times.map((time, index) => <line key={index} className={task && index === PAUSE_INDEX ? 'timing-event amber' : 'timing-event'} x1={x(time)} x2={x(time)} y1="84" y2="42" />)}
      {task && <g className="timing-annotation"><path d={`M${gapStart},19 v-9 H${gapEnd} v9`} /><text x={(gapStart + gapEnd) / 2} y="5">0.90 s pause</text></g>}
    </svg>
  )
}
