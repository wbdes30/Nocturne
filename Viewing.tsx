import { useEffect, useRef, useState } from "react";
import { formatCustomPrice, isValidCoinAmount } from "./wallet-pricing.mjs";

type WalletPack = { coins: number; total: string; label: string };

const packages: WalletPack[] = [
  { coins: 50, total: "49.000đ", label: "Một đêm xả hơi" },
  { coins: 100, total: "95.000đ", label: "Cuối tuần thư giãn" },
  { coins: 200, total: "185.000đ", label: "Ghiền phim" },
];

export function Wallet({
  balance,
  credit,
  back,
  returning,
}: {
  balance: number;
  credit: (coins: number) => void;
  back: () => void;
  returning: boolean;
}) {
  const [pack, setPack] = useState<WalletPack>(packages[0]);
  const [customCoins, setCustomCoins] = useState("100");
  const [result, setResult] = useState<"ready" | "error" | "success">("ready");
  const [fail, setFail] = useState(false);
  const sheet = useRef<HTMLDialogElement>(null);
  return (
    <main className="page flow-page">
      <button className="back" onClick={back}>
        ← {returning ? "Quay lại phim" : "Trang chủ"}
      </button>
      <section className="glass wallet-hero">
        <div>
          <p className="flow-kicker">NOCTURNE · TÀI KHOẢN</p>
          <h1>
            Ví <em>xu</em>
          </h1>
          <p>Dùng xu để mở khoá những bộ phim có phí.</p>
        </div>
        <div className="wallet-balance">
          <Coin />
          <div>
            <p>Số dư hiện tại</p>
            <strong aria-live="polite">{balance} xu</strong>
          </div>
        </div>
      </section>
      <h2 className="flow-section-title">Chọn gói xu</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {packages.map((p) => (
          <article key={p.coins} className="glass wallet-pack">
            <Coin />
            <p>{p.label}</p>
            <h3>{p.coins} xu</h3>
            <button
              className="primary"
              onClick={() => {
                setPack(p);
                setResult("ready");
                setFail(false);
                sheet.current?.showModal();
              }}
            >
              Chọn gói · {p.total}
            </button>
          </article>
        ))}
      </div>
      <section className="glass wallet-custom" aria-labelledby="custom-coins-title">
        <div>
          <p className="flow-kicker">LINH HOẠT THEO NHU CẦU</p>
          <h3 id="custom-coins-title">Tự chọn số xu muốn nạp</h3>
          <p>Giá nạp tùy chọn: 950đ cho mỗi xu.</p>
        </div>
        <label htmlFor="custom-coins">Số lượng xu</label>
        <div className="wallet-custom-input">
          <input
            id="custom-coins"
            type="number"
            min="1"
            max="10000"
            step="1"
            inputMode="numeric"
            value={customCoins}
            onChange={(event) => setCustomCoins(event.target.value)}
            aria-describedby="custom-coins-price custom-coins-limit"
          />
          <span>xu</span>
        </div>
        <p id="custom-coins-price" className="wallet-custom-price">
          Thành tiền: {isValidCoinAmount(Number(customCoins)) ? formatCustomPrice(Number(customCoins)) : "—"}
        </p>
        <p id="custom-coins-limit" className="wallet-custom-limit">Nhập từ 1 đến 10.000 xu.</p>
        <button
          className="primary"
          disabled={!isValidCoinAmount(Number(customCoins))}
          onClick={() => {
            const coins = Number(customCoins);
            setPack({ coins, total: formatCustomPrice(coins), label: "Nạp theo số lượng tùy chọn" });
            setResult("ready");
            setFail(false);
            sheet.current?.showModal();
          }}
        >
          Nạp {isValidCoinAmount(Number(customCoins)) ? `${Number(customCoins).toLocaleString("vi-VN")} xu` : "xu"}
        </button>
      </section>
      <p className="flow-note">Đây là thanh toán mô phỏng. Bạn sẽ không bị trừ tiền thật.</p>
      <dialog ref={sheet} className="glass checkout" aria-labelledby="checkout-title">
        <div className="flex items-center justify-between gap-4">
          <p className="flow-kicker">GIAO DỊCH MÔ PHỎNG</p>
          <button className="save" aria-label="Đóng" onClick={() => sheet.current?.close()}>
            ×
          </button>
        </div>
        {result === "success" ? (
          <div role="status">
            <h2 id="checkout-title">Nạp xu thành công</h2>
            <p>
              Đã cộng {pack.coins} xu. Số dư mới: <strong>{balance} xu</strong>.
            </p>
            <button
              className="primary mt-6"
              onClick={() => {
                sheet.current?.close();
                if (returning) back();
              }}
            >
              {returning ? "Quay lại phim" : "Xong"}
            </button>
          </div>
        ) : (
          <>
            <h2 id="checkout-title">Xác nhận thanh toán</h2>
            <dl>
              <div>
                <dt>Gói xu</dt>
                <dd>{pack.coins} xu</dd>
              </div>
              <div>
                <dt>Tổng thanh toán (VND)</dt>
                <dd>{pack.total}</dd>
              </div>
            </dl>
            <label className="checkout-test">
              <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} />{" "}
              Thử tình huống thanh toán lỗi
            </label>
            {result === "error" && (
              <p role="alert" className="text-red-300">
                Thanh toán chưa hoàn tất.
              </p>
            )}
            <button
              className="primary mt-4 w-full"
              onClick={() => {
                if (fail) {
                  setFail(false);
                  setResult("error");
                  return;
                }
                credit(pack.coins);
                setResult("success");
              }}
            >
              {result === "error" ? "Thử lại" : "Thanh toán"}
            </button>
          </>
        )}
      </dialog>
    </main>
  );
}

