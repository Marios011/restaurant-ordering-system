function getToken() {
	const saved = localStorage.getItem('user')
	return saved ? JSON.parse(saved).token : null
}

export async function authFetch(url, options = {}) {
	const token = getToken()

	const response = await fetch(url, {
		...options,
		headers: {
			...options.headers,
			...(token ? { Authorization: `Bearer ${token}` } : {}),
		},
	})

	if (response.status === 401 && token) {
		window.dispatchEvent(new Event('auth:unauthorized'))
	}

	return response
}