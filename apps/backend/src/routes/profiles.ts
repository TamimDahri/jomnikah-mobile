import { Router, Response } from 'express';
import { Profile } from '../models/Profile';
import { authenticate, AuthRequest } from '../middleware/auth';
import { Country } from '@jomnikah/shared';

const router = Router();

router.post('/', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const existing = await Profile.findOne({ userId: req.user!._id });
    if (existing) {
      res.status(409).json({ message: 'Profile already exists' });
      return;
    }
    const profile = await Profile.create({ ...req.body, userId: req.user!._id, persona: req.user!.persona });
    res.status(201).json(profile);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create profile' });
  }
});

router.put('/', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const profile = await Profile.findOneAndUpdate(
    { userId: req.user!._id },
    { ...req.body, lastSeen: new Date() },
    { new: true }
  );
  res.json(profile);
});

router.get('/browse', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const { country, purposeToNikah, page = '1' } = req.query as Record<string, string>;
  const persona = req.user!.persona;

  const targetPersona = persona === 'man' ? 'woman' : persona === 'woman' ? 'man' : null;
  if (!targetPersona) {
    res.status(400).json({ message: 'Mahram cannot browse directly' });
    return;
  }

  const filter: Record<string, unknown> = { persona: targetPersona, isActive: true };
  if (country) filter.country = country as Country;
  if (purposeToNikah) filter.purposeToNikah = purposeToNikah;

  const limit = 20;
  const skip = (parseInt(page) - 1) * limit;

  const profiles = await Profile.find(filter)
    .skip(skip)
    .limit(limit)
    .select('-netWorth')
    .lean();

  const canViewPhotos = req.user!.hasFeature('viewPhotos');

  const sanitized = profiles.map((p) => ({
    ...p,
    photos: p.photos.map((photo) => ({
      ...photo,
      url: canViewPhotos ? photo.url : photo.blurredUrl,
      isBlurred: !canViewPhotos,
    })),
  }));

  res.json({ profiles: sanitized, page: parseInt(page), hasMore: profiles.length === limit });
});

router.get('/:id', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const profile = await Profile.findById(req.params.id).lean();
  if (!profile) {
    res.status(404).json({ message: 'Profile not found' });
    return;
  }

  const canViewPhotos = req.user!.hasFeature('viewPhotos');
  const canViewNetWorth = req.user!.hasFeature('viewNetWorth');

  const sanitized = {
    ...profile,
    photos: profile.photos.map((photo) => ({
      ...photo,
      url: canViewPhotos ? photo.url : photo.blurredUrl,
      isBlurred: !canViewPhotos,
    })),
    netWorth: canViewNetWorth ? profile.netWorth : null,
    netWorthLocked: !canViewNetWorth && !!profile.netWorth,
  };

  res.json(sanitized);
});

export default router;
