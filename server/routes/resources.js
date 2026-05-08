const router = require('express').Router();
const auth = require('../middleware/auth');
const { getResources, updateResource, getResourceSummary } = require('../controllers/resourceController');

router.use(auth);
router.get('/summary', getResourceSummary);
router.get('/', getResources);
router.put('/:id', updateResource);

module.exports = router;
