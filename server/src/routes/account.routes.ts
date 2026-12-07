import { Router } from 'express';
import {
  changePassword,
  createAddress,
  deleteAddress,
  listAddresses,
  updateProfile,
} from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  addressSchema,
  changePasswordSchema,
  updateProfileSchema,
} from '../validators/auth.validators.js';

export const accountRouter = Router();

accountRouter.use(requireAuth);

accountRouter.put('/profile', validateRequest(updateProfileSchema), asyncHandler(updateProfile));
accountRouter.put('/password', validateRequest(changePasswordSchema), asyncHandler(changePassword));
accountRouter.get('/addresses', asyncHandler(listAddresses));
accountRouter.post('/addresses', validateRequest(addressSchema), asyncHandler(createAddress));
accountRouter.delete('/addresses/:id', asyncHandler(deleteAddress));
