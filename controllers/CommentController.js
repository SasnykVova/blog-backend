import Comment from "../models/Comment.js";

export const getRecentCommnets = async (req, res) => {
  try {
    const recentComments = await Comment.find()
      .sort({ createdAt: -1 })
      .limit(3)
      .populate({
        path: "authorId",
        select: ["fullName", "avatarUrl", "_id"],
      })
      .lean();

    res.status(200).json(recentComments);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Get recent comments failed",
    });
  }
};

export const getCommentsByPostId = async (req, res) => {
  try {
    const { postId } = req.params;

    const comments = await Comment.find({ postId })
      .sort({ createdAt: 1 })
      .populate({
        path: "authorId",
        select: ["fullName", "avatarUrl", "_id"],
      })
      .lean();

    res.status(200).json(comments);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Get comments by post id failed!",
    });
  }
};

export const create = async (req, res) => {
  try {
    const postId = req.params.postId;
    const userId = req.userId;

    const { parentId, content } = req.body;

    if (parentId) {
      const parent = await Comment.findById(parentId);

      if (!parent) {
        return res.status(404).json({ message: "Parent comment not found" });
      }

      if (parent.parentId) {
        return res
          .status(400)
          .json({ message: "Only one level of replies allowed" });
      }
    }

    const comment = await Comment.create({
      postId,
      authorId: userId,
      content,
      parentId: parentId ?? null,
    });

    res.status(201).json(comment);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Create comment failed!",
    });
  }
};
