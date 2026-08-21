import React, { useEffect, useState } from 'react'

// Formats milliseconds as "2h 59m 40s"
const formatRemaining = (ms) => {
  if (ms <= 0) return '0h 0m 0s'
  const h = Math.floor(ms / 3600000)
  const m = Math.floor((ms % 3600000) / 60000)
  const s = Math.floor((ms % 60000) / 1000)
  return `${h}h ${m}m ${s}s`
}

/**
 * Shown under an order line while it's still inside its 3-hour exchange
 * window. Ticks down locally for a smooth UI, but every action (exchange /
 * cancel) is validated again on the server — so a stale client clock can
 * never let someone act after the real deadline.
 */
const ExchangeWindow = ({ item, onExchange, onCancel, onExpire }) => {
  const [remaining, setRemaining] = useState(item.exchangeWindowExpiresAt - Date.now())
  const [selectedSize, setSelectedSize] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setRemaining(item.exchangeWindowExpiresAt - Date.now())
    const interval = setInterval(() => {
      setRemaining((prev) => {
        const next = prev - 1000
        if (next <= 0) {
          clearInterval(interval)
          onExpire && onExpire()
          return 0
        }
        return next
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [item.exchangeWindowExpiresAt])

  if (item.isFinalized || remaining <= 0) return null

  const otherSizes = (item.sizes || []).filter((s) => s !== item.size)
  const exchangesLeft = (item.maxExchangesAllowed ?? 1) - (item.exchangeCount ?? 0)

  const handleExchange = async () => {
    if (!selectedSize) return
    setBusy(true)
    await onExchange(selectedSize)
    setBusy(false)
  }

  const handleCancel = async () => {
    if (!window.confirm('Cancel this order?')) return
    setBusy(true)
    await onCancel()
    setBusy(false)
  }

  return (
    <div className='mt-3 border rounded-sm p-3 bg-yellow-50 text-sm flex flex-col sm:flex-row sm:items-center gap-3'>
      <p className='text-gray-700'>
        You can still change this order for <span className='font-medium'>{formatRemaining(remaining)}</span>
      </p>

      {exchangesLeft > 0 && otherSizes.length > 0 && (
        <div className='flex items-center gap-2'>
          <select
            value={selectedSize}
            onChange={(e) => setSelectedSize(e.target.value)}
            className='border px-2 py-1 rounded-sm text-sm'
            disabled={busy}
          >
            <option value=''>Change size...</option>
            {otherSizes.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <button
            onClick={handleExchange}
            disabled={!selectedSize || busy}
            className='border px-3 py-1 text-sm rounded-sm bg-black text-white disabled:opacity-40 cursor-pointer'
          >
            Exchange
          </button>
        </div>
      )}

      <button
        onClick={handleCancel}
        disabled={busy}
        className='border px-3 py-1 text-sm rounded-sm cursor-pointer disabled:opacity-40'
      >
        Cancel order
      </button>
    </div>
  )
}

export default ExchangeWindow
