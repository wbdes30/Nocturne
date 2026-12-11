import { FormEvent, PointerEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Admin, adminPaths, getAdminPage, type AdminPage } from './Admin'
import { FilmPage, Wallet, previewLength } from './Viewing'

type Page = 'home' | 'archive' | 'login' | 'signup' | 'saved' | 'wallet' | 'film' | AdminPage
type Film = { id:number; title:string; image:string; genre:string[]; year:number; runtime:string; views:string; price:string; status:'Một phần'|'Đã full'|'Phim lẻ'; updated:string }

const films: Film[] = [
  {id:1,title:'Mưa Trên Phố Cũ',image:'/assets/nocturne-hero.png',genre:['Chính kịch','Bí ẩn'],year:2025,runtime:'1g 48p',views:'92 N lượt xem',price:'Miễn phí',status:'Phim lẻ',updated:'2 ngày trước'},
  {id:2,title:'Vũ Khúc Trong Sương',image:'https://images.unsplash.com/photo-1508700929628-666bc8bd84ea?auto=format&fit=crop&w=1400&q=85',genre:['Lãng mạn','Chính kịch'],year:2025,runtime:'1g 36p',views:'84 N lượt xem',price:'50 xu',status:'Phim lẻ',updated:'3 ngày trước'},
  {id:3,title:'Bên Kia Vách Núi',image:'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1400&q=85',genre:['Phiêu lưu','Chính kịch'],year:2024,runtime:'2g 02p',views:'77 N lượt xem',price:'40 xu',status:'Phim lẻ',updated:'5 ngày trước'},
  {id:4,title:'Biển Không Ngủ',image:'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=85',genre:['Bí ẩn','Lãng mạn'],year:2025,runtime:'1g 55p',views:'70 N lượt xem',price:'Miễn phí',status:'Phim lẻ',updated:'1 tuần trước'},
  {id:5,title:'Thành Phố Sau Nửa Đêm',image:'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1400&q=85',genre:['Khoa học viễn tưởng','Bí ẩn'],year:2025,runtime:'8 tập',views:'66 N lượt xem',price:'60 xu',status:'Một phần',updated:'1 ngày trước'},
  {id:6,title:'Ánh Trăng Qua Kẽ Lá',image:'https://images.unsplash.com/photo-1473445361085-b9a07f55608b?auto=format&fit=crop&w=1000&q=85',genre:['Lãng mạn'],year:2024,runtime:'12 tập',views:'58 N lượt xem',price:'Miễn phí',status:'Đã full',updated:'2 tuần trước'},
  {id:7,title:'Bóng Kiếm Đơn Côi',image:'https://images.unsplash.com/photo-1518709594023-6eab9bab7b23?auto=format&fit=crop&w=1000&q=85',genre:['Kiếm hiệp'],year:2025,runtime:'10 tập',views:'54 N lượt xem',price:'45 xu',status:'Một phần',updated:'4 ngày trước'},
  {id:8,title:'Dòng Sông Ký Ức',image:'https://images.unsplash.com/photo-1437482078695-73f5ca6c96e2?auto=format&fit=crop&w=1000&q=85',genre:['Tài liệu','Chính kịch'],year:2023,runtime:'1g 22p',views:'48 N lượt xem',price:'Miễn phí',status:'Phim lẻ',updated:'3 tuần trước'},
  {id:9,title:'Đêm Hoa Đăng',image:'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1000&q=85',genre:['Kiếm hiệp','Lãng mạn'],year:2024,runtime:'24 tập',views:'43 N lượt xem',price:'50 xu',status:'Đã full',updated:'1 tháng trước'},
  {id:10,title:'Giấc Mơ Màu Chàm',image:'https://images.unsplash.com/photo-1502784444187-359ac186c5bb?auto=format&fit=crop&w=1000&q=85',genre:['Khoa học viễn tưởng'],year:2025,runtime:'6 tập',views:'39 N lượt xem',price:'55 xu',status:'Một phần',updated:'Hôm qua'},
  {id:11,title:'Người Giữ Mùa Đông',image:'https://images.unsplash.com/photo-1483347756197-71ef80e95f73?auto=format&fit=crop&w=1000&q=85',genre:['Chính kịch'],year:2024,runtime:'1g 44p',views:'35 N lượt xem',price:'Miễn phí',status:'Phim lẻ',updated:'2 tháng trước'},
  {id:12,title:'Trăng Rơi Đáy Hồ',image:'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=1000&q=85',genre:['Kiếm hiệp','Bí ẩn'],year:2023,runtime:'18 tập',views:'31 N lượt xem',price:'35 xu',status:'Đã full',updated:'3 tháng trước'},
]
const hero = films.slice(0,5)
const genres=['Bí ẩn','Chính kịch','Khoa học viễn tưởng','Kiếm hiệp','Lãng mạn','Phiêu lưu','Tài liệu']
const paths={search:<><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,home:<><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/></>,grid:<><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></>,bookmark:<path d="M6 4.5A2.5 2.5 0 0 1 8.5 2h7A2.5 2.5 0 0 1 18 4.5V22l-6-4-6 4Z"/>,eye:<><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/></>,arrow:<><path d="M19 12H5"/><path d="m12 19-7-7 7-7"/></>}
type IconName=keyof typeof paths
const Icon=({name,size=20}:{name:IconName,size?:number})=><svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
let jump:(p:Page)=>void=()=>{}
let openFilm:(id:number)=>void=()=>{}
const Logo=()=> <button className="brand" onClick={()=>jump('home')} aria-label="Về trang chủ"><img src="/assets/nocturne-logo.png" alt=""/><span>Nocturne</span></button>

