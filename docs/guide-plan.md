# 가이드 글 발행 계획 — 80편, 하루 1편

- 1~23편은 2026-10-12~10-18에 하루 3편씩 공개 완료. 24편(실거래 vs 부동산원 지수)은 2026-10-20 19:00 공개.
- 25편부터는 **매일 1편**. 매일 아침 예약 작업이 아래 표에서 그날 날짜의 글을 써서 `publishAt: "YYYY-MM-DDT08:00:00+09:00"`, `published: true`로 커밋한다.
- 51~80편(11/16~12/15)은 2026-11-03에 추가. 78 지역주택조합은 판단 표현 없이 국토부·지자체 통계만, 80편은 `data/rules/README.md` 버전 기록과 출처로 쓴다.
- 쓰는 규칙은 `docs/guide-writing.md`. 표의 slug·category·cta는 제안값이며 글을 쓰면서 바꿔도 된다(바꾸면 표도 고친다).
- 쓴 날은 `상태` 칸을 `완료(slug)`로 바꾼다. 표가 바닥나면 운영자에게 알린다.
- 80편(2026-12-15)으로 매일 발행은 끝났다. 81편부터는 **주 2편(화·금)** — 맨 아래 「2027년 1월 계획」 표와 그 위의 규칙을 따른다(2026-12-23 추가).

