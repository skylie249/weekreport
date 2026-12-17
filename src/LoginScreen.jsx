import { useState } from 'react';
import { api } from './api.js';

const ERROR_MESSAGES = {
	wrongMid: '존재하지 않는 계정입니다.',
	wrongMpassword: '비밀번호가 올바르지 않습니다.',
	locked: '로그인 실패가 너무 많아 잠겼습니다. 10분 후 다시 시도해주세요.'
};

const SAVED_EMAIL_KEY = 'wr_saved_email';

function BrandMark() {
	return (
		<svg className="brand-icon" width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
			<path d="M2 14 L25 3 L18 25 L13.5 16.5 L2 14Z" fill="currentColor" />
			<path d="M13.5 16.5 L25 3 L10 15.5" fill="none" stroke="#fff" strokeWidth="1" strokeLinejoin="round" />
			<circle cx="22" cy="5" r="1.6" fill="currentColor" opacity="0.6" />
			<circle cx="25" cy="9" r="1.1" fill="currentColor" opacity="0.6" />
		</svg>
	);
}

export default function LoginScreen({ onLoggedIn }) {
	const [memail, setMemail] = useState(() => localStorage.getItem(SAVED_EMAIL_KEY) || '');
	const [mpassword, setMpassword] = useState('');
	const [rememberEmail, setRememberEmail] = useState(() => !!localStorage.getItem(SAVED_EMAIL_KEY));
	const [error, setError] = useState('');
	const [submitting, setSubmitting] = useState(false);

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError('');
		setSubmitting(true);
		try {
			const data = await api.login(memail, mpassword);
			if (data.result === 'success') {
				if (rememberEmail) {
					localStorage.setItem(SAVED_EMAIL_KEY, memail);
				} else {
					localStorage.removeItem(SAVED_EMAIL_KEY);
				}
				onLoggedIn(data.member);
			} else {
				setError(ERROR_MESSAGES[data.result] || '로그인에 실패했습니다.');
			}
		} catch (err) {
			setError('서버와 통신할 수 없습니다.');
		} finally {
			setSubmitting(false);
		}
	};

	return (
		<div className="login-wrap">
			<div className="login-stack">
				<div className="login-brand">
					<BrandMark />
					<span>행복ICT</span>
				</div>
				<form className="login-box" onSubmit={handleSubmit}>
					<h1>로그인</h1>
					<p className="login-subtitle">행복ICT 프로젝트 주간/정산/관리 시스템</p>
					<div className="login-msg">{error}</div>
					<input
						type="email"
						placeholder="이메일"
						autoComplete="username"
						required
						value={memail}
						onChange={(e) => setMemail(e.target.value)}
					/>
					<input
						type="password"
						placeholder="비밀번호"
						autoComplete="current-password"
						required
						value={mpassword}
						onChange={(e) => setMpassword(e.target.value)}
					/>
					<button type="submit" disabled={submitting}>{submitting ? '로그인 중...' : '로그인'}</button>
					<label className="login-remember">
						<input
							type="checkbox"
							checked={rememberEmail}
							onChange={(e) => setRememberEmail(e.target.checked)}
						/>
						이메일 저장
					</label>
				</form>
			</div>
		</div>
	);
}
