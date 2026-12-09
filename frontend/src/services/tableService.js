import { authFetch } from './apiClient'

const BASE_URL = 'http://localhost:9000/api/tables'

const response = await authFetch(BASE_URL)

export async function fetchTables(){
	
	const response = await authFetch(BASE_URL)
	
	if(!response.ok){
		
		throw new Error(`Failed to fetch tables (HTTP ${response.status})`)
		
	}
	
	return response.json()
}