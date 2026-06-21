import {useEffect, useState} from 'react'
import {Link, useParams} from 'react-router-dom'
import Cookies from 'js-cookie'

import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'

import './index.css'

const ReferralDetails = () => {
  const {id} = useParams()

  const [referralData, setReferralData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isNotFound, setIsNotFound] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    const getReferralDetails = async () => {
      setIsLoading(true)

      try {
        const token = Cookies.get('jwt_token')

        const response = await fetch(
          `https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api/referrals?id=${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        )

        const data = await response.json()

        if (!response.ok) {
          setIsNotFound(true)
          return
        }

        const parsedData = data.data || data

        let referral = null

        // API may return a single object
        if (
          parsedData.id &&
          String(parsedData.id) === String(id)
        ) {
          referral = parsedData
        }

        // API may return referrals array
        if (
          !referral &&
          Array.isArray(parsedData.referrals)
        ) {
          referral = parsedData.referrals.find(
            each => String(each.id) === String(id),
          )
        }

        if (!referral) {
          setIsNotFound(true)
        } else {
          setReferralData(referral)
        }
      } catch (error) {
        setErrorMsg(error.message)
      } finally {
        setIsLoading(false)
      }
    }

    getReferralDetails()
  }, [id])

  const formatDate = date =>
    date.replaceAll('-', '/')

  const formatProfit = amount =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(amount)

  if (isLoading) {
    return (
      <>
        <Navbar />
        <div className="details-loader">
          <p>Loading...</p>
        </div>
      </>
    )
  }

  if (errorMsg) {
    return (
      <>
        <Navbar />
        <div className="details-error">
          <p>{errorMsg}</p>
        </div>
      </>
    )
  }

  if (isNotFound) {
    return (
      <>
        <Navbar />

        <div className="not-found-container">
          <h1>Referral not found</h1>

          <Link
            className="back-link"
            to="/"
          >
            ← Back to dashboard
          </Link>
        </div>

        <Footer />
      </>
    )
  }

  return (
    <>
      <Navbar />

      <div className="details-container">
        <h1>Referral Details</h1>

        <h2>{referralData.name}</h2>

        <dl className="details-card">
          <div className="detail-row">
            <dt>Referral ID</dt>
            <dd>{referralData.id}</dd>
          </div>

          <div className="detail-row">
            <dt>Service Name</dt>
            <dd>{referralData.serviceName}</dd>
          </div>

          <div className="detail-row">
            <dt>Date</dt>
            <dd>
              {formatDate(referralData.date)}
            </dd>
          </div>

          <div className="detail-row">
            <dt>Profit</dt>
            <dd>
              {formatProfit(referralData.profit)}
            </dd>
          </div>
        </dl>

        <Link
          className="back-link"
          to="/"
        >
          ← Back to dashboard
        </Link>
      </div>

      <Footer />
    </>
  )
}

export default ReferralDetails