function Header({page,user,balance,setPage,logout}:{page:Page;user:string|null;balance:number;setPage:(p:Page)=>void;logout:()=>void}){
 const [scroll,setScroll]=useState(false),[menu,setMenu]=useState(false)
 const avatar=useRef<HTMLButtonElement>(null)
 useEffect(()=>{const f=()=>setScroll(scrollY>32);addEventListener('scroll',f);return()=>removeEventListener('scroll',f)},[])
 const go=(p:Page)=>{setPage(p);setMenu(false)}
 return <><header className={`topbar glass ${scroll?'scrolled':''}`}><Logo/><nav>{[['Trang chủ','home'],['Kho phim','archive'],['Phim đã lưu','saved']].map(([l,p])=><button key={p} className={page===p?'active':''} onClick={()=>go(p as Page)}>{l}</button>)}</nav><div className="nav-actions"><button className="icon" aria-label="Tìm kiếm"><Icon name="search"/></button>{!user?<button className="primary" onClick={()=>go('login')}>Đăng nhập</button>:<div className="avatar-wrap" onKeyDown={e=>{if(e.key==='Escape'&&menu){setMenu(false);avatar.current?.focus()}}}><button ref={avatar} className="avatar" aria-label="Tài khoản" aria-expanded={menu} aria-controls={menu?'account-actions':undefined} onClick={()=>setMenu(!menu)}>{user[0].toUpperCase()}</button>{menu&&<div className="account glass" id="account-actions"><b>{user}</b><span>{balance} xu</span><button onClick={()=>go('wallet')}>Ví xu</button>{user==='hub-owner'&&<button onClick={()=>go('dashboard')}>Bảng điều khiển</button>}<button onClick={()=>{setMenu(false);logout()}}>Đăng xuất</button></div>}</div>}</div></header><nav className="tabs glass">{[['home','home','Trang chủ'],['archive','grid','Kho phim'],['saved','bookmark','Đã lưu'],['search','search','Tìm kiếm']].map(([p,i,l])=><button key={p} className={page===p?'active':''} onClick={()=>p!=='search'&&go(p as Page)}><Icon name={i as IconName}/><span>{l}</span></button>)}</nav></>
}

