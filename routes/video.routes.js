import express from "express";

import {
  createVideo,
  deleteVideo,
  dislikeVideo,
  getAllVideos,
  getVideoById,
  likeVideo,
  updateVideo,
} from "../controllers/video.controllers.js";
import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", getAllVideos);
router.get("/:id", getVideoById);
router.post("/", protect, createVideo);
router.put("/:id", protect, updateVideo);
router.delete("/:id", protect, deleteVideo);
router.put("/:id/like", protect, likeVideo);
router.put("/:id/dislike", protect, dislikeVideo);

export default router;
