import jwt from "jsonwebtoken";

export default (req, res, next) => {
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }

  const token = req.headers.authorization?.replace(/Bearer\s?/, "");

  if (!token) {
    return res.status(401).json({ message: "Not authorized" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded._id;
    next();
  } catch {
    return res.status(403).json({ message: "No access" });
  }
};
