import express from "express";
import {
  createChannel,
  getChannel,
  getUserChannels,
  updateChannel,
} from "../controllers/channelController.js";
import { protect } from "../middleware/auth.middleware.js";
const router = express.Router();

router.post("/", protect, createChannel);
router.get("/:id", getChannel);
router.put("/:id", protect, updateChannel);
router.get("/user/:userId", getUserChannels);

export default router;
