import { Router } from 'express';
const router = Router();
router.get('/:username/insights/overview', async (req,res)=>{ res.json({period:'28d', totals:{reach:42311, clicks:3812, follows:912, netFollows:760}}); });
export default router;