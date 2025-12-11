import { Router } from 'express';
const router = Router();
router.post('/tiers', async (req,res)=>{ res.status(201).json({tier_key:'standard', name:'Standard'}); });
export default router;