import { Router } from 'express';
const router = Router();
router.get('/statements', async (req,res)=>{ res.json([{id:'ps1', period_start:'2025-10-01', period_end:'2025-10-31', currency:'GBP', net:231.40}]); });
export default router;