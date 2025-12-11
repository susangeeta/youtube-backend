import express from "express";
import {
  addComment,
  deleteComment,
  getVideoComments,
  updateComment,
} from "../controllers/commentController.js";
import { protect } from "../middleware/auth.middleware.js";
const router = express.Router();

router.get("/video/:videoId", getVideoComments);
router.post("/", protect, addComment);
router.put("/:id", protect, updateComment);
router.delete("/:id", protect, deleteComment);

export default router;
