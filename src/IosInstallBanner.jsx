import { useEffect, useState } from 'react';

const DISMISS_KEY = 'wr-ios-install-dismissed';

// iOS Safari는 beforeinstallprompt 이벤트와 설치 배너를 지원하지 않는다(WebKit 자체 한계).
// 그래서 Android처럼 자동으로 "설치" 버튼이 뜨는 일은 없고, 사용자가 공유 메뉴에서
// 직접 "홈 화면에 추가"를 눌러야만 한다. 이 배너는 그 방법을 안내만 해준다.
function isIosSafariBrowserTab() {
	const ua = window.navigator.userAgent;
	const isIos = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
	const isStandalone = window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
	return isIos && !isStandalone;
}

export default function IosInstallBanner() {
	const [show, setShow] = useState(false);

	useEffect(() => {
		if (isIosSafariBrowserTab() && !localStorage.getItem(DISMISS_KEY)) {
			setShow(true);
		}
	}, []);

	if (!show) return null;

	const dismiss = () => {
		localStorage.setItem(DISMISS_KEY, '1');
		setShow(false);
	};

	return (
		<div className="ios-install-banner">
			<span>
				iOS에서는 설치 안내가 자동으로 뜨지 않습니다. 하단 공유 버튼(<strong>⬆️</strong>)을 누른 뒤{' '}
				<strong>"홈 화면에 추가"</strong>를 선택하세요.
			</span>
			<button type="button" onClick={dismiss} aria-label="닫기">✕</button>
		</div>
	);
}
