import {useState} from 'react'
import {Navigate, useNavigate} from 'react-router-dom'
import Cookies from 'js-cookie'

import './index.css'

const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  const navigate = useNavigate()

  const jwtToken = Cookies.get('jwt_token')

  if (jwtToken) {
    return <Navigate to="/" replace />
  }

  const onSubmitForm = async event => {
    event.preventDefault()

    const userDetails = {
      email,
      password,
    }

    try {
      const response = await fetch(
        'https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api/auth/signin',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(userDetails),
        },
      )

      const data = await response.json()

      if (response.ok) {
        const token = data.data.token

        Cookies.set('jwt_token', token, {
          expires: 7,
        })

        navigate('/', {replace: true})
      } else {
        setErrorMsg(data.message)
      }
    } catch (error) {
      setErrorMsg('Something went wrong')
    }
  }

  return (
    <div className="login-container">
      <form
        className="login-form"
        onSubmit={onSubmitForm}
      >
        <h1 className="login-logo">
          Go Business
        </h1>

        <p className="login-tagline">
          Sign in to open your referral dashboard.
        </p>

        <label htmlFor="email">
          Email
        </label>

        <input
          id="email"
          type="text"
          placeholder="you@example.com"
          value={email}
          onChange={event =>
            setEmail(event.target.value)
          }
        />

        <label htmlFor="password">
          Password
        </label>

        <input
          id="password"
          type="password"
          value={password}
          onChange={event =>
            setPassword(event.target.value)
          }
        />

        <button type="submit">
          Sign in
        </button>

        {errorMsg !== '' && (
          <p className="error-message">
            {errorMsg}
          </p>
        )}
      </form>
    </div>
  )
}

export default Login