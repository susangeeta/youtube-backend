// backend/controllers/videoController.js
import Channel from "../models/Channel.js";
import Video from "../models/Video.js";

export const getAllVideos = async (req, res) => {
  try {
    const { search, category } = req.query;

    let query = {};

    // Search by title
    if (search) {
      query.title = { $regex: search, $options: "i" };
    }

    // Filter by category
    if (category && category !== "All") {
      query.category = category;
    }

    const videos = await Video.find(query)
      .populate("channelId", "channelName")
      .populate("uploader", "username avatar")
      .sort({ createdAt: -1 });

    res.json(videos);
  } catch (error) {
    console.error("Get videos error:", error);
    res.status(500).json({
      message: "Error fetching videos",
      error: error.message,
    });
  }
};

export const getVideoById = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id)
      .populate("channelId", "channelName subscribers")
      .populate("uploader", "username avatar");

    if (!video) {
      return res.status(404).json({ message: "Video not found" });
    }

    // Increment views
    video.views += 1;
    await video.save();

    res.json(video);
  } catch (error) {
    console.error("Get video error:", error);
    res.status(500).json({
      message: "Error fetching video",
      error: error.message,
    });
  }
};

export const createVideo = async (req, res) => {
  try {
    const { title, description, videoUrl, thumbnailUrl, channelId, category } =
      req.body;

    if (!title || !videoUrl || !channelId) {
      return res.status(400).json({
        message: "Please provide title, video URL, and channel ID",
      });
    }

    const channel = await Channel.findById(channelId);
    if (!channel) {
      return res.status(404).json({ message: "Channel not found" });
    }

    if (channel.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Not authorized to add videos to this channel",
      });
    }

    const video = await Video.create({
      title,
      description,
      videoUrl,
      thumbnailUrl,
      channelId,
      uploader: req.user._id,
      category: category || "All",
    });

    channel.videos.push(video._id);
    await channel.save();

    res.status(201).json(video);
  } catch (error) {
    console.error("Create video error:", error);
    res.status(500).json({
      message: "Error creating video",
      error: error.message,
    });
  }
};

export const updateVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({ message: "Video not found" });
    }

    if (video.uploader.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Not authorized to update this video",
      });
    }

    const updatedVideo = await Video.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json(updatedVideo);
  } catch (error) {
    console.error("Update video error:", error);
    res.status(500).json({
      message: "Error updating video",
      error: error.message,
    });
  }
};

export const deleteVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({ message: "Video not found" });
    }

    if (video.uploader.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Not authorized to delete this video",
      });
    }

    await Channel.findByIdAndUpdate(video.channelId, {
      $pull: { videos: video._id },
    });

    await video.deleteOne();

    res.json({ message: "Video deleted successfully" });
  } catch (error) {
    console.error("Delete video error:", error);
    res.status(500).json({
      message: "Error deleting video",
      error: error.message,
    });
  }
};

export const likeVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({ message: "Video not found" });
    }

    const userId = req.user._id;
    const alreadyLiked = video.likedBy.includes(userId);
    const alreadyDisliked = video.dislikedBy.includes(userId);

    if (alreadyLiked) {
      video.likedBy.pull(userId);
      video.likes -= 1;
    } else {
      video.likedBy.push(userId);
      video.likes += 1;

      if (alreadyDisliked) {
        video.dislikedBy.pull(userId);
        video.dislikes -= 1;
      }
    }

    await video.save();

    res.json({
      likes: video.likes,
      dislikes: video.dislikes,
      liked: !alreadyLiked,
      disliked: false,
    });
  } catch (error) {
    console.error("Like video error:", error);
    res.status(500).json({
      message: "Error liking video",
      error: error.message,
    });
  }
};

export const dislikeVideo = async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);

    if (!video) {
      return res.status(404).json({ message: "Video not found" });
    }

    const userId = req.user._id;
    const alreadyDisliked = video.dislikedBy.includes(userId);
    const alreadyLiked = video.likedBy.includes(userId);

    if (alreadyDisliked) {
      video.dislikedBy.pull(userId);
      video.dislikes -= 1;
    } else {
      video.dislikedBy.push(userId);
      video.dislikes += 1;

      if (alreadyLiked) {
        video.likedBy.pull(userId);
        video.likes -= 1;
      }
    }

    await video.save();

    res.json({
      likes: video.likes,
      dislikes: video.dislikes,
      liked: false,
      disliked: !alreadyDisliked,
    });
  } catch (error) {
    console.error("Dislike video error:", error);
    res.status(500).json({
      message: "Error disliking video",
      error: error.message,
    });
  }
};