function Carousel({save,saved}:{save:(id:number)=>void;saved:Set<number>}){
 const [active,setActive]=useState(0),[pause,setPause]=useState(false); const start=useRef<number|null>(null)
 const move=(n=1)=>setActive(x=>(x+n+5)%5)
 useEffect(()=>{if(pause)return;const t=setInterval(()=>move(),6000);return()=>clearInterval(t)},[active,pause])
 useEffect(()=>{const f=(e:KeyboardEvent)=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move()};addEventListener('keydown',f);return()=>removeEventListener('keydown',f)},[])
 const down=(e:PointerEvent)=>{if((e.target as Element).closest('button'))return;start.current=e.clientX;e.currentTarget.setPointerCapture(e.pointerId)}
 const up=(e:PointerEvent)=>{if(start.current!==null&&Math.abs(e.clientX-start.current)>45)move(e.clientX<start.current?1:-1);start.current=null}
 return <section className="hero" onMouseEnter={()=>setPause(true)} onMouseLeave={()=>setPause(false)}><div className="backdrop" style={{backgroundImage:`url("${hero[active].image}")`}}/><div className="section-title"><h2>Phim mới</h2><i>Chọn lọc tuần này</i></div><div className="carousel" onPointerDown={down} onPointerUp={up}><button className="car-arrow prev" onClick={()=>move(-1)} aria-label="Phim trước"><Icon name="arrow"/></button>{hero.map((f,i)=>{let d=i-active;if(d>2)d-=5;if(d< -2)d+=5;return <article key={f.id} className={`hero-card ${d===0?'active':''}`} style={{'--d':d} as React.CSSProperties} inert={d!==0}><img src={f.image} alt={`Cảnh phim ${f.title}`} draggable="false"/><b className="new">MỚI</b><span className="updated">Cập nhật {f.updated}</span><div className="hero-info glass"><small>{f.genre[0]} · {f.year} · {f.runtime}</small><h3>{f.title}</h3><div><button className="primary" onClick={()=>openFilm(f.id)}>▶ Xem ngay</button><button className={`save ${saved.has(f.id)?'done':''}`} onClick={()=>save(f.id)}>{saved.has(f.id)?'✓ Đã lưu':'+ Lưu phim'}</button></div></div></article>})}<button className="car-arrow next" onClick={()=>move()} aria-label="Phim sau"><Icon name="arrow"/></button></div><div className="dots">{hero.map((f,i)=><button key={f.id} onClick={()=>setActive(i)} aria-label={`Chọn ${f.title}`} className={i===active?'active':''}><i/></button>)}</div></section>
}

function Card({f,save,saved}:{f:Film;save:(id:number)=>void;saved:boolean}){return <article className="film-card"><div className="poster"><img src={f.image} alt={`Áp phích ${f.title}`} loading="lazy"/><button className="film-hit" aria-label={`Xem ${f.title}`} onClick={()=>openFilm(f.id)}/><span className="price">{f.price}</span><button className={`quick ${saved?'done':''}`} onClick={()=>save(f.id)}>{saved?'✓ Đã lưu':'+ Lưu phim'}</button></div><div className="meta"><span>{f.genre[0]}</span><span>{f.status}</span></div><h3>{f.title}</h3><p>{f.year} · {f.runtime}</p></article>}
function Row({title,list,save,saved}:{title:string;list:Film[];save:(id:number)=>void;saved:Set<number>}){return <section className="row page"><div className="row-head"><h2>{title}</h2><button>Xem tất cả ›</button></div><div className="film-scroll">{list.map(f=><Card key={f.id} f={f} save={save} saved={saved.has(f.id)}/>)}</div></section>}

