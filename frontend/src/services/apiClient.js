function getToken() {
	const saved = localStorage.getItem('user')
	return saved ? JSON.parse(saved).token : null
}

export function authFetch(url, options = {}) {
	const token = getToken()

	return fetch(url, {
		...options,
		headers: {
			...options.headers,
			...(token ? { Authorization: `Bearer ${token}` } : {}),
		},
	})
}