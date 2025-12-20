const technologyModel = require("../technology/technologyModel");

const addTechnology = async (req, res) => {
  try {
    const { technology, description, image, topics, totalFee, amountPaid, installmentType } = req.body;

    if (!technology) {
      return res.json({ message: "Technology name is required" });
    }

    const remainingFee = totalFee && amountPaid ? totalFee - amountPaid : 0;

    const tech = new technologyModel({
      technology,
      description,
      image,
      topics,
      totalFee: totalFee || 0,
    });

    await tech.save();

    res.json({
      message: "Technology added successfully",
      tech: tech,
    });
  } catch (err) {
    res.json({
      message: "Error adding technology",
      error: err.message,
    });
  }
};


const getTechnologies = async (req, res) => {
  try {
    const list = await technologyModel.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.json({
      message: "Error fetching technologies",
      error: err.message,
    });
  }
};

const deleteTechnology = async (req, res) => {
  try {
    const { id } = req.params;

    const tech = await technologyModel.findByIdAndDelete(id);

    if (!tech) {
      return res.json({ message: "Technology not found" });
    }

    res.json({ message: "Technology deleted successfully" });
  } catch (err) {
    res.json({
      message: "Error deleting technology",
      error: err.message,
    });
  }
};

const updateTechnology = async (req, res) => {
  try {
    const { id } = req.params;

    const updated = await technologyModel.findByIdAndUpdate(id, req.body, {
      new: true,
    });

    if (!updated) {
      return res.json({ message: "Technology not found" });
    }

    res.json({
      message: "Technology updated successfully",
      updated,
    });
  } catch (err) {
    res.json({
      message: "Error updating technology",
      error: err.message,
    });
  }
};

module.exports = {
  addTechnology,
  getTechnologies,
  deleteTechnology,
  updateTechnology
};