function Coin() {
  return (
    <span className="coin-mark" aria-hidden="true">
      ✦
    </span>
  );
}
const clock = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
export const previewLength = 240;
export function FilmPage({
  film,
  access,
  signed,
  owner,
  balance,
  progress,
  remember,
  unlock,
  topUp,
  login,
  back,
}: {
  film: {
    title: string;
    image: string;
    price: string;
    genre: string[];
    year: number;
    runtime: string;
  };
  access: boolean;
  signed: boolean;
  owner: boolean;
  balance: number;
  progress: number;
  remember: (n: number) => void;
  unlock: () => void;
  topUp: () => void;
  login: () => void;
  back: () => void;
}) {
  const [time, setTime] = useState(progress >= previewLength ? 0 : progress);
  const [playing, setPlaying] = useState(true);
  const [missing, setMissing] = useState(false);
  const cost = parseInt(film.price, 10) || 0;
  useEffect(() => {
    if (!access || !playing || time >= previewLength) return;
    const timer = window.setTimeout(() => {
      setTime(time + 1);
      remember(time + 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [access, playing, time, remember]);
  const seek = (n: number) => {
    setTime(n);
    remember(n);
  };
  return (
    <main className="page flow-page viewing">
      <button className="back" onClick={back}>
        ← Kho phim
      </button>
      <div className="view-title">
        <div>
          <p className="flow-kicker">
            {film.genre.join(" · ")} · {film.year} · {film.runtime}
          </p>
          <h1>{film.title}</h1>
        </div>
        <span className="save inline-flex items-center">
          {cost && access ? (owner ? "Quyền quản trị" : "Đã mở khoá") : film.price}
        </span>
      </div>
      <section className="glass view-frame" aria-label="Trình phát phim">
        <div className={`view-screen ${access ? "" : "locked"}`}>
          {!missing ? (
            <img
              className={access && playing && time < previewLength ? "moving" : ""}
              src={film.image}
              alt={`Cảnh phim ${film.title}`}
              onError={() => setMissing(true)}
            />
          ) : (
            <span className="screen-fallback">Không tải được cảnh phim.</span>
          )}
          {!access && (
            <span className="screen-lock" aria-hidden="true">
              <svg
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <rect x="5" y="10" width="14" height="11" rx="3" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3" />
              </svg>
            </span>
          )}
          {access && <span className="preview-chip">BẢN CHIẾU MÔ PHỎNG</span>}
        </div>
        {access ? (
          <div className="view-controls">
            <button
              className="save"
              onClick={() => {
                if (time >= previewLength) {
                  seek(0);
                  setPlaying(true);
                } else setPlaying(!playing);
              }}
            >
              {playing && time < previewLength ? "Tạm dừng" : "Phát"}
            </button>
            <input
              aria-label="Tiến độ xem"
              type="range"
              min="0"
              max={previewLength}
              value={time}
              onChange={(e) => seek(Number(e.target.value))}
            />
            <span>
              {clock(time)} / {clock(previewLength)}
            </span>
          </div>
        ) : (
          <div className="lock-panel">
            <div>
              <h2>Mở khoá phim · {film.price}</h2>
              <p>
                {!signed
                  ? "Đăng nhập để dùng xu mở khoá phim."
                  : balance >= cost
                    ? `Số dư: ${balance} xu. Phim chỉ cần mở khoá một lần.`
                    : `Số dư: ${balance} xu. Bạn cần thêm ${cost - balance} xu.`}
              </p>
            </div>
            <button
              className="primary"
              onClick={!signed ? login : balance >= cost ? unlock : topUp}
            >
              {!signed ? "Đăng nhập" : balance >= cost ? "Mở khoá" : "Nạp xu"}
            </button>
          </div>
        )}
      </section>
      {access && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="flow-note">Khung hình và tiến độ minh hoạ; không phát phim đầy đủ.</p>
          <button
            className="save"
            onClick={() => {
              seek(0);
              setPlaying(true);
            }}
          >
            ↺ Xem lại từ đầu
          </button>
        </div>
      )}
    </main>
  );
}
