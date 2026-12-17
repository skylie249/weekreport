import { useEffect } from 'react';
import { IconDashboard, IconHistory, IconFolder, IconPerson, IconEdit } from './icons.jsx';

const SCREENS = [
	{
		key: 'dashboard',
		Icon: IconDashboard,
		accent: 'var(--brand-color)',
		title: '대시보드',
		oneLine: '이번 주 상태 확인, 로그인 첫 화면',
		points: [
			<>카드 3개로 <b>이번 주 상태·실적 시간·미제출 주차</b> 확인</>,
			<>상태별 버튼 — 비었으면 <b>전주 복사</b>/<b>직접 작성</b>, 작성 중이면 <b>검토 후 제출</b></>,
			<>미제출 주차는 목록에서 바로 <b>작성하기</b></>
		]
	},
	{
		key: 'edit',
		Icon: IconEdit,
		accent: 'var(--plan-color)',
		title: '작성',
		oneLine: '실적을 쓰고 제출',
		points: [
			<>업무 카드마다 <span className="help-chip result">실적</span> 내용 + <b>시간(필수)</b> 입력</>,
			<>내용 비우면 자동 문구로 저장 — 시간만 입력해도 됨</>,
			<><b>임시저장</b>은 보관용, <b>제출</b>은 확정(다음 주로 자동 이관)</>
		]
	},
	{
		key: 'history',
		Icon: IconHistory,
		accent: 'var(--brand-btn)',
		title: '조회',
		oneLine: '지난 주차 보기 (읽기 전용)',
		points: [
			<>기간을 누르면 그 주차 실적·계획이 아래 펼쳐짐</>,
			<><b>텍스트 복사</b>로 메일·메신저에 바로 붙여넣기</>,
			<><b>편집</b>으로 작성 화면 이동</>
		]
	},
	{
		key: 'project-view',
		Icon: IconFolder,
		accent: 'var(--result-color)',
		title: '프로젝트별',
		oneLine: '프로젝트 참여자 전원 비교 (읽기 전용)',
		points: [
			<>주차·프로젝트 선택(◀▶ 이동, 검색 가능)</>,
			<><span className="help-chip result">실적</span>·<span className="help-chip plan">계획</span>을 사람별 카드로 비교 — 휴대폰은 탭으로 전환</>,
			<><b>워드 다운로드</b>로 화면 그대로 문서 저장</>
		]
	},
	{
		key: 'person-view',
		Icon: IconPerson,
		accent: 'var(--plan-color)',
		title: '사람별',
		oneLine: '한 사람의 모든 업무 (읽기 전용)',
		points: [
			<>기준이 <b>사람</b>이라는 것만 빼면 프로젝트별과 동일</>,
			<>주차·이름 선택(이름 검색 가능) → 업무별 <span className="help-chip result">실적</span>·<span className="help-chip plan">계획</span> 확인</>
		]
	}
];

// 닫기: 오른쪽 위 ✕ 버튼(스크롤해도 항상 보이게 헤더에 고정), 바깥 배경 클릭, Esc 키 — 세 가지 모두로 닫힌다.
export default function HelpGuide({ onClose }) {
	useEffect(() => {
		const onKey = (e) => { if (e.key === 'Escape') onClose(); };
		document.addEventListener('keydown', onKey);
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		return () => {
			document.removeEventListener('keydown', onKey);
			document.body.style.overflow = prevOverflow;
		};
	}, [onClose]);

	return (
		<div className="help-overlay" onClick={onClose}>
			<div className="help-modal" onClick={(e) => e.stopPropagation()}>
				<div className="help-modal-head">
					<span className="help-modal-title">사용법</span>
					<button type="button" className="help-close" onClick={onClose} aria-label="닫기">✕</button>
				</div>
				<div className="help-modal-body">
					<p className="help-lede">상단 아이콘 5개 — 평소엔 아이콘만, <b>지금 화면에만</b> 이름이 붙습니다. 자세히 보려면 아래 화면을 눌러보세요.</p>

					<div className="help-legend">
						{SCREENS.map((s) => (
							<div className="help-legend-item" key={s.key}>
								<s.Icon />
								<span>{s.title}</span>
							</div>
						))}
					</div>

					<div className="help-screens">
						{SCREENS.map((s) => (
							<details className="help-screen" key={s.key} style={{ '--accent': s.accent }}>
								<summary>
									<s.Icon />
									<b>{s.title}</b>
									<span className="help-one-line">{s.oneLine}</span>
									<svg className="help-chev" width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
										<path d="M5 7.5 10 12.5 15 7.5" />
									</svg>
								</summary>
								<div className="help-screen-body">
									<ul>
										{s.points.map((p, i) => <li key={i}>{p}</li>)}
									</ul>
								</div>
							</details>
						))}
					</div>

					<div className="help-tips">
						<div><b>화면 구분</b> — 나머지 4개 아이콘엔 이름이 안 붙으니 위 범례 모양으로 구분</div>
						<div><b>자동 로그아웃</b> — 5분마다 세션 확인, 끊기면 로그인 화면으로 — 작업 중이면 미리 임시저장</div>
						<div><b>아이폰 설치</b> — 공유 버튼 → "홈 화면에 추가"로 앱처럼 사용</div>
						<div><b>로그아웃</b> — 우측 상단 본인 이름 옆 링크</div>
					</div>
				</div>
			</div>
		</div>
	);
}
