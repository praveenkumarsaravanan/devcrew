import { router } from '../router';
import { updateDocument, listDocuments } from '../documents/documentsService';

router.get('/documents', async (req, res) => res.json(await listDocuments(Number(req.query.limit) || undefined)));
router.patch('/documents/:id', async (req, res) => res.json(await updateDocument(req.params.id, req.body)));
