import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from './api.js';
import JobCard from './JobCard.jsx';

const DEFAULT_CONTENT = '작성했습니다';

function emptySide() {
	return { content: '', w_hour: '' };
}

// 계획(할 일)은 더 이상 따로 입력받지 않는다 — 저장 시 실적 내용을 그대로 복사해서 함께
// 보낸다(collectItems 참고). 여기서는 실적(plan_yn='N') 행만 화면 상태로 읽어온다.
function buildGroups(reportList, opinionsByJob) {
	const map = new Map();
	const order = [];
	(reportList || []).forEach((r) => {
		if (r.plan_yn === 'Y') return;
		if (!map.has(r.job_id)) {
			map.set(r.job_id, {
				job_id: r.job_id,
				job_name: r.job_name,
				result: emptySide(),
				opinion: (opinionsByJob && opinionsByJob.get(r.job_id)) || { id: null, text: '' }
			});
			order.push(r.job_id);
		}
		map.get(r.job_id).result = {
			content: r.content || '',
			w_hour: r.w_hour === null || r.w_hour === undefined ? '' : r.w_hour
		};
	});
	return order.map((id) => map.get(id));
}

// 의견 조회가 실패해도(에이전트 비활성 등) 보고서 본문 로딩은 막지 않는다 — 빈 의견으로
// 채우고 조용히 넘어간다. 쓰기(저장) 실패는 반대로 반드시 화면에 보여준다(JobCard 참고).
async function loadOpinionsByJob(dtSeq) {
	try {
		const res = await api.getOpinions(dtSeq);
		if (res.__sessionout || res.result === 'agent_disabled' || !Array.isArray(res)) {
			return new Map();
		}
		return new Map(res.map((o) => [o.job_id, { id: o.id, text: o.text }]));
	} catch {
		return new Map();
	}
}

