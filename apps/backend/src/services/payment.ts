import Stripe from 'stripe';
import { env } from '../config/env';
import { User } from '../models/User';
import { Subscription } from '../models/Subscription';
import { SubscriptionPlan, PLAN_FEATURES } from '@jomnikah/shared';

const stripe = new Stripe(env.STRIPE_SECRET_KEY);

const PRICE_IDS: Partial<Record<SubscriptionPlan, string>> = {
  premium: env.STRIPE_PRICE_PREMIUM,
  family: env.STRIPE_PRICE_FAMILY,
};

export async function createCheckoutSession(userId: string, plan: SubscriptionPlan): Promise<string> {
  const priceId = PRICE_IDS[plan];
  if (!priceId) throw new Error('Invalid plan');

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [{ price: priceId, quantity: 1 }],
    metadata: { userId, plan },
    success_url: `${env.CLIENT_URL}/subscription/success`,
    cancel_url: `${env.CLIENT_URL}/subscription`,
  });

  return session.url!;
}

export async function handleWebhook(payload: Buffer, sig: string): Promise<void> {
  const event = stripe.webhooks.constructEvent(payload, sig, env.STRIPE_WEBHOOK_SECRET);

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const { userId, plan } = session.metadata as { userId: string; plan: SubscriptionPlan };

    const stripeSubscription = await stripe.subscriptions.retrieve(session.subscription as string);
    const endDate = new Date(stripeSubscription.current_period_end * 1000);

    await Subscription.create({
      userId,
      plan,
      features: PLAN_FEATURES[plan],
      stripeSubscriptionId: session.subscription,
      stripeCustomerId: session.customer,
      startDate: new Date(),
      endDate,
      isActive: true,
    });

    await User.findByIdAndUpdate(userId, {
      'subscription.plan': plan,
      'subscription.features': PLAN_FEATURES[plan],
      'subscription.expiresAt': endDate,
    });
  }

  if (event.type === 'customer.subscription.deleted') {
    const sub = event.data.object as Stripe.Subscription;
    await Subscription.findOneAndUpdate({ stripeSubscriptionId: sub.id }, { isActive: false });
    const subscription = await Subscription.findOne({ stripeSubscriptionId: sub.id });
    if (subscription) {
      await User.findByIdAndUpdate(subscription.userId, {
        'subscription.plan': 'free',
        'subscription.features': [],
        'subscription.expiresAt': null,
      });
    }
  }
}
