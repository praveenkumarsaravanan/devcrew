import { router } from '../router';
import { updateVehicle, listVehicles } from '../vehicles/vehiclesService';

router.get('/vehicles', async (req, res) => res.json(await listVehicles(Number(req.query.limit) || undefined)));
router.patch('/vehicles/:id', async (req, res) => res.json(await updateVehicle(req.params.id, req.body)));
