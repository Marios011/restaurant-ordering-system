const BASE_URL = 'http://localhost:9000/api/auth'


export async function loginRequest(username, password){
	
	const response = await fetch(`${BASE_URL}/login`,{
		method: 'POST',
		headers: { 'Content-Type': 'application/json'},
		body: JSON.stringify({username, password}),
	})
	
	
	if(!response.ok){
		throw new Error(`Login failed (HTTP ${response.status})`)
	}
	
	return response.json()
	
}




export async function fetchProfile(token){
	
	const response = await fetch(`${BASE_URL}/profile`,{
		headers: {Authorization: `Bearer ${token}`},
	})
	
	if(!response.ok){
		throw new Error(`Profile failed (HTTP ${response.status})`)
	}
	
	return response.json()
	
}