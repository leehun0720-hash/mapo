"use client";

import { useMounted } from "@/lib/useMounted";
import { useStore } from "@/store/useStore";
import { PageHeader } from "@/components/ui";
import { EXCLUDED_TASKS, ONE_SENTENCE, PROCESS_STEPS, PRODUCTS, PRODUCT_NAME, PRODUCT_TAGLINE, QUALIFICATION_RULE, WBS, WBS_STATUSES, WORK_UNITS } from "@/data/business";

export default function ProgramPage() {
  const mounted = useMounted();
  const wbsStatus = useStore((s) => s.wbsStatus);
  const setWbsStatus = useStore((s) => s.setWbsStatus);

  if (!mounted) return <div className="p-6 text-muted">불러오는 중…</div>;

  return (
    <div className="pb-10">
      <PageHeader
        title="사업 안내"
        sub={`${PRODUCT_NAME} — ${PRODUCT_TAGLINE}. 가격·목표·인력·일정은 사업설계 가정이며 시장단가·수주 약정이 아닙니다.`}
      />
      <div className="px-6 space-y-3">
        <section className="card p-4">
          <div className="eyebrow">ONE SENTENCE</div>
          <p className="serif text-[15px] mt-1">“{ONE_SENTENCE}”</p>
          <p className="text-[12px] text-muted mt-2">{QUALIFICATION_RULE}</p>
        </section>

        <section className="card p-4">
          <div className="eyebrow">PRODUCTS</div>
          <h2 className="font-semibold mb-2">상품 4종 — 진단 → 파일럿 → SI 정비·연동 → 월간 운영</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2">
            {PRODUCTS.map((p) => (
              <div key={p.key} className={`border rounded-lg p-3 ${p.sellNow ? "border-accent" : "border-border"}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="font-medium">{p.name}</div>
                  <span className="chip">{p.sellNow ? "지금 판매" : "구축·검증 후"}</span>
                </div>
                <div className="mono text-[12px] mt-1">{p.price} · {p.duration}</div>
                <p className="text-[12px] text-muted mt-1">{p.scope}</p>
                <p className="text-[11px] text-muted mt-1">매출 성격: {p.revenueType}</p>
              </div>
            ))}
          </div>
          <p className="text-[12px] mt-3">{WORK_UNITS}</p>
          <p className="text-[12px] text-muted mt-1">제외 과업(별도 견적): {EXCLUDED_TASKS.join(" · ")}. 무료 예비상담을 무료 전수진단으로 확장하지 않는다. 모든 금액 VAT 제외.</p>
        </section>

        <section className="card p-4">
          <div className="eyebrow">90-DAY WBS</div>
          <h2 className="font-semibold mb-1">90일 작업계획 — 영업과 제품화를 함께</h2>
          <p className="text-[12px] text-muted mb-2">주차는 계약·기관 검토 지연이 없는 가정. 공공 조달 완료를 90일로 보장하지 않는다. 상태는 이 브라우저에 저장된다.</p>
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead><tr><th>ID</th><th>작업</th><th>책임</th><th>주차</th><th>선행 / 조건</th><th>완료 산출물</th><th>상태</th></tr></thead>
              <tbody>
                {WBS.map((w) => (
                  <tr key={w.id}>
                    <td className="mono">{w.id}</td>
                    <td>{w.task} {w.extra && <span className="chip ml-1">추가 구축</span>}</td>
                    <td className="text-[12px]">{w.owner}</td>
                    <td className="mono whitespace-nowrap">
                      <span className="inline-block align-middle w-24 h-2 rounded bg-background mr-2 relative" aria-hidden>
                        <span className="absolute h-full rounded bg-accent" style={{ left: `${((w.start - 1) / 13) * 100}%`, width: `${((w.end - w.start + 1) / 13) * 100}%` }} />
                      </span>
                      {w.start}~{w.end}
                    </td>
                    <td className="text-[12px]">{w.precondition}</td>
                    <td className="text-[12px]">{w.extra ? "미구현: " : ""}{w.deliverable}</td>
                    <td>
                      <select className="input" value={wbsStatus[w.id] ?? "미착수"} onChange={(e) => setWbsStatus(w.id, e.target.value as (typeof WBS_STATUSES)[number])} aria-label={`${w.id} 상태`}>
                        {WBS_STATUSES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card p-4">
          <div className="eyebrow">PROCESS</div>
          <h2 className="font-semibold mb-1">전체 수행 프로세스 12단계 — 확인·승인·반영·검증은 서로 다른 작업</h2>
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead><tr><th>단계</th><th>책임</th><th>입력·수행</th><th>산출물 / 통과 조건</th></tr></thead>
              <tbody>
                {PROCESS_STEPS.map((p) => (
                  <tr key={p.no}>
                    <td className="whitespace-nowrap font-medium">{p.no}</td>
                    <td className="text-[12px] whitespace-nowrap">{p.owner}</td>
                    <td className="text-[12px]">{p.doing}</td>
                    <td className="text-[12px]">{p.output}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