export default function ReportScreen({ dtSeq: initialDtSeq, onSessionOut }) {
	const [weeks, setWeeks] = useState([]);
	const [dtSeq, setDtSeq] = useState(0);
	const [rmSeq, setRmSeq] = useState('0');
	const [submitYn, setSubmitYn] = useState('N');
	const [reportSdate, setReportSdate] = useState('');
	const [reportEdate, setReportEdate] = useState('');
	const [reportDate, setReportDate] = useState('');
	const [jobList, setJobList] = useState([]);
	const [groups, setGroups] = useState([]);
	const [newJobId, setNewJobId] = useState('');
	const [msg, setMsg] = useState({ text: '', type: 'ok' });
	const [loading, setLoading] = useState(true);

	const loadPage = useCallback(async (targetDtSeq) => {
		setLoading(true);
		const data = await api.getReport(targetDtSeq);
		if (data.__sessionout) {
			alert('세션이 만료되었습니다. 다시 로그인해주세요.');
			onSessionOut();
			return;
		}
		setWeeks(data.weeks || []);
		setDtSeq(data.dt_seq);
		setRmSeq(data.rm_seq);
		setSubmitYn(data.submit_yn);
		setReportSdate(data.report_sdate);
		setReportEdate(data.report_edate);
		setReportDate(data.report_date);

		const opinionsByJob = await loadOpinionsByJob(data.dt_seq);
		setJobList(data.jobList || []);
		setGroups(buildGroups(data.reportList, opinionsByJob));
		setMsg({ text: '', type: 'ok' });
		setLoading(false);
	}, [onSessionOut]);

	useEffect(() => {
		loadPage(initialDtSeq);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const handleWeekChange = (e) => {
		loadPage(Number(e.target.value));
	};

	const handleFieldChange = (jobId, field, value) => {
		setGroups((prev) =>
			prev.map((g) => (g.job_id !== jobId ? g : { ...g, result: { ...g.result, [field]: value } }))
		);
	};

	const handleRemove = (jobId) => {
		const removed = groups.find((g) => g.job_id === jobId);
		setGroups((prev) => prev.filter((g) => g.job_id !== jobId));
		if (removed && !jobList.some((j) => j.job_id === jobId)) {
			setJobList((prev) => [...prev, { job_id: removed.job_id, job_name: removed.job_name }]);
		}
	};

	const handleAddJob = () => {
		if (!newJobId) { alert('업무를 선택하세요.'); return; }
		const job = jobList.find((j) => String(j.job_id) === String(newJobId));
		if (!job) return;
		setGroups((prev) => [
			...prev,
			{ job_id: job.job_id, job_name: job.job_name, result: emptySide(), opinion: { id: null, text: '' } }
		]);
		setJobList((prev) => prev.filter((j) => String(j.job_id) !== String(newJobId)));
		setNewJobId('');
	};

	// 시간이 비어 있거나 0 이하인 업무를 돌려준다 — "시간 입력 필수" 검증용.
	const findMissingHours = () => groups.filter((g) => !(parseFloat(g.result.w_hour) > 0));

	// 계획(할 일)은 더 이상 따로 입력받지 않으므로, 실적 내용을 그대로 복사해 함께 보낸다
	// (내용이 비어 있으면 고정 문구로 채움 — 시간 입력만으로도 저장이 되게 하려는 목적).
	const collectItems = () => {
		const items = [];
		groups.forEach((g) => {
			const content = g.result.content.trim() || DEFAULT_CONTENT;
			const w_hour = g.result.w_hour || '0';
			items.push({ job_id: g.job_id, content, w_hour, content_lvl: '1', plan_yn: 'N', rm_seq: rmSeq });
			items.push({ job_id: g.job_id, content, w_hour, content_lvl: '1', plan_yn: 'Y', rm_seq: rmSeq });
		});
		return items;
	};

	const summary = useMemo(() => {
		let cnt = 0, hour = 0;
		groups.forEach((g) => {
			cnt++;
			hour += parseFloat(g.result.w_hour || '0') || 0;
		});
		return { cnt, hour: Math.round(hour * 10) / 10 };
	}, [groups]);

	const handleResult = (data, okMsg) => {
		if (data.__sessionout) {
			alert('세션이 만료되었습니다. 다시 로그인해주세요.');
			onSessionOut();
			return;
		}
		if (data.result !== 'SUCCESS') {
			setMsg({ text: '처리에 실패했습니다. 다시 시도해주세요. (내용에 특수문자가 있으면 줄바꿈 없이 입력해보세요)', type: 'error' });
			return;
		}
		setMsg({ text: okMsg, type: 'ok' });
		loadPage(dtSeq);
	};

	const validate = () => {
		if (groups.length === 0) { setMsg({ text: '업무를 1건 이상 추가해주세요.', type: 'error' }); return false; }
		if (findMissingHours().length > 0) { setMsg({ text: '모든 업무에 시간을 입력해주세요.', type: 'error' }); return false; }
		return true;
	};

	const doSave = async () => {
		if (!validate()) return;
		try {
			const data = await api.saveReport({ rm_seq: rmSeq, dt_seq: dtSeq, items: collectItems() });
			handleResult(data, '저장되었습니다.');
		} catch (err) {
			setMsg({ text: '저장에 실패했습니다. (' + err.message + ')', type: 'error' });
		}
	};

	const doSubmit = async () => {
		if (!validate()) return;
		if (!confirm('제출하면 이번 주 내용이 확정됩니다. 다음 주 실적으로 자동 이관됩니다. 제출하시겠습니까?')) return;
		try {
			const data = await api.submitReport({ rm_seq: rmSeq, dt_seq: dtSeq, dt_seq_date: reportDate, items: collectItems() });
			handleResult(data, '제출되었습니다.');
		} catch (err) {
			setMsg({ text: '제출에 실패했습니다. (' + err.message + ')', type: 'error' });
		}
	};

	if (loading && groups.length === 0 && weeks.length === 0) {
		return <div className="center-loading">불러오는 중...</div>;
	}

	return (
		<div className="wrap">
			<div className="week-bar">
				<label>작성 주차</label>
				<select value={dtSeq} onChange={handleWeekChange}>
					{weeks.map((w) => (
						<option key={w.dt_seq} value={w.dt_seq}>
							{w.report_sdate} ~ {w.report_edate}
						</option>
					))}
				</select>
				<span className={'badge ' + (submitYn === 'Y' ? 'submitted' : 'draft')}>
					{submitYn === 'Y' ? '제출완료' : '미제출(작성중)'}
				</span>
			</div>

			<div className="summary-bar">
				<span className="dot-result">작성 업무 <b>{summary.cnt}</b>건</span>
				<span>총 시간 <b>{summary.hour}</b>시간</span>
			</div>

			<div className={'msg' + (msg.type === 'error' ? ' error' : '')}>{msg.text}</div>

			<div id="cardsContainer">
				{groups.map((g) => (
					<JobCard
						key={g.job_id}
						group={g}
						dtSeq={dtSeq}
						onFieldChange={handleFieldChange}
						onRemove={handleRemove}
						onSessionOut={onSessionOut}
					/>
				))}
			</div>
			{groups.length === 0 && (
				<div className="empty-hint">아직 등록된 업무가 없습니다. 아래에서 업무를 선택해 추가해주세요.</div>
			)}

			<div className="add-bar">
				<label>업무 추가</label>
				<select value={newJobId} onChange={(e) => setNewJobId(e.target.value)}>
					<option value="">-- 업무 선택 --</option>
					{jobList.map((j) => (
						<option key={j.job_id} value={j.job_id}>{j.job_name}</option>
					))}
				</select>
				<button type="button" onClick={handleAddJob}>+ 추가</button>
			</div>

			<div className="buttons">
				<button type="button" className="btn-save" onClick={doSave}>임시저장</button>
				<button type="button" className="btn-submit" onClick={doSubmit}>제출</button>
			</div>
		</div>
	);
}
