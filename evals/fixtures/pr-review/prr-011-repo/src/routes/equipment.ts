import { router } from '../router';
import { updateTool, listTools } from '../equipment/equipmentService';

router.get('/equipment', async (req, res) => res.json(await listTools(Number(req.query.limit) || undefined)));
router.patch('/equipment/:id', async (req, res) => res.json(await updateTool(req.params.id, req.body)));
