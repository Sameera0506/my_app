import {useEffect, useMemo, useState} from 'react'
import Cookies from 'js-cookie'
import {useNavigate} from 'react-router-dom'

import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'

import './index.css'

const apiUrl =
  'https://v9fes04dwf.execute-api.eu-north-1.amazonaws.com/api/referrals'

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null)
  const [referrals, setReferrals] = useState([])
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('desc')
  const [currentPage, setCurrentPage] = useState(1)

  const [isLoading, setIsLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')

  const navigate = useNavigate()

  const fetchReferrals = async (searchText = '', sortOrder = 'desc') => {
    setIsLoading(true)
    setErrorMsg('')

    try {
      const token = Cookies.get('jwt_token')

      let url = `${apiUrl}?sort=${sortOrder}`

      if (searchText.trim() !== '') {
        url += `&search=${searchText}`
      }

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          `${response.status} ${
            data.message || 'Failed to fetch referrals'
          }`,
        )
      }

      const parsedData = data.data || data
      setDashboardData({
  metrics: parsedData.metrics || [],
  serviceSummary:
    parsedData.serviceSummary || {},
  referral: parsedData.referral || {},
  referrals: parsedData.referrals || [],
})

      setDashboardData(parsedData)

      const referralsList = parsedData.referrals || []

      setReferrals(referralsList)
    } catch (error) {
      setErrorMsg(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchReferrals()
  }, [])

  useEffect(() => {
    const timerId = setTimeout(() => {
      fetchReferrals(search, sort)
      setCurrentPage(1)
    }, 500)

    return () => clearTimeout(timerId)
  }, [search, sort])

  const totalPages = Math.ceil(referrals.length / 10)

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * 10
    return referrals.slice(startIndex, startIndex + 10)
  }, [referrals, currentPage])

  const onCopy = text => {
    navigator.clipboard.writeText(text)
  }

  const formatDate = date =>
    date.replaceAll('-', '/')

  const formatProfit = amount =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(amount)

  const renderPagination = () => {
    if (totalPages <= 1) {
      return null
    }

    return (
      <div className="pagination-container">
        <button
          type="button"
          disabled={currentPage === 1}
          onClick={() => setCurrentPage(prev => prev - 1)}
        >
          Previous
        </button>

        {[...Array(totalPages)].map((each, index) => (
          <button
            type="button"
            key={index}
            className={
              currentPage === index + 1 ? 'active-page' : ''
            }
            onClick={() => setCurrentPage(index + 1)}
          >
            {index + 1}
          </button>
        ))}

        <button
          type="button"
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage(prev => prev + 1)}
        >
          Next
        </button>
      </div>
    )
  }

  if (isLoading) {
    return (
      <>
        <Navbar />
        <div className="loader-container">
          <p>Loading...</p>
        </div>
      </>
    )
  }

  if (errorMsg) {
    return (
      <>
        <Navbar />
        <div className="error-container" role="alert">
          <p>{errorMsg}</p>
        </div>
      </>
    )
  }

  const metrics =
    dashboardData?.metrics || []

  const serviceSummary =
    dashboardData?.serviceSummary || {}

  const referral =
    dashboardData?.referral || {}

  const from =
    referrals.length === 0
      ? 0
      : (currentPage - 1) * 10 + 1

  const to = Math.min(
    currentPage * 10,
    referrals.length,
  )

  return (
    <>
      <Navbar />

      <div className="dashboard-container">
        <h1>Referral Dashboard</h1>

        <p className="subtitle">
          Track your referrals, earnings, and partner
          activity in one place.
        </p>

        {/* Overview */}

        <section
          className="overview-section"
          aria-label="Overview metrics"
        >
          <h2>Overview</h2>

          <div className="metrics-grid">
            {metrics.map(metric => (
              <div
                className="metric-card"
                key={metric.id}
              >
                <h3>{metric.label}</h3>
                <p>{metric.value}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Service Summary */}

        <section
          className="summary-section"
          aria-label="Service summary"
        >
          <h2>Service summary</h2>

          <div className="summary-grid">
            <div>
              <p>Service</p>
              <h4>{serviceSummary.service}</h4>
            </div>

            <div>
              <p>Your Referrals</p>
              <h4>
                {serviceSummary.yourReferrals}
              </h4>
            </div>

            <div>
              <p>Active Referrals</p>
              <h4>
                {serviceSummary.activeReferrals}
              </h4>
            </div>

            <div>
              <p>Total Ref. Earnings</p>
              <h4>
                {serviceSummary.totalRefEarnings}
              </h4>
            </div>
          </div>
        </section>

        {/* Share Referral */}

        <section
          className="share-section"
          aria-label="Share referral"
        >
          <h2>Refer friends and earn more</h2>

          <div className="share-row">
            <div className="share-item">
              <label>Your Referral Link</label>

              <input
                type="text"
                value={referral.link || ''}
                readOnly
              />

              <button
                type="button"
                onClick={() =>
                  onCopy(referral.link)
                }
              >
                Copy
              </button>
            </div>

            <div className="share-item">
              <label>Your Referral Code</label>

              <input
                type="text"
                value={referral.code || ''}
                readOnly
              />

              <button
                type="button"
                onClick={() =>
                  onCopy(referral.code)
                }
              >
                Copy
              </button>
            </div>
          </div>
        </section>

        {/* Referrals */}

        <section className="table-section">
          <h2>All referrals</h2>

          <div className="controls">
            <input
              type="search"
              placeholder="Name or service…"
              aria-label="Search referrals"
              value={search}
              onChange={e =>
                setSearch(e.target.value)
              }
            />

            <label>
              Sort by date

              <select
                value={sort}
                onChange={e =>
                  setSort(e.target.value)
                }
              >
                <option value="desc">
                  Newest first
                </option>

                <option value="asc">
                  Oldest first
                </option>
              </select>
            </label>
          </div>

          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Service</th>
                <th>Date</th>
                <th>Profit</th>
              </tr>
            </thead>

            <tbody>
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan="4">
                    No matching entries
                  </td>
                </tr>
              ) : (
                paginatedData.map(item => (
                  <tr
                    key={item.id}
                    className="table-row"
                    onClick={() =>
                      navigate(
                        `/referral/${item.id}`,
                      )
                    }
                  >
                    <td>{item.name}</td>

                    <td>
                      {item.serviceName}
                    </td>

                    <td>
                      {formatDate(item.date)}
                    </td>

                    <td>
                      {formatProfit(item.profit)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {renderPagination()}

          <p className="entries-text">
            Showing {from}–{to} of{' '}
            {referrals.length} entries
          </p>
        </section>
      </div>

      <Footer />
    </>
  )
}

export default Dashboard