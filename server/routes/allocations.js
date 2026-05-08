const router = require('express').Router();
const auth = require('../middleware/auth');
const { runAllocation, getAllocations, getAllocation } = require('../controllers/allocationController');

router.use(auth);
router.post('/', runAllocation);
router.get('/', getAllocations);
router.get('/:id', getAllocation);

module.exports = router;
