import { Router, Response } from 'express';
import { Message } from '../models/Message';
import { Match } from '../models/Match';
import { authenticate, AuthRequest } from '../middleware/auth';
import { requireFeature } from '../middleware/subscription';

const router = Router();

router.get('/:matchId', authenticate, requireFeature('chat'), async (req: AuthRequest, res: Response): Promise<void> => {
  const match = await Match.findById(req.params.matchId);
  const userId = req.user!._id.toString();

  if (!match || (match.fromUser.toString() !== userId && match.toUser.toString() !== userId)) {
    res.status(403).json({ message: 'Not authorized' });
    return;
  }

  const messages = await Message.find({ matchId: req.params.matchId })
    .sort({ createdAt: 1 })
    .limit(100)
    .lean();

  await Message.updateMany(
    { matchId: req.params.matchId, senderId: { $ne: userId }, read: false },
    { read: true }
  );

  res.json(messages);
});

export default router;
