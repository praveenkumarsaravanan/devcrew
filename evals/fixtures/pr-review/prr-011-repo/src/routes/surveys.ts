import { router } from '../router';
import { updateSurvey, listSurveys } from '../surveys/surveysService';

router.get('/surveys', async (req, res) => res.json(await listSurveys(Number(req.query.limit) || undefined)));
router.patch('/surveys/:id', async (req, res) => res.json(await updateSurvey(req.params.id, req.body)));
