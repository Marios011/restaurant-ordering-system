import { Link } from 'react-router-dom';


function AdminSettingsPage(){
	
	return(
	
	<div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="outlined-text">
          Admin Settings
        </div>
        <Link className="btn btn-outline-dark" to="/">
          Back
        </Link>
      </div>
	</div>  
	
	
	);
	
	
	
}


export default AdminSettingsPage;