function Ranking(){return <section className="ranking page"><div className="ranking-head"><div><p>25.05 — 31.05</p><h2>Top 5 tuần này</h2></div><span>Cập nhật mỗi ngày</span></div><div className="rank-grid">{hero.map((f,i)=><article key={f.id}><div><img src={f.image} alt={`Hạng ${i+1}: ${f.title}`}/><b className={`rank-number ${i===0?'first':''}`} aria-hidden="true">{i+1}</b><span>{['▲3','MỚI','▼1','▲2','MỚI'][i]}</span><button className="film-hit" aria-label={`Xem ${f.title}`} onClick={()=>openFilm(f.id)}/></div><h3>{f.title}</h3><p>{f.views}</p></article>)}</div></section>}
function Continue({progress}:{progress:Record<number,number>}){
 const list=films.filter(f=>progress[f.id]>0&&progress[f.id]<previewLength)
 if(!list.length)return null
 return <section className="row page"><div className="row-head"><h2>Xem tiếp</h2></div><div className="continue">{list.map(f=><article key={f.id}><div><img src={f.image} alt=""/><i><b style={{width:`${progress[f.id]/previewLength*100}%`}}/></i><button className="film-hit" aria-label={`Xem tiếp ${f.title}`} onClick={()=>openFilm(f.id)}/></div><h3>{f.title}</h3><span>Còn {Math.ceil((previewLength-progress[f.id])/60)} phút</span></article>)}</div></section>
}
function Feedback({signed}:{signed:boolean}){
 const [error,setError]=useState('')
 const [sent,setSent]=useState<{email:string;topic:string;message:string}|null>(null)
 const submit=(e:FormEvent<HTMLFormElement>)=>{
  e.preventDefault()
  const data=new FormData(e.currentTarget)
  const email=String(data.get('email')??'').trim()
  const topic=String(data.get('topic')??'')
  const message=String(data.get('message')??'').trim()
  if(!message)return setError('Vui lòng điền lời nhắn.')
  if(email&&(e.currentTarget.elements.namedItem('email') as HTMLInputElement).validity.typeMismatch)return setError('Email chưa đúng định dạng.')
  setSent({email,topic,message})
 }
 return <footer className="feedback page">
  <div><small>GÓP Ý ẨN DANH HOẶC CÓ TÊN</small><h2>Hòm thư <em>góp ý</em></h2><p>Mỗi lời nhắn giúp chúng tôi chăm chút hơn cho một rạp phim không bỏ ai lại giữa chừng.</p></div>
  <div className="feedback-box glass">
   {sent?<section className="success" role="status"><b aria-hidden="true">✓</b><h3>Đã gửi. Cảm ơn bạn.</h3><p>Lời nhắn chỉ được ghi nhận trong phiên dùng thử này.</p></section>:<form onSubmit={submit} noValidate>
    <label>Email (không bắt buộc)<input name="email" type="email" autoComplete="email" defaultValue={signed?'owl00012@thu.vn':''} placeholder="ban@email.vn"/></label>
    <label>Chủ đề<select name="topic" defaultValue=""><option value="" disabled>Chọn chủ đề</option><option value="improvement">Góp ý cải thiện</option><option value="film-request">Order phim (gắn link p1 nếu có bạn nhé)</option></select></label>
    <label>Lời nhắn<textarea name="message" required placeholder="Điều bạn muốn chia sẻ…"/></label>
    {error&&<p className="error" role="alert">{error}</p>}
    <button className="primary">Gửi góp ý</button>
   </form>}
  </div>
  <div className="footer-base"><Logo/><p>Phim được dịch trọn vẹn, cho người xem trọn lòng.</p><span>© 2025 Nocturne</span></div>
 </footer>
}

function Home({signed,save,saved,progress}:{signed:boolean;save:(id:number)=>void;saved:Set<number>;progress:Record<number,number>}){return <main><section className="intro page"><p>RẠP PHIM CỦA NHỮNG CÂU CHUYỆN TRỌN VẸN</p><h1>Dịch phim có trách nhiệm.<br/><em>Không để khán giả</em> xem phim nửa chừng.</h1><div className="offer glass"><b>✦</b><div><strong>Thành viên mới nhận 30 xu</strong><span>Dùng để mở phim có phí.</span></div><button onClick={()=>jump('signup')}>Đăng ký ngay ›</button></div></section><Carousel save={save} saved={saved}/>{signed&&<Continue progress={progress}/>}<Ranking/><div className="rows"><Row title="Xu hướng" list={films.slice(0,6)} save={save} saved={saved}/><Row title="Kiếm hiệp" list={films.filter(f=>f.genre.includes('Kiếm hiệp'))} save={save} saved={saved}/><Row title="Lãng mạn" list={films.filter(f=>f.genre.includes('Lãng mạn'))} save={save} saved={saved}/><Row title="Series" list={films.filter(f=>f.status!=='Phim lẻ')} save={save} saved={saved}/><Row title="Đã full" list={films.filter(f=>f.status==='Đã full')} save={save} saved={saved}/></div><Feedback signed={signed}/></main>}