| 날짜 | # | 제목(안) | slug | category | cta | 상태 |
|---|---|---|---|---|---|---|
| 2026-10-21 | 25 | 전세가율 읽는 법 — 매매가 대비 전세가, 갭이 뜻하는 것 | jeonse-ratio | price | find | 완료(jeonse-ratio) |
| 2026-10-22 | 26 | 실거래 내역의 신고가·저층·탑층 표시 — 쏙집 단지 페이지 기준 | trade-tags | price | find | 완료(trade-tags) |
| 2026-10-23 | 27 | 등기부등본 읽는 법 — 갑구·을구, 근저당·가압류·신탁 | registry-reading | situation | none | 완료(registry-reading) |
| 2026-10-24 | 28 | 계약금·중도금·잔금 타임라인 — 대출 실행은 언제 맞추나 | payment-timeline | situation | calc | 완료(payment-timeline) |
| 2026-10-25 | 29 | 가계약금 — 법적 효력, 돌려받을 수 있는 경우 | provisional-deposit | situation | none | 완료(provisional-deposit) |
| 2026-10-26 | 30 | 매매계약서 특약 체크리스트 — 대출 불가 시 해제, 하자, 잔금일 변경 | contract-clauses | situation | none | 완료(contract-clauses) |
| 2026-10-27 | 31 | 잔금일 당일 순서 — 대출 실행 → 등기 → 전입·관리비 정산 | closing-day | situation | none | 완료(closing-day) |
| 2026-10-28 | 32 | 세입자 있는 집 사기 — 전세 끼고 매수할 때 계약 승계와 만기 | buying-with-tenant | situation | find | 완료(buying-with-tenant) |
| 2026-10-29 | 33 | 아파트 관리비 읽는 법 — K-apt로 단지별 비교 | maintenance-fee | price | find | 완료(maintenance-fee) |
| 2026-10-30 | 34 | 보유세 기초 — 재산세·종합부동산세, 공시가격과 실거래가 차이 | holding-tax | tax | none | 완료(holding-tax) |
| 2026-10-31 | 35 | 1주택 양도세 비과세 — 12억·보유·거주 요건 | capital-gains-exempt | tax | none | 완료(capital-gains-exempt) |
| 2026-11-01 | 36 | 일시적 2주택 — 비과세·취득세 중과 배제 요건 한 장 정리 | temporary-two-homes | tax | calc | 완료(temporary-two-homes) |
| 2026-11-02 | 37 | 부모 도움받아 집 살 때 — 증여세 공제, 차용증, 자금출처 | family-gift-loan | tax | none | 완료(family-gift-loan) |
| 2026-11-03 | 38 | 청년 대출 — 만 34세 이하 장래소득 인정 DSR과 정책대출 | youth-loans | loan | calc | 완료(youth-loans) |
| 2026-11-04 | 39 | 신혼부부 정책대출 — 디딤돌·버팀목 신혼 특례, 혼인 7년 기준 | newlywed-loans | loan | calc |완료(newlywed-loans) |
| 2026-11-05 | 40 | 주담대 갈아타기(대환) — 온라인 대환 인프라, 중도상환수수료 | refinancing | loan | calc | 완료(refinancing) |
| 2026-11-06 | 41 | 상환 방식 — 원리금균등·원금균등·체증식, 총이자 차이 | repayment-methods | loan | calc | 완료(repayment-methods) |
| 2026-11-07 | 42 | DSR에 잡히는 것들 — 신용대출·카드론·전세대출·학자금 | dsr-components | loan | calc | 완료(dsr-components) |
| 2026-11-08 | 43 | 보금자리론 2026 — 자격·한도·금리 구조 | bogeumjari-2026 | loan | calc | 완료(bogeumjari-2026) |
| 2026-11-09 | 44 | 입주 물량 보는 법 — 공급이 가격에 닿는 시차 | supply-pipeline | price | find | 완료(supply-pipeline) |
| 2026-11-10 | 45 | 미분양 통계 읽는 법 — 국토부 월간 통계, 준공 후 미분양 | unsold-stats | price | none | 완료(unsold-stats) |
| 2026-11-11 | 46 | 용적률·대지지분 — 재건축 사업성을 가르는 두 숫자 | far-and-land-share | future | find | 완료(far-and-land-share) |
| 2026-11-12 | 47 | 분양권 vs 입주권 — 차이, 세금, 대출 | presale-vs-occupancy-right | future | none | 완료(presale-vs-occupancy-right) |
| 2026-11-13 | 48 | 아파트 vs 주상복합 vs 오피스텔(아파텔) — 대출·세금·관리비 차이 | apt-vs-officetel | situation | calc | 완료(apt-vs-officetel) |
| 2026-11-14 | 49 | 세대수·동수·주차대수 — 건축물대장으로 단지 읽기 | building-register | price | find | 완료(building-register) |
| 2026-11-15 | 50 | 신축·준신축·구축 — 준공연도별 가격 차이와 확인할 것 | age-of-building | price | find | 완료(age-of-building) |
| 2026-11-16 | 51 | 청약 가점 계산 — 무주택 기간·부양가족·통장 가입기간 | subscription-points | situation | none | 완료(subscription-points) |
| 2026-11-17 | 52 | 특별공급 종류 — 신혼·생애최초·다자녀·노부모, 소득 기준 | special-supply | situation | calc | 완료(special-supply) |
| 2026-11-18 | 53 | 전세사기 예방 체크리스트 — 깡통전세·선순위·확정일자 | jeonse-fraud-check | situation | find | 완료(jeonse-fraud-check) |
| 2026-11-19 | 54 | 스트레스 DSR — 가산금리가 한도를 얼마나 줄이나 | stress-dsr | loan | calc | 완료(stress-dsr) |
| 2026-11-20 | 55 | 전월세 전환율 — 전세를 월세로 바꾸면 얼마인가, 반전세 | rent-conversion | price | none | 완료(rent-conversion) |
| 2026-11-21 | 56 | 상속받은 집 — 취득세·양도세 기준일, 비과세 특례 | inherited-home | tax | none | 완료(inherited-home) |
| 2026-11-22 | 57 | 분양가 상한제와 실거주 의무·전매제한 | price-cap-rules | future | none | 완료(price-cap-rules) |
| 2026-11-23 | 58 | 전세보증금 반환보증(HUG·HF·SGI) — 가입 조건과 90% 기준 | deposit-guarantee | situation | find | 완료(deposit-guarantee) |
| 2026-11-24 | 59 | 전세대출 기초 — 버팀목·일반 전세대출, DSR에 들어가나 | jeonse-loans | loan | calc | 완료(jeonse-loans) |
| 2026-11-25 | 60 | 지역별 변동률 읽는 법 — 부동산원 주간지수와 쏙집 지역별 페이지 | weekly-index-reading | price | ref | 완료(weekly-index-reading) |
| 2026-11-26 | 61 | 부부 공동명의 — 취득·보유·양도세가 어떻게 달라지나 | joint-ownership | tax | none | 완료(joint-ownership) |
| 2026-11-27 | 62 | 무순위 청약 — 자격, 규제지역과 비규제지역 차이 | unranked-subscription | situation | none | 완료(unranked-subscription) |
| 2026-11-28 | 63 | 중도상환수수료 — 계산법과 면제되는 경우 | prepayment-fee | loan | calc | 완료(prepayment-fee) |
| 2026-11-29 | 64 | 실거래 취소·해제 건 — 공개 시스템에서 걸러 보는 법 | cancelled-trades | price | find | 완료(cancelled-trades) |
| 2026-11-30 | 65 | 임대차 3법 — 계약갱신요구권·전월세상한제·신고제 | lease-three-laws | situation | none | 완료(lease-three-laws) |
| 2026-12-01 | 66 | 3기 신도시 입주 일정 — 지구별 분양·입주 시점 | third-newtown-timeline | future | find | 완료(third-newtown-timeline) |
| 2026-12-02 | 67 | 신용점수와 주담대 금리 — 가산금리·우대금리 구조 | credit-score-rate | loan | calc | 완료(credit-score-rate) |
| 2026-12-03 | 68 | 직거래와 중개거래 — 실거래 표기 차이, 가족 간 거래 | direct-vs-brokered | price | find | 완료(direct-vs-brokered) |
| 2026-12-04 | 69 | 주택임대소득 과세 — 연 2천만 원 기준, 월세 받을 때 | rental-income-tax | tax | none | 완료(rental-income-tax) |
| 2026-12-05 | 70 | 청약 당첨 후 자금 흐름 — 계약금·중도금 대출·잔금 | subscription-funding | loan | calc | 완료(subscription-funding) |
| 2026-12-06 | 71 | 세대당 주차·초등학교 거리·역 거리 — 쏙집 필터 데이터의 출처와 한계 | filter-data-sources | price | find | 완료(filter-data-sources) |
| 2026-12-07 | 72 | 장기수선충당금 — 세입자가 돌려받는 돈, 매도 때 정산 | long-term-repair-fund | situation | none | 완료(long-term-repair-fund) |
| 2026-12-08 | 73 | 공공분양 vs 민간분양 — 나눔형·선택형·일반형 | public-vs-private-presale | future | none | 완료(public-vs-private-presale) |
| 2026-12-09 | 74 | 생활안정자금 주담대 — 한도와 규제지역 제한 | living-stability-loan | loan | calc | 완료(living-stability-loan) |
| 2026-12-10 | 75 | 연말정산 주택 항목 — 주담대 이자·전세대출 원리금·청약통장 공제 | year-end-housing-deductions | tax | none | 완료(year-end-housing-deductions) |
| 2026-12-11 | 76 | 평형별 ㎡당 가격이 다른 이유 — 소형·중형·대형 | price-per-area-by-size | price | find | 완료(price-per-area-by-size) |
| 2026-12-12 | 77 | 금리 지표 읽기 — 코픽스·금융채·기준금리, ECOS로 보기 | cofix-and-rates | loan | ref | 완료(cofix-and-rates) |
| 2026-12-13 | 78 | 지역주택조합 — 구조와 통계로 보는 진행률 | regional-housing-association | future | none | 완료(regional-housing-association) |
| 2026-12-14 | 79 | 같은 단지 안 가격 차이 — 층·향·동 격차 읽기 | floor-direction-premium | price | find | 완료(floor-direction-premium) |
| 2026-12-15 | 80 | 2026년 바뀐 부동산 제도 정리 — 대출·세금·규제 한 장(규칙표 버전 기록·출처 그대로) | changes-2026-review | tax | calc | 완료(changes-2026-review) |

