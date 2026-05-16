const logger = require('../utils/logger')

let stripe = null
function getStripe() {
  if (stripe) return stripe
  if (!process.env.STRIPE_SECRET_KEY) return null
  try {
    stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)
    logger.info('Stripe initialized')
  } catch {
    logger.warn('Stripe not installed — payments disabled')
  }
  return stripe
}

const PLANS = {
  pro: {
    priceId: process.env.STRIPE_PRICE_PRO_MONTHLY,
    credits: 5000,
    name: 'Pro',
    price: 29,
  },
  enterprise: {
    priceId: process.env.STRIPE_PRICE_ENTERPRISE,
    credits: 999999,
    name: 'Enterprise',
    price: 199,
  },
}

async function createCheckoutSession(userId, userEmail, plan) {
  const stripeClient = getStripe()
  if (!stripeClient) throw new Error('Stripe not configured')

  const planConfig = PLANS[plan]
  if (!planConfig) throw new Error(`Unknown plan: ${plan}`)

  const session = await stripeClient.checkout.sessions.create({
    payment_method_types: ['card'],
    mode: 'subscription',
    customer_email: userEmail,
    line_items: [{ price: planConfig.priceId, quantity: 1 }],
    success_url: `${process.env.CLIENT_URL}/dashboard?upgraded=true`,
    cancel_url: `${process.env.CLIENT_URL}/dashboard?cancelled=true`,
    metadata: { userId, plan },
  })

  return { sessionId: session.id, url: session.url }
}

async function createPortalSession(stripeCustomerId) {
  const stripeClient = getStripe()
  if (!stripeClient) throw new Error('Stripe not configured')

  const session = await stripeClient.billingPortal.sessions.create({
    customer: stripeCustomerId,
    return_url: `${process.env.CLIENT_URL}/dashboard`,
  })

  return { url: session.url }
}

async function handleWebhook(rawBody, signature) {
  const stripeClient = getStripe()
  if (!stripeClient) return null

  const event = stripeClient.webhooks.constructEvent(
    rawBody,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET
  )

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object
      const { userId, plan } = session.metadata
      logger.info(`Payment complete: user=${userId} plan=${plan}`)
      // Update user plan + credits in DB
      return { event: 'subscription_created', userId, plan }
    }
    case 'customer.subscription.deleted': {
      const sub = event.data.object
      logger.info(`Subscription cancelled: ${sub.id}`)
      return { event: 'subscription_cancelled', subscriptionId: sub.id }
    }
    case 'invoice.payment_failed': {
      logger.warn(`Payment failed: ${event.data.object.id}`)
      return { event: 'payment_failed' }
    }
    default:
      return { event: event.type }
  }
}

async function addCredits(userId, amount) {
  // In production: update user.credits in MongoDB
  logger.info(`Credits added: user=${userId} amount=${amount}`)
  return { userId, creditsAdded: amount }
}

module.exports = {
  createCheckoutSession,
  createPortalSession,
  handleWebhook,
  addCredits,
  PLANS,
}
