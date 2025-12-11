import Comment from "../models/Comment.js";

export const getVideoComments = async (req, res) => {
  try {
    const comments = await Comment.find({ videoId: req.params.videoId })
      .populate("userId", "username avatar")
      .sort({ createdAt: -1 });

    res.json(comments);
  } catch (error) {
    console.error("Get comments error:", error);
    res.status(500).json({
      message: "Error fetching comments",
      error: error.message,
    });
  }
};

export const addComment = async (req, res) => {
  try {
    const { videoId, text } = req.body;

    if (!text || !videoId) {
      return res.status(400).json({
        message: "Video ID and comment text are required",
      });
    }

    // Create comment
    const comment = await Comment.create({
      videoId,
      userId: req.user._id,
      text,
    });

    const populatedComment = await Comment.findById(comment._id).populate(
      "userId",
      "username avatar"
    );

    res.status(201).json(populatedComment);
  } catch (error) {
    console.error("Add comment error:", error);
    res.status(500).json({
      message: "Error adding comment",
      error: error.message,
    });
  }
};

export const updateComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    if (comment.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Not authorized to update this comment",
      });
    }

    // Update comment
    comment.text = req.body.text || comment.text;
    await comment.save();

    // Populate user data
    const updatedComment = await Comment.findById(comment._id).populate(
      "userId",
      "username avatar"
    );

    res.json(updatedComment);
  } catch (error) {
    console.error("Update comment error:", error);
    res.status(500).json({
      message: "Error updating comment",
      error: error.message,
    });
  }
};

export const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    if (comment.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Not authorized to delete this comment",
      });
    }

    // Delete comment
    await comment.deleteOne();

    res.json({ message: "Comment deleted successfully" });
  } catch (error) {
    console.error("Delete comment error:", error);
    res.status(500).json({
      message: "Error deleting comment",
      error: error.message,
    });
  }
};