## 2027년 1월 계획 — 주 2편(화·금), 81~92편

2026-12-23 추가. 예약 작업은 화·금 아침에 돌며, 아래 표에서 그날 날짜의 글 1편만 쓴다. 머리말·분량·문장 규칙은 지금까지와 같다(`docs/guide-writing.md`). 이 절의 규칙은 아래 12편에만 적용한다.

- **표에 없는 날**: 첫 글(2026-12-29)보다 이른 화·금(2026-12-25)에 실행되면 아무것도 쓰지 않고 카카오톡도 보내지 않는다. 마지막 글(2027-02-05) 뒤에 그날 행이 없으면 지금까지처럼 `계획표 소진`을 알린다.
- **확정과 예정을 나눠 쓴다(81)**: 시행일이 정해졌거나 법이 통과된 것과, 잠정·발표 대기인 것을 표에서 구분한다. 발표되지 않은 내용은 "발표 전"이라고만 쓰고 숫자를 미리 적지 않는다.
- **발표 대기(83·89)**: 그날 아침까지 아래 공식 발표를 확인하지 못하면 **쓰지 않고** `미발행 — 발표 대기`로 알린다. `상태` 칸은 비워 둔다(날짜는 운영자가 다시 잡는다).
  - 83: 은행연합회 또는 금융위원회의 2027년 상반기(2027-01-01~06-30 적용) 스트레스 DSR 운영 발표.
  - 89: 한국주택금융공사 또는 금융위원회의 청년미래보금자리론 출시(신청 개시) 공고. 청년 전월세결합보증만 나왔으면 쓰지 않는다.