function Archive({save,saved,onlySaved=false}:{save:(id:number)=>void;saved:Set<number>;onlySaved?:boolean}){const [tags,setTags]=useState<string[]>([]);const shown=useMemo(()=>films.filter(f=>(!onlySaved||saved.has(f.id))&&(!tags.length||f.genre.some(g=>tags.includes(g)))).sort((a,b)=>a.title.localeCompare(b.title,'vi')),[tags,saved,onlySaved]);const toggle=(g:string)=>setTags(t=>t.includes(g)?t.filter(x=>x!==g):[...t,g]);return <main className="archive page"><div className="archive-title"><p>{onlySaved?'DÀNH RIÊNG CHO BẠN':'TÌM MỘT BỘ PHIM CHO ĐÊM NAY'}</p><h1>{onlySaved?<>Phim đã <em>lưu</em></>:<>Kho <em>phim</em></>}</h1><span>{shown.length} phim</span></div>{!onlySaved&&<div className="tags">{genres.map(g=><button key={g} className={tags.includes(g)?'active':''} onClick={()=>toggle(g)}>{g}</button>)}</div>}{shown.length?<div className="archive-grid">{shown.map(f=><Card key={f.id} f={f} save={save} saved={saved.has(f.id)}/>)}</div>:<div className="empty"><Icon name="bookmark" size={38}/><h2>{onlySaved?'Chưa có phim nào được lưu.':'Chưa có phim trong thể loại này.'}</h2>{onlySaved&&<button className="primary" onClick={()=>jump('archive')}>Khám phá kho phim</button>}</div>}</main>}

type Account = { email:string; user:string; password:string; code:string }
const demoAccounts:Account[]=[
 {email:'nguoi-xem@nocturne.example',user:'owl#00001',password:'Nocturne123!',code:'123456'},
 {email:'hub-owner@nocturne.example',user:'hub-owner',password:'Nocturne123!',code:'123456'},
]

