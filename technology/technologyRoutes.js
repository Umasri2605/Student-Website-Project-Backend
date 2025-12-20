const express = require("express");
const {
  addTechnology,
  deleteTechnology,
  getTechnologies,
  updateTechnology
} = require("./technologyControllers");

const router = express.Router();

router.post("/add", addTechnology);
router.get("/", getTechnologies);
router.delete("/:id", deleteTechnology);
router.put("/:id", updateTechnology);

module.exports = router;
