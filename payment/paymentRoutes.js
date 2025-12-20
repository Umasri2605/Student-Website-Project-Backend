const express = require("express");
const router = express.Router();

const paymentController = require("./paymentControllers");
const userAuth = require("../middleware/userAuth");
const adminAuth = require("../middleware/adminAuth");

router.post("/add",userAuth,paymentController.uploadMiddleware,paymentController.addPayment);
router.get("/pending", adminAuth, paymentController.pendingPayments);
router.put("/approve/:id", adminAuth, paymentController.approvePayment);
router.put("/reject/:id", adminAuth, paymentController.rejectPayment);
router.get("/all", adminAuth, paymentController.allPayments);
router.put("/clear-new", adminAuth, paymentController.clearNewPayments);
router.get("/user/:userId", userAuth, paymentController.getUserPayments);
module.exports = router;