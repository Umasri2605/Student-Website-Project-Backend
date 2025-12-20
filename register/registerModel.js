const mongoose = require("mongoose");

const registrationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
  username: String,
  email: String,
  mobilenumber: String,
  technology:String,
  totalFee: Number,
  amountPaid: Number,
  installmentType: String,
  status: { type: String, enum: ["active", "completed"], default: "active" }, 
  createdAt: { type: Date, default: Date.now },
  isNew: { type: Boolean, default: true }
});
var registerModel = mongoose.model("registerDetail", registrationSchema);
module.exports=registerModel;
