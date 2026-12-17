// 상단 탭 메뉴용 간단한 선 아이콘. 외부 아이콘 라이브러리를 추가하지 않고 인라인 SVG로 직접 그린다.
// 모두 20x20, stroke=currentColor라 버튼 글자색(평소 회색, 선택 시 흰색)을 그대로 따라간다.

const common = {
	width: 20,
	height: 20,
	viewBox: '0 0 20 20',
	fill: 'none',
	stroke: 'currentColor',
	strokeWidth: 1.7,
	strokeLinecap: 'round',
	strokeLinejoin: 'round'
};

export function IconDashboard() {
	return (
		<svg {...common}>
			<rect x="2.5" y="2.5" width="6.5" height="6.5" rx="1.2" />
			<rect x="11" y="2.5" width="6.5" height="6.5" rx="1.2" />
			<rect x="2.5" y="11" width="6.5" height="6.5" rx="1.2" />
			<rect x="11" y="11" width="6.5" height="6.5" rx="1.2" />
		</svg>
	);
}

export function IconHistory() {
	return (
		<svg {...common}>
			<circle cx="10" cy="10.5" r="7" />
			<path d="M10 6.5v4l3 2" />
			<path d="M7 2.3 4.3 4" />
		</svg>
	);
}

export function IconFolder() {
	return (
		<svg {...common}>
			<path d="M2.5 5.2c0-.7.6-1.2 1.2-1.2h3.6l1.6 1.8h7.4c.7 0 1.2.6 1.2 1.2v8c0 .7-.6 1.2-1.2 1.2H3.7c-.7 0-1.2-.6-1.2-1.2z" />
		</svg>
	);
}

export function IconPerson() {
	return (
		<svg {...common}>
			<circle cx="10" cy="6.3" r="3.3" />
			<path d="M3.3 17c.8-3.4 3.5-5.3 6.7-5.3s5.9 1.9 6.7 5.3" />
		</svg>
	);
}

export function IconEdit() {
	return (
		<svg {...common}>
			<path d="M12.3 3.6 16.4 7.7 6.9 17.2l-4.4.8.8-4.4z" />
			<path d="M10.9 5 15 9.1" />
		</svg>
	);
}

export function IconHelp() {
	return (
		<svg {...common}>
			<circle cx="10" cy="10" r="7.3" />
			<path d="M7.8 7.8c.2-1.1 1.1-1.9 2.3-1.9 1.3 0 2.3.9 2.3 2.1 0 1.6-2.1 1.6-2.3 3.1" />
			<circle cx="10" cy="14.1" r="0.9" fill="currentColor" stroke="none" />
		</svg>
	);
}
