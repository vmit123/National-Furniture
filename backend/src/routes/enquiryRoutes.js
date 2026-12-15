import { Router } from 'express';
import { getMyEnquiries, submitEnquiry } from '../controllers/enquiryController.js';
import { formLimiter } from '../middleware/rateLimiter.js';
import { validateBody } from '../middleware/validate.js';
import { enquirySchema } from '../utils/validators.js';

const router = Router();

router.get('/mine', getMyEnquiries);
router.post('/', formLimiter, validateBody(enquirySchema), submitEnquiry);

export default router;
