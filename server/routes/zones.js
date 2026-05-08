const router = require('express').Router();
const auth = require('../middleware/auth');
const { getZones, getZone, createZone, updateZone, deleteZone, getStats } = require('../controllers/zoneController');

router.use(auth);
router.get('/stats', getStats);
router.get('/', getZones);
router.get('/:id', getZone);
router.post('/', createZone);
router.put('/:id', updateZone);
router.delete('/:id', deleteZone);

module.exports = router;
