import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from 'react'

export const adminPaths = { dashboard: '/dashboard', mostviewed: '/mostviewed', income: '/income' } as const
export type AdminPage = keyof typeof adminPaths
export const getAdminPage = (path: string) => (Object.keys(adminPaths) as AdminPage[]).find(page => adminPaths[page] === path.replace(/\/+$/, ''))

type CatalogFilm = { id: number; title: string; image: string; genre: string[]; views: string; price: string }
type RankedFilm = CatalogFilm & { count: number; income: number; paid: boolean }
type Point = { label: string; fullLabel: string; value: number }
type Navigate = (page: AdminPage) => void
const filters = ['Tổng quan', 'Miễn phí', 'Có phí'] as const
type Filter = typeof filters[number]
const count = new Intl.NumberFormat('vi-VN')
const decimal = new Intl.NumberFormat('vi-VN', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const money = (value: number) => `${count.format(value)} ₫`
const descriptions = { dashboard: 'Những con số đứng sau mỗi buổi chiếu.', mostviewed: 'Những bộ phim được khán giả xem nhiều nhất trên Nocturne.', income: 'Theo dõi doanh thu từ các giao dịch mua xu đã hoàn tất.' }
const titles = { dashboard: <>Bảng <em>điều khiển</em></>, mostviewed: <>Phim <em>xem nhiều nhất</em></>, income: <>Chi tiết <em>doanh thu</em></> }
const completedPurchases = 128
const uniqueSessions = 4260
const recentIncome = [6200000, 5400000, 7100000, 6800000, 7600000, 8900000, 7900000, 9600000, 9100000, 10500000, 11200000, 12800000]
const filmIncome: Record<number, number> = { 2: 18900000, 3: 15200000, 5: 13560000, 7: 9720000, 9: 8600000, 10: 7260000, 12: 5040000 }
const card = 'glass min-w-0 rounded-[24px] p-5 sm:p-6'
const heading = 'font-[family-name:var(--serif)] text-[26px] leading-tight font-medium'
const subtle = 'text-sm text-[#c2bbd1]'
const pill = 'inline-flex min-h-11 items-center justify-center rounded-full px-3 text-sm font-medium sm:px-4'

function revenueData(now: Date) {
  const year = now.getFullYear()
  const month = now.getMonth()
  const all = Array.from({ length: 49 + month }, (_, index) => {
    const date = new Date(year - 4, index, 1)
    const offset = index - (48 + month)
    const value = recentIncome[11 + offset] ?? (29 + (index * 17 % 25) + Math.floor(index / 3)) * 100000
    return { year: date.getFullYear(), label: `T${date.getMonth() + 1}`, fullLabel: `Tháng ${date.getMonth() + 1}/${date.getFullYear()}`, value }
  })
  const annual = Array.from({ length: 5 }, (_, index) => {
    const label = String(year - 4 + index)
    return { label, fullLabel: `Năm ${label}${index === 4 ? ' (đến nay)' : ''}`, value: all.filter(point => point.year === Number(label)).reduce((sum, point) => sum + point.value, 0) }
  })
  return { monthly: all.slice(-12), annual }
}

function Mark({ name, size = 20 }: { name: 'chart' | 'coins' | 'target' | 'open' | 'back' | 'film' | 'calendar'; size?: number }) {
  const shapes = {
    chart: <><path d="M3 3v17h18"/><path d="m6 15 5-5 4 3 6-7"/></>,
    coins: <><ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/></>,
    target: <><circle cx="11" cy="13" r="8"/><circle cx="11" cy="13" r="4"/><path d="m11 13 9-9m-4 0h4v4"/></>,
    open: <path d="M6 18 18 6M8 6h10v10"/>,
    back: <path d="M20 12H4m7-7-7 7 7 7"/>,
    film: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 12h4m10 0h4"/></>,
    calendar: <><rect x="3" y="6" width="18" height="15" rx="3"/><path d="M7 3v5m10-5v5M3 11h18"/></>,
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">{shapes[name]}</svg>
}

function Orbit() {
  return <svg aria-hidden="true" className="pointer-events-none absolute -right-8 -top-18 hidden h-[300px] w-[460px] text-[#a78bfa] md:block" viewBox="0 0 460 300" fill="none">
    <defs><radialGradient id="admin-halo"><stop stopColor="#8751ec" stopOpacity=".4"/><stop offset="1" stopColor="#5526a2" stopOpacity="0"/></radialGradient></defs>
    <ellipse cx="290" cy="151" rx="167" ry="128" fill="url(#admin-halo)"/>
    <g transform="rotate(-22 290 154)" stroke="currentColor">
      {[46, 68, 91, 116, 144, 174].map((radius, index) => <ellipse key={radius} cx="290" cy="154" rx={radius} ry={radius * .47} opacity={.48 - index * .055}/>)}
      <path d="M115 154h350M290 69v170" opacity=".24" strokeDasharray="3 6"/>
      <circle cx="290" cy="154" r="5" fill="#e9dfff"/><circle cx="382" cy="154" r="3.5" fill="#bd9dff"/><circle cx="193" cy="184" r="3" fill="#bd9dff"/>
    </g>
    <path d="M152 119h12m-6-6v12m229 62h14m-7-7v14m-65-96h8m-4-4v8" stroke="#d4bfff" opacity=".7"/>
  </svg>
}

function Link({ to, navigate, children, className, label }: { to: AdminPage; navigate: Navigate; children: ReactNode; className?: string; label?: string }) {
  const follow = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    navigate(to)
  }
  return <a href={adminPaths[to]} onClick={follow} className={className} aria-label={label}>{children}</a>
}

function FilterTabs({ value, change, id }: { value: Filter; change: (filter: Filter) => void; id: string }) {
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  return <div role="tablist" aria-label="Lọc theo loại phim" className="relative z-10 inline-flex max-w-full flex-wrap gap-1 rounded-3xl border border-white/10 bg-[#0d0917] p-1">
    {filters.map((filter, index) => <button key={filter} ref={node => { buttons.current[index] = node }} type="button" role="tab" id={`${id}-${index}`} aria-selected={value === filter} aria-controls={id} tabIndex={value === filter ? 0 : -1} onClick={() => change(filter)} onKeyDown={event => {
      let next: number
      switch (event.key) {
        case 'ArrowRight': next = (index + 1) % filters.length; break
        case 'ArrowLeft': next = (index + filters.length - 1) % filters.length; break
        case 'Home': next = 0; break
        case 'End': next = filters.length - 1; break
        default: return
      }
      event.preventDefault()
      change(filters[next])
      buttons.current[next]?.focus()
    }} className={`${pill} ${value === filter ? 'bg-[#38215d] text-[#f2eaff]' : 'text-[#c2bbd1] hover:bg-white/10 hover:text-white'}`}>{filter}</button>)}
  </div>
}

function Thumbnail({ film }: { film: RankedFilm }) {
  const [failed, setFailed] = useState(false)
  return <div className="absolute inset-0 grid place-items-center bg-[#24143f] text-[#c4b5fd]">
    {failed ? <Mark name="film" size={26}/> : <img src={film.image} alt="" className="h-full w-full object-cover" onError={() => setFailed(true)}/>}
  </div>
}

function RevenueChart({ points, expanded = false }: { points: Point[]; expanded?: boolean }) {
  const gradient = useId()
  const peak = Math.max(...points.map(point => point.value))
  const magnitude = 10 ** Math.floor(Math.log10(peak / 4))
  const step = Math.ceil(peak / (4 * magnitude)) * magnitude
  const ceiling = step * 4
  const coords = points.map((point, index) => ({ x: index / (points.length - 1) * 100, y: (1 - point.value / ceiling) * 100 }))
  const line = coords.map(({ x, y }) => `${x},${y}`).join(' ')
  return <div>
    <div className="mb-3 text-xs font-medium text-[#c2bbd1]" aria-hidden="true">Triệu đồng</div>
    <div className={`grid grid-cols-[37px_minmax(0,1fr)] gap-y-3 ${expanded ? 'mt-2' : ''}`} aria-hidden="true">
      <div className="relative text-xs text-[#c2bbd1]">
        {[4, 3, 2, 1, 0].map((n, index) => <span key={n} className="absolute left-0 -translate-y-1/2" style={{ top: `${index * 25}%` }}>{count.format(n * step / 1000000)}</span>)}
      </div>
      <div className={`relative ${expanded ? 'h-58 sm:h-80' : 'h-35 sm:h-40'}`}>
        {[0, 25, 50, 75, 100].map(y => <div key={y} className="absolute inset-x-0 border-t border-dashed border-[#514564]" style={{ top: `${y}%` }}/>)}
        <div className="absolute inset-y-0 right-4 left-3">
          <svg className="absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
            <defs><linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#a16aff" stopOpacity=".38"/><stop offset="1" stopColor="#a16aff" stopOpacity=".025"/></linearGradient></defs>
            <polygon points={`0,100 ${line} 100,100`} fill={`url(#${gradient})`}/>
            <polyline points={line} fill="none" stroke="#b58aff" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/>
          </svg>
          {coords.map(({ x, y }, index) => <span key={points[index].fullLabel} title={`${points[index].fullLabel}: ${money(points[index].value)}`} className={`absolute size-2 -translate-1/2 rounded-full border border-[#e8dfff] bg-[#a16aff] ${index === coords.length - 1 ? 'ring-4 ring-[#b58aff]/25' : ''}`} style={{ left: `${x}%`, top: `${y}%` }}/>)}
        </div>
      </div>
      <div/>
      <div className="relative mx-3 mr-4 h-4 text-xs text-[#c2bbd1]">
        {points.map((point, index) => <span key={point.fullLabel} className={`absolute -translate-x-1/2 whitespace-nowrap ${points.length > 6 && index % 2 !== 0 && index !== points.length - 1 ? 'hidden sm:inline' : ''} ${points.length > 6 && index === points.length - 2 ? 'hidden sm:inline' : ''}`} style={{ left: `${coords[index].x}%` }}>{point.label}</span>)}
      </div>
    </div>
    <table className="sr-only">
      <caption>Số liệu doanh thu trong biểu đồ</caption>
      <thead><tr><th scope="col">Kỳ</th><th scope="col">Doanh thu</th></tr></thead>
      <tbody>{points.map(point => <tr key={point.fullLabel}><th scope="row">{point.fullLabel}</th><td>{money(point.value)}</td></tr>)}</tbody>
    </table>
  </div>
}

function Rankings({ films, filter, change, navigate, compact }: { films: RankedFilm[]; filter: Filter; change: (filter: Filter) => void; navigate: Navigate; compact?: boolean }) {
  const id = useId()
  const list = films.filter(film => filter === 'Tổng quan' || film.paid === (filter === 'Có phí')).slice(0, compact ? 3 : 20)
  return <section className={`${card} ${compact ? 'isolate hover:border-[#9b73ef]/60' : ''}`}>
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className={heading}>{compact ? 'Xem nhiều nhất' : 'Bảng xếp hạng'}</h2>
        <p className={`${subtle} mt-1`}>{compact ? '3 phim dẫn đầu theo lượt xem' : `${list.length} phim · Xếp theo lượt xem tích lũy`}</p>
      </div>
      {compact && <Link to="mostviewed" navigate={navigate} className="admin-card-link grid size-11 place-items-center rounded-full border border-[#7958aa]/55 text-[#ddc9ff]" label="Mở bảng xếp hạng phim"><Mark name="open" size={18}/></Link>}
    </div>
    <FilterTabs id={id} value={filter} change={change}/>
    <div role="tabpanel" id={id} aria-labelledby={`${id}-${filters.indexOf(filter)}`}>
      {compact ? <ol className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3">
        {list.map((film, index) => <li key={film.id} className="min-w-0">
          <div className={`relative aspect-[1.5] overflow-hidden rounded-xl border ${index === 0 ? 'border-[#ae83ff] shadow-[0_0_22px_#8b5cf63b]' : 'border-white/10'}`}>
            <Thumbnail film={film}/>
            <div className="absolute inset-0 bg-gradient-to-tr from-[#0a051bef] via-transparent to-transparent"/>
            <span aria-hidden="true" className={`absolute bottom-1.5 left-2 font-['Unbounded'] text-2xl leading-none ${index === 0 ? 'font-bold text-[#e5ceff]' : 'text-white'}`}>{index + 1}</span>
          </div>
          <h3 className="mt-2 text-sm leading-snug font-medium">{film.title}</h3>
          <p className={`${subtle} mt-1`}>{count.format(film.count)} lượt xem</p>
        </li>)}
      </ol> : <ol className="mt-5 space-y-2.5">
        {list.map((film, index) => <li key={film.id} className={`grid grid-cols-[24px_58px_minmax(0,1fr)] items-center gap-x-3 gap-y-2 rounded-2xl border p-3 sm:grid-cols-[42px_90px_minmax(0,1fr)_auto] sm:gap-x-5 sm:p-4 ${index === 0 ? 'border-[#9d70ed]/70 bg-gradient-to-r from-[#34205a] to-[#1a112c]' : 'border-white/10 bg-[#120e1c]'}`}>
          <span aria-hidden="true" className={`text-center font-['Unbounded'] ${index === 0 ? 'text-[22px] font-bold text-[#ecdfff] sm:text-[32px]' : 'text-sm text-[#c2bbd1]'}`}>{index + 1}</span>
          <div className="relative aspect-[1.45] overflow-hidden rounded-lg"><Thumbnail film={film}/></div>
          <div className="min-w-0"><h3 className={`font-[family-name:var(--serif)] leading-tight ${index === 0 ? 'text-xl sm:text-[26px]' : 'text-lg sm:text-xl'}`}>{film.title}</h3><p className={`${subtle} mt-1`}>{film.genre[0]}</p></div>
          <div className="col-start-3 flex flex-wrap gap-x-4 gap-y-1 sm:col-start-4 sm:block sm:text-right"><p className={subtle}>{count.format(film.count)} lượt xem</p>{filter === 'Có phí' && <p className="text-sm font-semibold text-[#decaff] sm:mt-1">{money(film.income)}</p>}</div>
        </li>)}
      </ol>}
    </div>
  </section>
}

export function Admin({ page, films, navigate }: { page: AdminPage; films: CatalogFilm[]; navigate: Navigate }) {
  const [filter, setFilter] = useState<Filter>('Tổng quan')
  const [yearly, setYearly] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    title.current?.focus({ preventScroll: true })
    if (page !== 'income') setYearly(false)
  }, [page])
  const now = new Date()
  const { monthly, annual } = revenueData(now)
  const current = monthly[11].value
  const previous = monthly[10].value
  const change = (current - previous) / previous * 100
  const ranked = films.map(film => ({ ...film, count: Number.parseFloat(film.views) * 1000, paid: film.price !== 'Miễn phí', income: filmIncome[film.id] ?? 0 })).sort((a, b) => b.count - a.count)
  const tagCounts = new Map<string, number>()
  ranked.forEach(film => film.genre.forEach(tag => tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + film.count)))
  const popular = [...tagCounts].sort((a, b) => b[1] - a[1]).slice(0, 5)
  const points = yearly ? annual : monthly
  const total = points.reduce((sum, point) => sum + point.value, 0)

  return <main className="admin page max-w-[1180px] pt-[94px] pb-28 sm:pt-[110px] lg:pb-16">
    {page !== 'dashboard' && <Link to="dashboard" navigate={navigate} className="mb-3 inline-flex min-h-11 items-center gap-2 rounded-full px-2 text-sm font-medium text-[#dbc8ff]"><Mark name="back" size={17}/> Bảng điều khiển</Link>}
    <header className="relative isolate mb-5 flex min-h-[154px] flex-wrap items-end justify-between gap-4 overflow-hidden rounded-[27px] border border-[#7c55a5]/45 bg-gradient-to-br from-[#211235] via-[#151023] to-[#1b1030] p-5 sm:px-8 sm:py-6">
      <Orbit/>
      <div className="relative">
        <p className="mb-2 flex items-center gap-2 text-sm font-semibold tracking-[.14em] text-[#d5bcff]"><span aria-hidden="true" className="text-base leading-none">✦</span> QUẢN TRỊ NOCTURNE</p>
        <h1 ref={title} tabIndex={-1} className="font-[family-name:var(--serif)] text-[clamp(2.45rem,5vw,3.625rem)] leading-[1.05] font-medium tracking-[-.035em] outline-none">{titles[page]}</h1>
        <p className={`${subtle} mt-2`}>{descriptions[page]}</p>
      </div>
      <span className="relative flex min-h-9 items-center gap-2 rounded-full border border-[#8e66c7]/45 bg-[#120b20] px-3 text-xs font-medium text-[#e1d0ff]"><span className="size-1.5 rounded-full bg-[#bc92ff]"/> Số liệu mô phỏng</span>
    </header>

    {page === 'dashboard' && <div className="grid gap-4 sm:grid-cols-2">
      <section className={card}>
        <div className="flex items-start justify-between gap-3"><h2 className={heading}>Doanh thu</h2><span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#7553a5]/55 bg-[#321c50] text-[#ddc9ff]"><Mark name="coins"/></span></div>
        <p className="mt-1 font-[family-name:var(--serif)] text-[clamp(2rem,4vw,2.9rem)] leading-none font-medium tracking-tight tabular-nums">{money(current)}</p>
        <div className={`mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 ${subtle}`}>
          <span className="rounded-full border border-[#47705e] bg-[#17372f] px-2.5 py-1 text-xs font-semibold text-[#acf5d2]">↗ +{decimal.format(change)}%</span>
          <span>So với tháng trước · {monthly[11].fullLabel}</span>
        </div>
      </section>
      <section className={card}>
        <div className="flex items-start justify-between gap-3"><h2 className={heading}>Tỷ lệ chuyển đổi</h2><span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#7553a5]/55 bg-[#321c50] text-[#ddc9ff]"><Mark name="target"/></span></div>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <p className="font-[family-name:var(--serif)] text-[clamp(2rem,4vw,2.9rem)] leading-none font-medium tracking-tight tabular-nums">{decimal.format(completedPurchases / uniqueSessions * 100)}%</p>
          <p className={subtle}>{count.format(completedPurchases)} giao dịch / {count.format(uniqueSessions)} phiên duy nhất</p>
        </div>
        <p className={`${subtle} mt-3` }>(Số lượt chuyển đổi ÷ Tổng lượt truy cập) × 100%</p>
        <p className="mt-1 text-sm text-[#c2bbd1]">Mỗi giao dịch mua xu hoàn tất tính là một lượt chuyển đổi.</p>
      </section>
      <div className="grid min-w-0 gap-4 sm:col-span-2 lg:grid-cols-[1.28fr_1fr]">
        <section className={`${card} isolate hover:border-[#9b73ef]/60`}>
          <div className="mb-5 flex items-start justify-between gap-3">
            <div><h2 className={heading}>Doanh thu 6 tháng</h2><p className={`${subtle} mt-1`}>{monthly[6].fullLabel} – {monthly[11].fullLabel}</p></div>
            <Link to="income" navigate={navigate} className="admin-card-link grid size-11 shrink-0 place-items-center rounded-full border border-[#7958aa]/55 text-[#ddc9ff]" label="Mở chi tiết doanh thu"><Mark name="open" size={18}/></Link>
          </div>
          <RevenueChart points={monthly.slice(-6)}/>
        </section>
        <Rankings films={ranked} filter={filter} change={setFilter} navigate={navigate} compact/>
      </div>
      <section className={`${card} sm:col-span-2`}>
        <h2 className={heading}>Thể loại phổ biến</h2>
        <p className={`${subtle} mt-1`}>5 thể loại dẫn đầu theo lượt xem tích lũy</p>
        <ol className="mt-5 divide-y divide-white/10">
          {popular.map(([tag, views], index) => <li key={tag} className="grid grid-cols-[24px_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 py-3 sm:grid-cols-[32px_minmax(110px,1fr)_minmax(100px,2.5fr)_115px] sm:gap-x-5">
            <span aria-hidden="true" className="text-sm font-semibold text-[#d2b4ff]">{String(index + 1).padStart(2, '0')}</span>
            <span className="text-sm font-medium">{tag}</span>
            <span aria-hidden="true" className="col-span-2 col-start-2 row-start-2 h-2 overflow-hidden rounded-full bg-[#322644] sm:col-span-1 sm:col-start-3 sm:row-start-1"><span className="block h-full rounded-full bg-gradient-to-r from-[#7642cf] to-[#c19bff]" style={{ width: `${views / popular[0][1] * 100}%` }}/></span>
            <span className={`${subtle} col-start-3 row-start-1 text-right tabular-nums sm:col-start-4`}>{count.format(views)} lượt</span>
          </li>)}
        </ol>
      </section>
    </div>}

    {page === 'mostviewed' && <Rankings films={ranked} filter={filter} change={setFilter} navigate={navigate}/>}

    {page === 'income' && <section className={card}>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-5">
        <div aria-live="polite">
          <h2 className={heading}>Tổng doanh thu</h2>
          <p className="mt-2 font-[family-name:var(--serif)] text-[clamp(2.2rem,5vw,3.4rem)] leading-none font-medium tracking-tight text-[#e5d6ff] tabular-nums">{money(total)}</p>
          <p className={`${subtle} mt-3 flex items-center gap-2`}><Mark name="calendar" size={17}/>{points[0].fullLabel} – {points[points.length - 1].fullLabel}</p>
        </div>
        <div role="group" aria-label="Kỳ doanh thu" className="inline-flex flex-wrap gap-1 rounded-3xl border border-white/10 bg-[#0d0917] p-1">
          {['Theo tháng', 'Theo năm'].map((label, index) => <button key={label} type="button" aria-pressed={yearly === Boolean(index)} className={`${pill} ${yearly === Boolean(index) ? 'bg-[#38215d] text-[#f2eaff]' : 'text-[#c2bbd1] hover:bg-white/10 hover:text-white'}`} onClick={() => setYearly(Boolean(index))}>{label}</button>)}
        </div>
      </div>
      <RevenueChart points={points} expanded/>
    </section>}
  </main>
}
