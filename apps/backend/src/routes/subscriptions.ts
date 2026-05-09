import { Router, Request, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { createCheckoutSession, handleWebhook } from '../services/payment';
import { SubscriptionPlan } from '@jomnikah/shared';

const router = Router();

router.post('/checkout', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const { plan } = req.body as { plan: SubscriptionPlan };
  const url = await createCheckoutSession(req.user!._id.toString(), plan);
  res.json({ url });
});

router.get('/status', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  res.json(req.user!.subscription);
});

router.post('/webhook', async (req: Request, res: Response): Promise<void> => {
  const sig = req.headers['stripe-signature'] as string;
  try {
    await handleWebhook(req.body as Buffer, sig);
    res.json({ received: true });
  } catch (err) {
    res.status(400).json({ message: 'Webhook error' });
  }
});

export default router;
