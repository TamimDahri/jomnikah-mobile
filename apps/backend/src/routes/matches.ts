import { Router, Response } from 'express';
import { Match } from '../models/Match';
import { Profile } from '../models/Profile';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

router.post('/interest', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const { toUserId } = req.body as { toUserId: string };
  const fromUser = req.user!._id;

  const existing = await Match.findOne({ fromUser, toUser: toUserId });
  if (existing) {
    res.status(409).json({ message: 'Interest already sent' });
    return;
  }

  const match = await Match.create({ fromUser, toUser: toUserId, status: 'pending' });

  const mutualInterest = await Match.findOne({ fromUser: toUserId, toUser: fromUser, status: 'pending' });
  if (mutualInterest) {
    match.status = 'accepted';
    mutualInterest.status = 'accepted';
    await Promise.all([match.save(), mutualInterest.save()]);
    res.status(201).json({ match, mutualMatch: true });
    return;
  }

  res.status(201).json({ match, mutualMatch: false });
});

router.get('/', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const { status } = req.query as { status?: string };
  const userId = req.user!._id;

  const filter: Record<string, unknown> = {
    $or: [{ fromUser: userId }, { toUser: userId }],
  };
  if (status) filter.status = status;

  const matches = await Match.find(filter).sort({ createdAt: -1 }).lean();

  const enriched = await Promise.all(
    matches.map(async (m) => {
      const otherId = m.fromUser.toString() === userId.toString() ? m.toUser : m.fromUser;
      const profile = await Profile.findOne({ userId: otherId }).select('name photos country city persona purposeToNikah').lean();
      return { ...m, profile };
    })
  );

  res.json(enriched);
});

router.put('/:id', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const { status } = req.body as { status: 'accepted' | 'rejected' };
  const match = await Match.findById(req.params.id);

  if (!match || match.toUser.toString() !== req.user!._id.toString()) {
    res.status(403).json({ message: 'Not authorized' });
    return;
  }

  match.status = status;
  await match.save();
  res.json(match);
});

export default router;
