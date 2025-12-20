const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
  registrationId: { type: mongoose.Schema.Types.ObjectId, ref: "registerDetail", required: true },
  username: String,
  totalFee: Number,
  mobile:String,
  amountPaid: Number,
  due: Number,
  paymentMode: String,
  notes: String,
  screenshot: String,
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
  isNew: { type: Boolean,default: true},
  createdAt: { type: Date, default: Date.now }
});

const paymentModel = mongoose.model("paymentDetail", paymentSchema);
 module.exports=paymentModel;
