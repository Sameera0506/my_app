import Cookies from 'js-cookie'
import {Link, useNavigate} from 'react-router-dom'

import './index.css'

const Navbar = () => {
  const navigate = useNavigate()

  const onLogout = () => {
    Cookies.remove('jwt_token')
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <Link className="logo" to="/">
        Go Business
      </Link>

      <div>
        <Link className="nav-link" to="/">
          Home
        </Link>

        <button
          className="logout-btn"
          type="button"
          onClick={onLogout}
        >
          Log out
        </button>
      </div>
    </nav>
  )
}

export default Navbar