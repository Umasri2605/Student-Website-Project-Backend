const userModel = require("../user/userModel");

async function createDefaultAdmin() {
  try {
    const adminExists = await userModel.findOne({ role: "admin" });

    if (adminExists) {
      console.log("Admin already exists.");
      return;
    }

    const admin = new userModel({
      username: "Uma",
      email: "uma@gmail.com",
      mobilenumber: "8143820160",
      password: "Uma@123",  
      role: "admin",
    });

    await admin.save();

    console.log("Admin created");
  } catch (error) {
    console.error("Admin creation error:", error);
  }
}

module.exports = createDefaultAdmin;
