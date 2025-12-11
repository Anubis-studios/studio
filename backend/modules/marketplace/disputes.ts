import { Router } from 'express';
const router = Router();
router.post('/disputes', async (req,res)=>{ res.status(201).json({status:'opened'}); });
export default router;