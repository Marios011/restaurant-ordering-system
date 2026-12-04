import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import DashBoardPage from './pages/DashBoardPage'
import CreateOrderPage from './pages/CreateOrderPage'
import AdminPage from './pages/AdminPage'
import LoginPage from './pages/LoginPage'
import TablesPage from './pages/TablesPage'
import {fetchOrders, createOrder, deleteOrderById} from './services/orderService'
import {loginRequest, fetchProfile} from './services/authService'


function App() {
	
  const [orders, setOrders] = useState([])
  
   const deleteOrder= async(orderId)=>{
	  try{
		  await deleteOrderById(orderId)
		  const updatedOrders = await fetchOrders()
		  setOrders(updatedOrders)
	  }catch(error){
		  console.error('error deleting order:', error)
	  }
   }
   
   
   const [user, setUser]=useState(()=>{
	   const savedUser=localStorage.getItem('user')
	   if(!savedUser) return null
	   const parsed = JSON.parse(savedUser)
	   return parsed.expiresAt > Date.now() ? parsed : null
   })
   
   
   useEffect(() => {
	   if(!user?.token) return
	   fetchProfile(user.token).catch(() => logout())
   }, [])
  
  

  
  useEffect(()=>{
	  const loadOrders = async () =>{
		  try{
			  const data = await fetchOrders()
			  setOrders(data)
		  }catch(error){
			  console.error('Error fetching orders:', error)
		  }
	  }
	  
	  loadOrders()
	  
  }, [])
  
  
  
  
  
  const addOrder = async(orderData) => {
	  const createdOrder = await createOrder(orderData)
    if(!createdOrder?.id){
		throw new Error('The server did not confirm the saved order.')
	}
		setOrders((prevOrders)=> [...prevOrders, {...orderData, ...createdOrder, items: orderData.items}])
  }
  
  
  const payOrder=(orderId, paymentMethod)=>{
	  setOrders((prevOrders) =>
	   prevOrders.map((order)=>
		order.id===orderId
			?{
				...order,
				status: 'Paid',
				paymentMethod,
			}
			:order
	  )
	)  
  }
  
  
  const removeItemFromOrder = (orderId, itemIndex) => {
    setOrders((prevOrders) =>
    prevOrders.map((order) => {
      if (order.id !== orderId) return order

      const updatedItems = order.items.filter((_, index) => index !== itemIndex)
      const updatedTotal = updatedItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      )

      return {
        ...order,
        items: updatedItems,
        total: updatedTotal,
      }
    })
  )
}


const saveUser=(newUser)=>{
	localStorage.setItem('user', JSON.stringify(newUser))
	setUser(newUser)
}

const login= async(username, password)=>{
	
	try{
		const data = await loginRequest(username, password)
		saveUser({
			name: data.user.name,
			username: data.user.username,
			role: data.user.role.toLowerCase(),
			token: data.token,
			expiresAt: Date.now() + data.expiresIn
		})
		return true	
	}catch(error){
		console.error('Login error:', error)
		return false
	}
	
}


const logout=()=>{
	localStorage.removeItem('user')
	setUser(null)
}
  

  return (
    <BrowserRouter>
      <Navbar user={user} logout={logout} />
      <Routes>
		<Route path="/tables" element={user ? <TablesPage /> : <Navigate to="/login" />} />
	    <Route path="/login" element={user ? (<Navigate to={user.role==='admin' ? '/admin' : '/'} /> 
		    ):(
			  <LoginPage onLogin={login} />
			)
		  }
		/>
        <Route path="/" element={ user?.role === 'waiter'? (<DashBoardPage orders={orders} deleteOrder={deleteOrder} payOrder={payOrder} logout={logout}
            	removeItemFromOrder={removeItemFromOrder} /> 
				):(
				  <Navigate to="/login" />
				)
			} 
		/>
        <Route path="/create-order"
          element={ user?.role === 'waiter' ? (<CreateOrderPage addOrder={addOrder} />
		   ):(
		     <Navigate to="/login" />
		   )
		  } 
		/>
		<Route path="/admin" element={ user?.role === 'admin' ? ( <AdminPage orders={orders} logout={logout} />
		  ):( 
		    <Navigate to="/login" />
		  )
		 }
		/>

		<Route path="*" element={<Navigate to={user ? (user.role==='admin' ? '/admin' : '/') : '/login'} />} />
		
      </Routes>
    </BrowserRouter>
  )
}

export default App
