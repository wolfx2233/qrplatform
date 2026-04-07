import { Router } from 'express';
import {
  startSession,
  cancelSession,
  getSessionStatus,
} from '../controllers/session.controller.js';

import {
  validateStartSession,
  validateCancelSession
} from '../middleware/validation.middleware.js';

import {
  requireActiveSubscription
} from '../middleware/subscription.enforce.middleware.js'
const router = Router();

// requireActiveSubscription

router.post('/start', validateStartSession, startSession);
router.post('/cancel', validateCancelSession, cancelSession);
router.get('/:id', getSessionStatus);

export default router;