- **규칙표와 다를 때**: 새로 시행된 수치(예: 스트레스 금리)가 `data/rules/` 최신판과 다르면 발표 원문을 따르고, 규칙표는 고치지 않으며, 알림 끝에 `⚠️규칙표와 다름: {항목}`을 붙인다. 글에서 쏙집 계산기를 언급할 때는 규칙표의 기준일을 그대로 적는다(새 값이 반영됐다고 쓰지 않는다).
- **세법(85·86, 81의 세금 부분)**: 2026-12-02 국회 본회의 통과분이다. 공포 여부·시행일·부칙을 법제처(law.go.kr)·재정경제부·국세청 자료로 확인하고, 시행령에 맡겨진 세부는 "시행령에서 정함"으로 쓴다. 확인하지 못한 수치는 쓰지 않는다.
- **84**: 금융위원회 2026-08-13 「부동산 시장 안정을 위한 금융 종합대책」과 그 뒤의 시행 자료에서 시행일·기준을 확인한다. 시행이 미뤄졌으면 그 사실과 새 일정을 쓴다. 원문으로 확인하지 못한 기준 수치는 쓰지 않는다.
- **2027년판(87·88·90·91·92)**: 기존 글(표의 괄호 안 slug)의 새 연도판이다. 기존 글 파일은 고치지 않는다. 구조는 참고하되 모든 숫자·일정을 다시 확인하고, `related`에 기존 글 slug를 넣는다.

| 날짜 | # | 제목(안) | slug | category | cta | 상태 |
|---|---|---|---|---|---|---|
| 2026-12-29 | 81 | 2027년 1월부터 달라지는 부동산 제도 — 대출·세금·정비 한 장(확정·예정 구분) | changes-2027 | tax | calc | 완료(changes-2027) |
| 2027-01-01 | 82 | 1주택자 전세대출 2027 — 비거주 1주택자 제한과 보증비율 축소(2027-01-01 시행) | jeonse-loans-2027 | loan | calc | 완료(jeonse-loans-2027) |
| 2027-01-05 | 83 | 2027년 상반기 스트레스 DSR — 가산 금리와 지방 주담대 적용〔발표 대기〕 | stress-dsr-2027-h1 | loan | calc | |
| 2027-01-08 | 84 | DSR 소득 산정 기준 변경 — 일시적으로 늘어난 소득을 어떻게 보나 | dsr-income-basis-2027 | loan | calc | |
| 2027-01-12 | 85 | 종합부동산세 2027 — 실거주 1주택 공제 14억 원, 비거주 12억 원 | jongbu-tax-2027 | tax | none | |
| 2027-01-15 | 86 | 다주택 양도세 중과 한시 완화(2027~2028) — 대상·세율·적용 시점 | multi-home-cgt-2027 | tax | none | |
| 2027-01-19 | 87 | 보금자리론 2027 — 자격·한도·금리, 2027년 1월 기준 (2027년판: bogeumjari-2026) | bogeumjari-2027 | loan | calc | |
| 2027-01-22 | 88 | 생애최초로 집 살 때 받을 수 있는 대출·감면, 2027년 1월 기준 (2027년판: first-home-2026) | first-home-2027 | situation | calc | |
| 2027-01-26 | 89 | 청년미래보금자리론·청년 전월세결합보증 — 출시 조건 정리〔발표 대기〕 | youth-future-bogeumjari | loan | calc | |
| 2027-01-29 | 90 | 규제지역·수도권 주담대 규제 한눈에, 2027년 1월 기준 (2027년판: regulation-map-2026) | regulation-map-2027 | loan | calc | |
| 2027-02-02 | 91 | GTX A·B·C 개통 일정, 2027년 2월 기준 (2027년판: gtx-timeline-2026) | gtx-timeline-2027 | future | ref | |
| 2027-02-05 | 92 | 고정금리 vs 변동금리 — 2027년 숫자로 보는 차이 (2027년판: fixed-vs-variable) | fixed-vs-variable-2027 | loan | calc | |

## 이미 공개된 글(겹치지 않게 참고)

how-to-read-trades, ltv-dsr-dti, acquisition-tax, first-home-2026, why-six-month-median, brokerage-fee, bond-and-registration, area-and-pyeong, yoy-pitfalls, what-is-leading-complex, volume-and-price, regulation-map-2026, moving-up, funding-plan, fixed-vs-variable, dual-income, gtx-timeline-2026, redevelopment-stages, newtown1-pilot, station-radius, metro-rail-2026-2031, remodeling-vs-rebuild, monthly-payment-feel, trades-vs-reb-index
