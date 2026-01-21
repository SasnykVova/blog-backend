import PostModel from "../models/Post.js";

export const getPopularTags = async (_req, res) => {
  try {
    const tags = await PostModel.aggregate([
      { $unwind: "$tags" },
      {
        $group: {
          _id: "$tags",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    res.json(tags);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Get popular tags failed",
    });
  }
};

export const getAll = async (req, res) => {
  try {
    const { page = 1, limit = 12, sort = "new" } = req.query;

    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    const skip = (pageNumber - 1) * limitNumber;

    let sortOptions = {};

    if (sort === "popular") {
      sortOptions = { viewsCount: -1 };
    } else {
      sortOptions = { createdAt: -1 };
    }

    const [posts, totalCount] = await Promise.all([
      PostModel.find()
        .populate({
          path: "user",
          select: ["fullName", "avatarUrl", "_id"],
        })
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNumber)
        .lean(),

      PostModel.countDocuments(),
    ]);

    res.json({
      items: posts,
      totalCount,
      totalPages: Math.ceil(totalCount / limitNumber),
      currentPage: pageNumber,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Get all posts failed!",
    });
  }
};

export const getOne = async (req, res) => {
  try {
    const postId = req.params.id;

    const updatedPost = await PostModel.findByIdAndUpdate(
      postId,
      { $inc: { viewsCount: 1 } },
      { new: true }
    ).populate("user", "fullName avatarUrl");

    if (!updatedPost) {
      return res.status(404).json({ message: "Post not found!" });
    }

    res.json(updatedPost);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Get one posts failed!",
    });
  }
};

export const remove = async (req, res) => {
  try {
    const postId = req.params.id;

    const doc = await PostModel.findOneAndDelete({
      _id: postId,
    });

    if (!doc) {
      return res.status(404).json({
        message: "Post not found!",
      });
    }

    res.json({
      success: true,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Remove post failed!",
    });
  }
};

export const create = async (req, res) => {
  try {
    const doc = new PostModel({
      title: req.body.title,
      text: req.body.text,
      imageUrl: req.body.imageUrl,
      tags: req.body.tags,
      user: req.userId,
    });

    const post = await doc.save();

    res.json(post);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Create post failded!",
    });
  }
};

export const update = async (req, res) => {
  try {
    const postId = req.params.id;

    const updatedPost = await PostModel.findByIdAndUpdate(
      postId,
      {
        title: req.body.title,
        text: req.body.text,
        imageUrl: req.body.imageUrl,
        tags: req.body.tags,
        user: req.userId,
      },
      {
        new: true,
      }
    );

    if (!updatedPost) {
      return res.status(404).json({
        message: "Post not found!",
      });
    }

    res.json(updatedPost);
  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: "Update post failed!",
    });
  }
};
