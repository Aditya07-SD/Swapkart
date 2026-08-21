import cron from 'node-cron'
import orderModel from '../models/orderModel.js'

/**
 * Every minute, find orders whose 3-hour exchange window has passed and
 * flip them to isFinalized: true — that's the signal for the admin panel
 * (and anything else, e.g. a shipping integration) that the order is locked
 * and safe to move into fulfillment.
 *
 * Why a sweep instead of setTimeout per order: setTimeout only lives in
 * memory, so a server restart/redeploy silently loses track of pending
 * timers. A query-based sweep just asks MongoDB "what's overdue right now?"
 * on every tick, so it's correct no matter how many times the server restarts.
 *
 * Why findOneAndUpdate per order instead of one big updateMany: it keeps
 * the door open to trigger a per-order side effect (e.g. notify a shipping
 * queue) and, combined with the isFinalized:false condition, makes each
 * finalize atomic/idempotent — so it's safe even if you later run this on
 * more than one server instance (see backend README note).
 */
const startExchangeWindowJob = () => {
    cron.schedule('* * * * *', async () => {
        const now = Date.now()

        try {
            const overdueOrders = await orderModel.find({
                isFinalized: false,
                exchangeWindowExpiresAt: { $lte: now }
            }).select('_id')

            let finalizedCount = 0

            for (const { _id } of overdueOrders) {
                const updated = await orderModel.findOneAndUpdate(
                    { _id, isFinalized: false },
                    { isFinalized: true },
                    { new: true }
                )

                if (updated) {
                    finalizedCount += 1
                    // TODO: hook into fulfillment here if needed, e.g.
                    // notify a shipping queue or send a "your order is on its way" email
                }
            }

            if (finalizedCount > 0) {
                console.log(`[exchange-window] finalized ${finalizedCount} order(s) at ${new Date(now).toISOString()}`)
            }
        } catch (error) {
            console.log('[exchange-window] sweep job failed:', error)
        }
    })

    console.log('[exchange-window] finalize sweep scheduled (runs every minute)')
}

export default startExchangeWindowJob