function Auth({mode,accounts,write,success,setPage}:{mode:'login'|'signup';accounts:Account[];write:(account:Account)=>void;success:(user:string)=>void;setPage:(p:Page)=>void}){
 const [show,setShow]=useState(false),[error,setError]=useState(''),[created,setCreated]=useState<Account|null>(null)
 const [reset,setReset]=useState(false),[notice,setNotice]=useState('')
 const [email,setEmail]=useState(''),[password,setPassword]=useState('')
 const submit=(e:FormEvent<HTMLFormElement>)=>{
  e.preventDefault()
  const address=email.trim().toLowerCase()
  if(!/^[^\s@]+@[^\s@]+$/.test(address))return setError('Vui lòng nhập email hợp lệ.')
  if(password.trim().length<8)return setError('Mật khẩu cần ít nhất 8 ký tự.')
  const current=accounts.find(a=>a.email===address)
  const data=new FormData(e.currentTarget)
  if(reset){
   if(!current||current.code!==String(data.get('code')).trim())return setError('Email hoặc mã khôi phục không đúng.')
   write({...current,password});setReset(false);setShow(false);setPassword('');setError('');setNotice('Đã đổi mật khẩu. Hãy đăng nhập lại.')
  } else if(mode==='signup'){
   if(!String(data.get('name')).trim())return setError('Vui lòng nhập tên của bạn.')
   if(current)return setError('Email này đã có tài khoản.')
   const account={email:address,password,user:`owl#${String(accounts.length).padStart(5,'0')}`,code:String(100000+crypto.getRandomValues(new Uint32Array(1))[0]%900000)}
   write(account);setCreated(account)
  } else {
   if(!current||current.password!==password)return setError('Email hoặc mật khẩu không đúng.')
   success(current.user)
  }
 }
 if(created)return <main className="created"><div className="glass"><img src="/assets/nocturne-logo.png" alt=""/><p>TÀI KHOẢN ĐÃ SẴN SÀNG</p><h1>Tên của bạn:<br/><em>{created.user}</em></h1><span>Mã khôi phục trong phiên: <strong>{created.code}</strong>. Hãy ghi lại mã này.</span><button className="primary" onClick={()=>success(created.user)}>Bắt đầu xem phim</button></div></main>
 return <main className="auth page">
  <section className="auth-form auth-demo glass">
   <button className="back" onClick={()=>setPage('home')}><Icon name="arrow"/> Trang chủ</button>
   <p>{reset?'KHÔI PHỤC TÀI KHOẢN':mode==='login'?'CHÀO MỪNG TRỞ LẠI':'GIA NHẬP RẠP PHIM'}</p>
   <h1>{reset?<>Quên <em>mật khẩu</em></>:mode==='login'?<>Đăng <em>nhập</em></>:<>Đăng <em>ký</em></>}</h1>
   <span>{reset?'Nhập mã khôi phục. Tài khoản mẫu dùng mã 123456. Không có email nào được gửi.':mode==='login'?'Tiếp tục những câu chuyện còn dang dở.':'Nhận 30 xu khi đăng ký tài khoản dùng thử.'}</span>
   <form onSubmit={submit} noValidate>
    {mode==='signup'&&<label>Tên<input name="name" autoComplete="name" placeholder="Tên của bạn"/></label>}
    <label>Email<input name="email" type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} placeholder="ban@email.vn"/></label>
    {reset&&<label>Mã khôi phục<input name="code" inputMode="numeric" maxLength={6}/></label>}
    <label htmlFor="auth-password">{reset?'Mật khẩu mới':'Mật khẩu'}</label>
    <div className="password"><input id="auth-password" autoComplete={reset||mode==='signup'?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} type={show?'text':'password'} placeholder="Ít nhất 8 ký tự"/><button type="button" onClick={()=>setShow(!show)} aria-label={show?'Ẩn mật khẩu':'Hiện mật khẩu'}><Icon name="eye"/></button></div>
    {error&&<p className="error" role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}
    <button className="primary">{reset?'Đặt lại mật khẩu':mode==='login'?'Đăng nhập':'Tạo tài khoản'}</button>
   </form>
   {mode==='login'&&<button className="demo-link" onClick={()=>{setReset(!reset);setError('');setNotice('');setPassword('')}}>{reset?'← Quay lại đăng nhập':'Quên mật khẩu'}</button>}
   {!reset&&mode==='login'&&<div className="demo-picks"><p>Tài khoản dùng thử</p><button className="save" onClick={()=>success(demoAccounts[0].user)}>Vào vai người xem</button><button className="save" onClick={()=>success(demoAccounts[1].user)}>Vào vai quản trị</button></div>}
   {!reset&&<div className="switch">{mode==='login'?'Chưa có tài khoản?':'Đã có tài khoản?'} <button onClick={()=>setPage(mode==='login'?'signup':'login')}>{mode==='login'?'Đăng ký':'Đăng nhập'}</button></div>}
  </section>
  <section className="collage"><div>{[films[6],films[1],films[2]].map((f,i)=><img key={f.id} src={f.image} alt={`Áp phích ${f.title}`} style={{'--i':i} as React.CSSProperties}/>)}</div><blockquote>“Mỗi bộ phim đều xứng đáng<br/>được kể đến <em>tận cùng.</em>”</blockquote></section>
 </main>
}

type ViewingState={balance:number;unlocked:number[];progress:Record<number,number>}
const emptyViewing:ViewingState={balance:0,unlocked:[],progress:{}}
const initialViewing:Record<string,ViewingState>={'owl#00001':{balance:30,unlocked:[],progress:{1:60}}}

const isAdminPage=(page:Page):page is AdminPage=>Object.prototype.hasOwnProperty.call(adminPaths,page)

