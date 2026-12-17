import { useEffect, useState, useCallback } from 'react';
import { api } from './api.js';
import LoginScreen from './LoginScreen.jsx';
import ReportScreen from './ReportScreen.jsx';
import Dashboard from './Dashboard.jsx';
import History from './History.jsx';
import ProjectView from './ProjectView.jsx';
import PersonView from './PersonView.jsx';
import IosInstallBanner from './IosInstallBanner.jsx';
import HelpGuide from './HelpGuide.jsx';
import { IconDashboard, IconHistory, IconFolder, IconPerson, IconEdit, IconHelp } from './icons.jsx';

const TABS = [
	{ key: 'dashboard', label: '대시보드', Icon: IconDashboard },
	{ key: 'history', label: '조회', Icon: IconHistory },
	{ key: 'project-view', label: '프로젝트별', Icon: IconFolder },
	{ key: 'person-view', label: '사람별', Icon: IconPerson },
	{ key: 'edit', label: '작성', Icon: IconEdit }
];

// 프로젝트별 보기의 공유 링크(?job_id=...)로 바로 들어왔으면 그 탭을 기본으로 연다.
function initialTab() {
	const q = new URLSearchParams(window.location.search);
	return q.get('job_id') ? 'project-view' : 'dashboard';
}

export default function App() {
	const [member, setMember] = useState(undefined); // undefined=로딩중, null=미인증, object=인증됨
	const [tab, setTab] = useState(initialTab);
	const [editDtSeq, setEditDtSeq] = useState(undefined);
	const [showHelp, setShowHelp] = useState(false);

	const checkSession = useCallback(async () => {
		const data = await api.getSession();
		setMember(data.authenticated ? data.member : null);
	}, []);

	useEffect(() => {
		checkSession();
	}, [checkSession]);

	useEffect(() => {
		if (!member) return;
		const timer = setInterval(async () => {
			const data = await api.getSession();
			if (!data.authenticated) {
				alert('세션이 만료되었습니다. 다시 로그인해주세요.');
				setMember(null);
			}
		}, 5 * 60 * 1000);
		return () => clearInterval(timer);
	}, [member]);

	const handleLogout = async () => {
		await api.logout();
		setMember(null);
	};

	const goEdit = (dtSeq) => {
		setEditDtSeq(dtSeq);
		setTab('edit');
	};

	if (member === undefined) {
		return (
			<>
				<IosInstallBanner />
				<div className="center-loading">불러오는 중...</div>
			</>
		);
	}

	if (!member) {
		return (
			<>
				<IosInstallBanner />
				<LoginScreen onLoggedIn={(m) => { setMember(m); setTab('dashboard'); }} />
			</>
		);
	}

	return (
		<div className="app-shell">
			<IosInstallBanner />
			<div className="app-nav">
				<div className="app-nav-tabs">
					{TABS.map((t) => (
						<button
							key={t.key}
							type="button"
							className={'app-tab' + (tab === t.key ? ' active' : '')}
							onClick={() => (t.key === 'edit' ? goEdit(undefined) : setTab(t.key))}
							title={t.label}
							aria-label={t.label}
						>
							<t.Icon />
							{tab === t.key && <span className="app-tab-label">{t.label}</span>}
						</button>
					))}
				</div>
				<div className="app-nav-user">
					<button type="button" className="app-help-btn" onClick={() => setShowHelp(true)} title="사용법" aria-label="사용법">
						<IconHelp />
					</button>
					<span>{member.mname}님 ({member.memail})</span>
					<a href="#" onClick={(e) => { e.preventDefault(); handleLogout(); }}>로그아웃</a>
				</div>
			</div>

			{showHelp && <HelpGuide onClose={() => setShowHelp(false)} />}

			<div className="app-body">
				{tab === 'dashboard' && (
					<Dashboard onSessionOut={() => setMember(null)} onGoEdit={goEdit} />
				)}
				{tab === 'history' && (
					<History onSessionOut={() => setMember(null)} onGoEdit={goEdit} />
				)}
				{tab === 'project-view' && (
					<ProjectView onSessionOut={() => setMember(null)} />
				)}
				{tab === 'person-view' && (
					<PersonView onSessionOut={() => setMember(null)} />
				)}
				{tab === 'edit' && (
					<ReportScreen dtSeq={editDtSeq} onSessionOut={() => setMember(null)} />
				)}
			</div>
		</div>
	);
}
