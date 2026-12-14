import { authFetch } from './apiClient'


const BASE_URL = 'http://localhost:9000/api/orders'

const response = await authFetch(BASE_URL)


function normalizeOrder(order) {
	return {
		...order,
		items: (order.items || []).map((item) => ({
			...item,
			name: item.menuItemName ?? item.name,
			price: item.menuItemPrice ?? item.price,
		})),
	}
}

export async function fetchOrders(){
	const response = await authFetch(BASE_URL)
	
	if(!response.ok){
		throw new Error('Failed to fetch orders')
	}
	
	const orders = await response.json()
	return orders.map(normalizeOrder)
}


export async function createOrder(orderData){
	
	const response = await authFetch(BASE_URL, {
		method: 'POST',
		headers: {
			'Content-type': 'application/json',
		},
		body: JSON.stringify(orderData),
	})
	
	if(!response.ok){
		throw new Error(`Failed to create order (HTTP ${response.status})`)
	}
	
	return response.json()
}


export async function payOrderById(orderId, paymentMethod){
	const response = await authFetch(`${BASE_URL}/${orderId}/pay`, {
		method: 'PUT',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ paymentMethod }),
	})

	if(!response.ok){
		throw new Error(`Failed to pay order (HTTP ${response.status})`)
	}

	return response.json()
}



export async function removeOrderItem(orderId, itemId){
	const response = await authFetch(`${BASE_URL}/${orderId}/items/${itemId}`, {method: 'DELETE'})
	
	if(!response.ok){
		throw new Error(`Failed to remove item (HTTP ${response.status})`)
	}
	
	return response.json()
}


export async function deleteOrderById(orderId){
	const response = await authFetch(`${BASE_URL}/${orderId}`, {
		method: 'DELETE',
	})
	
	if(!response.ok){
		throw new Error('Failed to delete order')
	}
}



export async function addItemsToOrder(orderId, items){
	const response = await authFetch(`${BASE_URL}/${orderId}/items`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify(
			items.map(({ menuItemId, quantity, note }) => ({ menuItemId, quantity, note }))
		),
	})

	if(!response.ok){
		throw new Error(`Failed to add items (HTTP ${response.status})`)
	}

	return response.json()
}