export default function App(){
 const [selectedPage,setPageState]=useState<Page>(()=>getAdminPage(location.pathname)??'home')
 const [user,setUser]=useState<string|null>(null),[saved,setSaved]=useState<Set<number>>(new Set())
 const [accounts,setAccounts]=useState(demoAccounts)
 const [ledger,setLedger]=useState<Record<string,ViewingState>>(initialViewing)
 const [filmId,setFilmId]=useState(1)
 const pendingLogin=useRef(false),pendingWallet=useRef(false)
 const owner=user==='hub-owner',signed=!!user
 const key=user??'guest'
 const viewing=ledger[key]??emptyViewing
 const film=films.find(f=>f.id===filmId)??films[0]
 const cost=parseInt(film.price,10)||0
 const remember=useCallback((n:number)=>setLedger(l=>({...l,[key]:{...(l[key]??emptyViewing),progress:{...l[key]?.progress,[filmId]:n}}})),[key,filmId])
 const page=isAdminPage(selectedPage)&&!owner?'home':selectedPage
 useEffect(()=>{
  const sync=()=>{
   const route=getAdminPage(location.pathname)
   if(route&&!owner)history.replaceState(null,'','/')
   setPageState(route&&owner?route:'home')
  }
  if(!owner&&getAdminPage(location.pathname))sync()
  addEventListener('popstate',sync)
  return()=>removeEventListener('popstate',sync)
 },[owner])
 const setPage=(p:Page)=>{
  if(isAdminPage(p)&&!owner)return
  if(p!=='wallet')pendingWallet.current=false
  if(p!=='login'&&p!=='signup')pendingLogin.current=false
  const path=isAdminPage(p)?adminPaths[p]:'/'
  if(location.pathname!==path)history.pushState(null,'',path)
  setPageState(p)
  scrollTo(0,0)
 }
 jump=setPage
 openFilm=id=>{setFilmId(id);setPage('film')}
 const save=(id:number)=>{if(!signed)return setPage('login');setSaved(s=>{const n=new Set(s);n.has(id)?n.delete(id):n.add(id);return n})}
 const success=(username:string)=>{setUser(username);setPage(pendingLogin.current?'film':'home')}
 const writeAccount=(account:Account)=>{
  setAccounts(list=>list.some(a=>a.email===account.email)?list.map(a=>a.email===account.email?account:a):[...list,account])
   setLedger(l=>l[account.user]?l:{...l,[account.user]:{...emptyViewing,balance:30}})
 }
 const credit=(coins:number)=>{if(user)setLedger(l=>({...l,[user]:{...(l[user]??emptyViewing),balance:(l[user]?.balance??0)+coins}}))}
 const unlock=()=>{if(user&&!owner&&cost>0)setLedger(l=>{const v=l[user]??emptyViewing;return v.balance<cost||v.unlocked.includes(film.id)?l:{...l,[user]:{...v,balance:v.balance-cost,unlocked:[...v.unlocked,film.id]}}})}
 return <div className="app"><div className="grain"/><Header page={page} user={user} balance={viewing.balance} setPage={setPage} logout={()=>{setUser(null);setSaved(new Set());setPage('home')}}/>
  {page==='home'&&<Home signed={signed} save={save} saved={saved} progress={viewing.progress}/>}
  {page==='archive'&&<Archive save={save} saved={saved}/>}
  {page==='saved'&&<Archive save={save} saved={saved} onlySaved/>}
  {(page==='login'||page==='signup')&&<Auth key={page} mode={page} accounts={accounts} write={writeAccount} success={success} setPage={setPage}/>}
  {page==='wallet'&&signed&&<Wallet balance={viewing.balance} credit={credit} returning={pendingWallet.current} back={()=>setPage(pendingWallet.current?'film':'home')}/>}
  {page==='film'&&<FilmPage key={`${key}:${filmId}`} film={film} access={!cost||owner||viewing.unlocked.includes(film.id)} signed={signed} owner={owner} balance={viewing.balance} progress={viewing.progress[film.id]??0} remember={remember} unlock={unlock} topUp={()=>{pendingWallet.current=true;setPage('wallet')}} login={()=>{pendingLogin.current=true;setPage('login')}} back={()=>setPage('archive')}/>}
  {owner&&isAdminPage(page)&&<Admin page={page} films={films} navigate={setPage}/>}
 </div>
}
