// Empat batang tingkat penguasaan; hiasan saja (aria-hidden), nama tingkatnya selalu tertulis di sampingnya.

const BATANG = [1, 2, 3, 4] as const;

export function MeterBab({ tingkat }: { tingkat: number }) {
  return <span className="ls-meter" aria-hidden="true">{BATANG.map(batang => <i key={batang} className={batang <= tingkat ? 'on' : ''} />)}</span>;
}
