import { Router, Request, Response } from 'express';
import { User } from '../models/User';
import { Profile } from '../models/Profile';
import { generateToken, authenticate, AuthRequest } from '../middleware/auth';
import { Persona } from '@jomnikah/shared';

const router = Router();

router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, phone, password, persona } = req.body as {
      email: string; phone: string; password: string; persona: Persona;
    };

    const existing = await User.findOne({ email });
    if (existing) {
      res.status(409).json({ message: 'Email already registered' });
      return;
    }

    const user = await User.create({ email, phone, password, persona });
    const token = generateToken(user._id.toString());
    res.status(201).json({ token, userId: user._id, persona });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed' });
  }
});

router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body as { email: string; password: string };
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      res.status(401).json({ message: 'Invalid credentials' });
      return;
    }
    const token = generateToken(user._id.toString());
    res.json({ token, userId: user._id, persona: user.persona, subscription: user.subscription });
  } catch {
    res.status(500).json({ message: 'Login failed' });
  }
});

router.get('/me', authenticate, async (req: AuthRequest, res: Response): Promise<void> => {
  const profile = await Profile.findOne({ userId: req.user!._id });
  res.json({ user: req.user, profile });
});

export default router;
