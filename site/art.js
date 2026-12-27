// SVG shapes shared by the English and Japanese page templates.
export const art = {
	dial: `
		<circle r="178"/>
		<circle r="138" stroke-dasharray="2 5"/>
		<path stroke-dasharray="7 5" d="M-255 0H255M0-195V195"/>
		<circle r="176" stroke-width="4" pathLength="1200" stroke-dasharray="1 9"/>
		<circle r="173" stroke-width="10" pathLength="1200" stroke-dasharray="1.5 48.5"/>
		<g class="dial-points" stroke="none">
			<circle cy="-178" r="3.6"/>
			<circle cx="178" r="3.6"/>
		</g>
	`,
	orca: `
		<defs>
			<linearGradient id="water" x1="0" x2="0.2" y1="0" y2="1">
				<stop stop-color="#2072ee" stop-opacity="0"/>
				<stop offset=".61" stop-color="#2072ee" stop-opacity=".42"/>
				<stop offset="1" stop-color="#2072ee" stop-opacity=".12"/>
			</linearGradient>
		</defs>
		<g fill="none" stroke="url(#water)" transform="rotate(-5 219 464)">
			<ellipse cx="219" cy="464" rx="65" ry="14"/>
			<ellipse cx="219" cy="464" rx="104" ry="23"/>
			<ellipse cx="219" cy="464" rx="151" ry="34"/>
			<ellipse cx="219" cy="464" rx="208" ry="47" opacity=".82"/>
			<ellipse cx="219" cy="464" rx="275" ry="62" opacity=".6"/>
			<ellipse cx="219" cy="464" rx="352" ry="80" opacity=".4"/>
			<ellipse cx="219" cy="464" rx="439" ry="100" opacity=".22"/>
		</g>
		<svg x="45" y="25" width="580" height="510" viewBox="215 160 584 498">
			<image href="/art/carmind.svg" width="1024" height="1024"/>
		</svg>
	`,
	hand: `
		<g class="hand" fill="#1f211e" stroke="#cfcfc4" stroke-linejoin="round" stroke-linecap="round">
			<path d="M133 290q-3-28-16-45l-30-48-35-44q-5-13 10-15t39 24l15 11-27-93q-2-15 11-17t16 12l23 67-7-98q0-14 13-14 13 0 14 14l9 90 12-82q3-14 14-12t11 15l-9 93 23-54q5-11 16-6 9 4 5 18l-21 72q-5 43-13 61t-3 51" fill-opacity=".75" stroke-width="1.4"/>
			<defs>
				<marker id="joint" markerWidth="10" markerHeight="10" refX="5" refY="5"><circle cx="5" cy="5" r="3.6" stroke="#f9bd90" stroke-width="1.3" fill="#382f28"/></marker>
			</defs>
			<path fill="none" stroke="#aaa895" marker-start="url(#joint)" marker-mid="url(#joint)" marker-end="url(#joint)" d="M167 259 120 207 101 180 80 157 60 146M167 259 131 159 119 124 109 95 102 76M167 259 156 151 151 102 148 69 145 44M167 259 182 151 187 107 190 77 194 53M167 259 205 165 216 137 223 120 230 99"/>
		</g>
		<g class="palm-menu">
			<rect x="99" y="151" rx="4" width="138" height="57" fill="#c85622"/>
			<g stroke="#fff0df" fill="none" stroke-width="1.7" stroke-linejoin="round">
				<path d="M117 168h13l6 6v17h-19zM130 168v7h6m-15 5h11m-11 5h8"/>
				<path d="M157 174l11-6 11 6v12l-11 6-11-6zM157 174l11 6 11-6m-11 6v12"/>
				<path d="M198 172h23v17h-23zM198 177h23m-11 0v12"/>
			</g>
		</g>
	`,
	mountains: `
		<path d="M0 36 30 1l10 12L50 1l30 35H68L50 14l-4 5 14 17H48L30 14 12 36Z" fill="currentColor"/>
		<path d="M20 36l10-12 10 12Z" fill="#ef601e"/>
	`,
};
