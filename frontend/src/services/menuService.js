import { authFetch } from './apiClient'

const BASE_URL = 'http://localhost:9000/api/products'

const response = await authFetch(BASE_URL)

export async function fetchProducts(){
	const response = await authFetch(BASE_URL)

	if(!response.ok){
		throw new Error(`Failed to fetch products (HTTP ${response.status})`)
	}

	return response.json()
}
