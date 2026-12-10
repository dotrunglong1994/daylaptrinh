"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getGame } from "@/lib/games";
import { itemKey, loadPrinter, makeItems, PRINTABLE, wrongItems, type PrintItem } from "@/lib/worksheet";

const PER_SKILL = 5;
const MAX_SKILLS = 6;

/** Một màn cần ôn: id game, màn (từ 0), tên màn, các câu đã làm sai */
export type WorksheetSkill = { g: string; l: number; name: string; recent: string[] };

/** wrong: câu bé đã sai (có thể kèm hình, đáp án); items: câu luyện thêm */
type Sheet = { skill: WorksheetSkill; wrong: PrintItem[]; items: PrintItem[] };

/**
 * Phiếu bài tập in ra giấy: mỗi màn hay sai có các câu đã sai và 5 câu tương tự (printRound của game), đáp án ở trang cuối.
 * Dùng cho phiếu của một bé (Góc phụ huynh) và phiếu cả lớp (trang giáo viên).
 */
export default function Worksheet(props: {
  skills: WorksheetSkill[];
  back: { href: string; label: string };
  head: React.ReactNode;
  intro: string;
  empty: string;
  wrongTitle: string;
  answersTitle: string;
  /** Chữ thay cho "bé" trong lời nhắc chơi lại trên máy */
  who: string;
}) {
  const [round, setRound] = useState(0);
  const [sheets, setSheets] = useState<{ key: string; list: Sheet[] } | null>(null);

  const weak = props.skills.filter((s) => getGame(s.g));
  const printable = weak.filter((s) => PRINTABLE.has(s.g)).slice(0, MAX_SKILLS);
  const others = weak.filter((s) => !PRINTABLE.has(s.g)).slice(0, 8);
  const key = `${round}|${printable.map((s) => `${s.g}#${s.l}`).join(",")}`;

  useEffect(() => {
    if (!printable.length) return;
    let alive = true;
    Promise.all(
      printable.map(async (skill) => {
        const printer = await loadPrinter(skill.g);
        const wrong = wrongItems(printer, skill.l, skill.recent);
        // Câu luyện thêm không lặp lại câu bé đã sai (so cả lời hỏi gốc lẫn câu in lại kèm hình)
        const skip = [...skill.recent, ...wrong.map(itemKey)];
        return { skill, wrong, items: printer ? makeItems(printer.round, skill.l, PER_SKILL, skip) : [] };
      }),
    ).then((list) => {
      if (alive) setSheets({ key, list });
    });
    return () => {
      alive = false;
    };
    // key gom đủ màn cần in và lần bấm "Đổi câu khác"
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const ready = sheets?.key === key ? sheets.list : null;
  let n = 0;

  return (
    <div className="page worksheet">
      <div className="no-print ws-bar">
        <Link href={props.back.href} className="btn ghost small">
          ← {props.back.label}
        </Link>
        {printable.length > 0 && (
          <>
            <button className="btn ghost small" onClick={() => setRound((r) => r + 1)}>
              🔄 Đổi câu khác
            </button>
            <button className="btn primary small" onClick={() => window.print()} disabled={!ready}>
              🖨️ In phiếu
            </button>
          </>
        )}
      </div>

      <header className="ws-head">
        <h1>📝 Phiếu bài tập</h1>
        {props.head}
        <p className="muted">{props.intro}</p>
      </header>

      {weak.length === 0 && <p className="card muted">{props.empty}</p>}
      {printable.length === 0 && weak.length > 0 && (
        <p className="card muted">
          Những màn {props.who} hay sai đều cần hình vẽ hoặc thao tác trên máy, chưa in ra giấy được. Hãy chơi lại các màn bên dưới nhé.
        </p>
      )}
      {printable.length > 0 && !ready && <p className="muted no-print">Đang soạn phiếu…</p>}

      {ready?.map(({ skill, wrong, items }) => {
        const game = getGame(skill.g)!;
        return (
          <section key={`${skill.g}#${skill.l}`} className="ws-part">
            <h2>
              {game.emoji} {skill.name} <small>· {game.title}</small>
            </h2>
            {wrong.length > 0 && (
              <>
                <h3>{props.wrongTitle}</h3>
                <ol className="ws-list" start={n + 1}>
                  {wrong.map((it) => {
                    n++;
                    return (
                      <li key={it.q}>
                        {it.q}
                        {it.pic && <span className="ws-pic" dangerouslySetInnerHTML={{ __html: it.pic }} />}
                        <span className="ws-line" />
                      </li>
                    );
                  })}
                </ol>
              </>
            )}
            {items.length > 0 && (
              <>
                <h3>Câu luyện thêm:</h3>
                <ol className="ws-list" start={n + 1}>
                  {items.map((it) => {
                    n++;
                    return (
                      <li key={itemKey(it)}>
                        {it.q}
                        {/* Hình SVG do game.js của chính website sinh ra (cùng nguồn, như printRound) */}
                        {it.pic && <span className="ws-pic" dangerouslySetInnerHTML={{ __html: it.pic }} />}
                        <span className="ws-line" />
                      </li>
                    );
                  })}
                </ol>
              </>
            )}
          </section>
        );
      })}

      {others.length > 0 && (
        <section className="ws-part">
          <h2>🎮 Chơi lại trên máy</h2>
          <p className="muted">Các màn này cần hình vẽ hoặc kéo thả nên luyện trên máy:</p>
          <ul className="ws-others">
            {others.map((s) => (
              <li key={`${s.g}#${s.l}`}>
                {getGame(s.g)!.emoji} {getGame(s.g)!.title}: <b>{s.name}</b>
              </li>
            ))}
          </ul>
        </section>
      )}

      {ready && ready.some((s) => s.items.length || s.wrong.some((it) => it.a)) && (
        <section className="ws-part ws-answers">
          <h2>{props.answersTitle}</h2>
          {ready.map(({ skill, wrong, items }) => {
            // Câu đã sai chỉ vào đáp án khi game dựng lại được lời giải
            const list = [...wrong.filter((it) => it.a), ...items];
            return list.length ? (
              <div key={`${skill.g}#${skill.l}`}>
                <h3>{skill.name}</h3>
                <ul>
                  {list.map((it) => (
                    <li key={itemKey(it)}>
                      <span className="muted">{it.q}</span>
                      {(it.apic ?? it.pic) && <span className="ws-pic small" dangerouslySetInnerHTML={{ __html: it.apic ?? it.pic ?? "" }} />} → <b>{it.a}</b>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null;
          })}
        </section>
      )}
    </div>
  );
}
