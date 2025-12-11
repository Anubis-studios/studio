import { Router } from 'express';
const router = Router();
router.get('/disputes', async (req,res)=>{ res.json([{id:'d1', status:'opened'}]); });
export default router;