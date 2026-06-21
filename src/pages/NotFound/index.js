import {Link} from 'react-router-dom'

const NotFound = () => (
  <div
    style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
    }}
  >
    <h1>404 - Page Not Found</h1>

    <Link to="/">Back to dashboard</Link>
  </div>
)

export default NotFound