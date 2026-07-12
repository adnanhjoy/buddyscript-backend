import express from "express";
import { userRoutes } from "../modules/user/user.routes";
import { authRoutes } from "../modules/auth/auth.routes";
import { postRoutes } from "../modules/post/post.routes";
import { engagementRoutes } from "../modules/engagement/engagement.routes";

export const routes = express.Router();

const moduleRoutes = [
  {
    path: "/user",
    route: userRoutes,
  },
  {
    path: "/auth",
    route: authRoutes,
  },
  {
    path: "/posts",
    route: postRoutes,
  },
  {
    path: "/engagement",
    route: engagementRoutes,
  },
];

moduleRoutes.forEach((route) => routes.use(route.path, route.route));
