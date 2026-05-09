import { Response, NextFunction } from 'express';
import { SubscriptionFeature } from '@jomnikah/shared';
import { AuthRequest } from './auth';

export function requireFeature(feature: SubscriptionFeature) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }
    if (!req.user.hasFeature(feature)) {
      res.status(403).json({
        message: 'Subscription required',
        feature,
        upgradeRequired: true,
      });
      return;
    }
    next();
  };
}
