import { useEffect, useState, useCallback, useMemo } from 'react';
import { api } from './api.js';

function readQuery() {
	const q = new URLSearchParams(window.location.search);
	return {
		dtSeq: q.get('p_dt_seq') ? Number(q.get('p_dt_seq')) : null,
		memail: q.get('memail') || null
	};
}

function writeQuery(dtSeq, memail) {
	const q = new URLSearchParams(window.location.search);
	if (dtSeq) q.set('p_dt_seq', dtSeq); else q.delete('p_dt_seq');
	if (memail) q.set('memail', memail); else q.delete('memail');
	const qs = q.toString();
	window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : ''));
}

function JobCard({ project, resultRange, planRange }) {
	return (
		<div className="pv-job-card">
			<div className="pv-job-head">
				<span className="pv-job-name">{project.job_name}</span>
				{project.result.w_hour > 0 && <span className="pv-job-hour">{project.result.w_hour}h</span>}
			</div>
			<div className="pv-job-section">
				<div className="pv-job-section-label pv-job-section-result">실적 ({resultRange})</div>
				<div className="pv-job-section-content">
					{project.result.content || <span className="empty-hint-inline">입력 없음</span>}
				</div>
			</div>
			<div className="pv-job-section">
				<div className="pv-job-section-label pv-job-section-plan">계획 ({planRange})</div>
				<div className="pv-job-section-content">
					{project.plan.content || <span className="empty-hint-inline">입력 없음</span>}
				</div>
			</div>
		</div>
	);
}

export default function PersonView({ onSessionOut }) {
	const initial = readQuery();
	const [weeks, setWeeks] = useState([]);
	const [dtSeq, setDtSeq] = useState(initial.dtSeq);
	const [people, setPeople] = useState([]);
	const [memail, setMemail] = useState(initial.memail);
	const [filterText, setFilterText] = useState('');
	const [detail, setDetail] = useState(null);
	const [loadingWeeks, setLoadingWeeks] = useState(true);
	const [loadingDetail, setLoadingDetail] = useState(false);
	const [errorMsg, setErrorMsg] = useState('');

	const loadWeeks = useCallback(async () => {
		setLoadingWeeks(true);
		const res = await api.getPersonViewWeeks();
		if (res.__sessionout) { onSessionOut(); return; }
		const list = res.weeks || [];
		setWeeks(list);
		setDtSeq((prev) => prev || (list.length ? list[0].dt_seq : null));
		setLoadingWeeks(false);
	}, [onSessionOut]);

	useEffect(() => { loadWeeks(); }, [loadWeeks]);

	const loadPeople = useCallback(async () => {
		const res = await api.getPersonViewPeople();
		if (res.__sessionout) { onSessionOut(); return; }
		const list = res.people || [];
		setPeople(list);
		setMemail((prev) => (prev && list.some((p) => p.memail === prev)) ? prev : (list.length ? list[0].memail : null));
	}, [onSessionOut]);

	useEffect(() => { loadPeople(); }, [loadPeople]);

	const loadDetail = useCallback(async (targetDtSeq, targetMemail) => {
		if (!targetDtSeq || !targetMemail) { setDetail(null); return; }
		setLoadingDetail(true);
		setErrorMsg('');
		try {
			const res = await api.getPersonView(targetDtSeq, targetMemail);
			if (res.__sessionout) { onSessionOut(); return; }
			setDetail(res);
		} catch (e) {
			setDetail(null);
			setErrorMsg('내용을 불러오지 못했습니다.');
		}
		setLoadingDetail(false);
	}, [onSessionOut]);

	useEffect(() => {
		writeQuery(dtSeq, memail);
		loadDetail(dtSeq, memail);
	}, [dtSeq, memail, loadDetail]);

	const filteredPeople = useMemo(() => {
		if (!filterText.trim()) return people;
		const needle = filterText.trim().toLowerCase();
		return people.filter((p) => p.display_name.toLowerCase().includes(needle));
	}, [people, filterText]);

	const currentWeekIndex = useMemo(() => weeks.findIndex((w) => w.dt_seq === dtSeq), [weeks, dtSeq]);
	// 작성일(주차)을 바꿔도 사람 선택은 그대로 유지한다 — 프로젝트별 보기와 동일한 동작.
	const goWeek = (delta) => {
		const next = currentWeekIndex - delta; // weeks는 최신이 0번(내림차순)이라 '다음 주'는 index-1
		if (next >= 0 && next < weeks.length) {
			setDtSeq(weeks[next].dt_seq);
		}
	};

	if (loadingWeeks) {
		return <div className="center-loading">불러오는 중...</div>;
	}

	return (
		<div className="project-view">
			<div className="pv-top">
				<div className="pv-top-row">
					<label>작성일</label>
					<button type="button" className="pv-week-nav" onClick={() => goWeek(1)} disabled={currentWeekIndex >= weeks.length - 1}>◀</button>
					<select value={dtSeq || ''} onChange={(e) => setDtSeq(Number(e.target.value))}>
						{weeks.map((w) => (
							<option key={w.dt_seq} value={w.dt_seq}>{w.report_sdate} ~ {w.report_edate}</option>
						))}
					</select>
					<button type="button" className="pv-week-nav" onClick={() => goWeek(-1)} disabled={currentWeekIndex <= 0}>▶</button>
				</div>
				<div className="pv-top-row">
					<label>사람</label>
					<input
						type="text"
						className="pv-project-filter"
						placeholder="이름 검색"
						value={filterText}
						onChange={(e) => setFilterText(e.target.value)}
					/>
					<select value={memail || ''} onChange={(e) => setMemail(e.target.value)}>
						{filteredPeople.map((p) => (
							<option key={p.memail} value={p.memail}>{p.display_name}</option>
						))}
						{filteredPeople.length === 0 && <option value="">(목록 없음)</option>}
					</select>
				</div>
				{detail && (
					<div className="pv-total-hour">
						총 근무 시간 : <b>{detail.total_hours}시간</b>
					</div>
				)}
			</div>

			{errorMsg && <div className="msg error">{errorMsg}</div>}

			{loadingDetail && <div className="center-loading">불러오는 중...</div>}

			{!loadingDetail && !errorMsg && detail && (!detail.projects || detail.projects.length === 0) && (
				<div className="empty-hint">이 주차에 작성한 업무가 없습니다.</div>
			)}

			{!loadingDetail && detail && detail.projects && detail.projects.length > 0 && (
				<div className="pv-body">
					<div className="pv-header">
						<div className="pv-header-detail pv-header-detail-open">
							<div className="pv-header-line">
								<b>{detail.mname}</b>
								{detail.mdepartName && ' · ' + detail.mdepartName}
								{detail.mposName && ' · ' + detail.mposName}
							</div>
						</div>
					</div>
					<div className="pv-job-list">
						{detail.projects.map((p) => (
							<JobCard
								key={p.job_id}
								project={p}
								resultRange={detail.result_sdate + ' ~ ' + detail.result_edate}
								planRange={detail.plan_sdate + ' ~ ' + detail.plan_edate}
							/>
						))}
					</div>
				</div>
			)}
		</div>
	);
}
