const multer = require("multer");
const path = require("path");
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/screenshots/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
function fileFilter(req, file, cb) {
  if (file.mimetype === "image/jpeg" || file.mimetype === "image/png") {
    cb(null, true);
  } else {
    cb(new Error("Only JPG/PNG allowed"), false);
  }
}
const upload = multer({ storage, fileFilter });
exports.uploadMiddleware = upload.single("screenshot");
const paymentModel = require("./paymentModel");
const registerModel = require("../register/registerModel");
exports.addPayment = async (req, res) => {
  try {
    console.log("FILE RECEIVED:", req.file);
    const {
      registrationId,
      totalFee,
      amountPaid,
      due,
      paymentMode,
      notes
    } = req.body;
    const reg = await registerModel.findById(registrationId);
    if (!reg)
      return res.json({ message: "Registration not found" });
    const screenshotFile = req.file ? req.file.filename : null;
    const payment = await paymentModel.create({
      userId: req.user.id,
      registrationId,
      username: reg.username,
      totalFee:Number(reg.totalFee),
      amountPaid,
      due,
      paymentMode,
      notes,
      screenshot: screenshotFile,
      status: "pending",
      isNew:true,
    });
    const io = req.app.get("io");
    if (io) {
      const pendingCount = await paymentModel.countDocuments({
        status: "pending",
        isNew: true,
      });
      io.to("admins").emit("NEW_PAYMENT", {
        paymentId: payment._id,
        username: payment.username,
        amountPaid: payment.amountPaid,
        mobilenumber: req.user.mobilenumber, 
        technology: reg.technology,
        screenshot: payment.screenshot,
        pendingCount,
      });
    }
    res.json({
      message: "Payment request submitted for admin approval",
      payment
    });
  } catch (err) {
    res.json({ error: err.message });
  }
};

exports.approvePayment = async (req, res) => {
  try {
    const payment = await paymentModel.findById(req.params.id);
    if (!payment) return res.json({ success: false, message: "Not found" });
    payment.status = "approved";
    payment.isNew = false;
    await payment.save();
    const reg = await registerModel.findById(payment.registrationId);
    if (reg) {
      reg.amountPaid = Number(reg.amountPaid || 0) + Number(payment.amountPaid || 0);
      reg.totalFee = Number(reg.totalFee) 
      reg.installmentType = Number(reg.installmentType || 0) - 1;
      if (reg && reg.installmentType) {
      const currentInstallments = parseInt(reg.installmentType, 10) || 0;
      const updatedInstallments =
        currentInstallments > 0 ? currentInstallments - 1 : 0;
      reg.installmentType = `${updatedInstallments}installments`;
      }
      await reg.save();
    }
    const io = req.app.get("io");
    const userId = payment.userId?.toString();
    if (io && userId) {
      io.to(userId).emit("paymentApproved", {
        paymentId: payment._id,
        technology: reg?.technology
      });
    }
      if (io) {
      io.to("admins").emit("PAYMENT_UPDATED", {
        paymentId: payment._id,
        status: "approved",
        username: payment.username,
        amountPaid: payment.amountPaid
      });
    }
    res.json({ success: true, message: "Approved" });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
}; 

exports.pendingPayments = async (req, res) => {
  try {
    const payments = await paymentModel
      .find({ status: "pending" })
      .populate("userId", "username email mobilenumber")
      .populate("registrationId", "technology totalFee");
      const formatted = payments.map((p) =>{
        console.log("p.isNew",p.isNew);
        return {
        _id: p._id,
        username: p.username,
        amountPaid: p.amountPaid,
        screenshot: p.screenshot,
        isNew: p.isNew,
        technology: p.registrationId?.technology || "-",
        mobile: p.userId?.mobilenumber || "-",
      }});
    res.json({ success: true, 
      pending: formatted,
      newCount: payments.filter((p) => p.isNew).length,
    });
  } catch (err) {
    res.json({ success: false, error: err.message });
  }
};


exports.rejectPayment = async (req, res) => {
  try {
    const payment = await paymentModel.findById(req.params.id);
    if (!payment) {
      return res.json({ success: false, message: "Not found" });
    }
    if (payment.status === "approved") {
      return res.json({
        success: false,
        message: "Approved payment cannot be rejected"
      });
    }
    payment.status = "rejected";
    payment.isNew = false;
    await payment.save();
    const io = req.app.get("io");
    const userId = payment.userId?.toString();
    if (io && userId) {
      io.to(userId).emit("paymentRejected", {
        paymentId: payment._id,
        reason: req.body?.reason || "Payment rejected"
      });
    }
    if (io) {
      io.to("admins").emit("PAYMENT_UPDATED", {
        paymentId: payment._id,
        status: "rejected",
        username: payment.username,
        amountPaid: payment.amountPaid
      });
    }
    res.json({ success: true, message: "Rejected successfully" });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};

exports.allPayments = async (req, res) => {
  try {
    const payments = await paymentModel
      .find()
      .sort({ createdAt: -1 })
      .populate("userId", "username mobilenumber")
      .populate("registrationId", "technology totalFee");
    res.json({ success: true, data: payments });
  } catch (err) {
    res.json({ success: false, message: err.message });
  }
};
exports.getUserPayments = async (req, res) => {
  try {
    const userId = req.params.userId;

    const payments = await paymentModel
      .find({ userId }) 
      .populate("registrationId");

    res.json({
      success: true,
      payments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch payments",
    });
  }
};

exports.clearNewPayments = async (req, res) => {
  try {
    await paymentModel.updateMany(
      { status: "pending", isNew: true },
      { $set: { isNew: false } }
    );
    res.json({ success: true });
  } catch (err) {
    res.json({ success: false });
  }
};