import jwt from "jsonwebtoken";

export default (req, res, next) => {
  if (req.method === "OPTIONS") {
    return next();
  }

  const token = (req.headers.authorization || "").replace(/Bearer\s?/, "");

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.userId = decoded._id;
      next();
    } catch (error) {
      console.log(error);
      return res.status(403).json({
        message: "No access",
      });
    }
  } else {
    return res.status(401).json({
      message: "Non authorized",
    });
  }

  console.log(token);
};
