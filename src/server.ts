import mongoose from "mongoose";
import app from "./app";
import { logger } from "./utils/logger";
import { config } from "./config";

const dbConnection = async () => {
  try {
    await mongoose.connect(config.database_url as string);
    logger.info("Database is connected");
    app.listen(config.port, async () => {
      logger.info(`Local: http://localhost:${config.port}`);
      logger.info(`Docs:  http://localhost:${config.port}/api/docs`);
    });
  } catch (error) {
    logger.error(error);
    logger.error("Database is not connected");
  }
};

dbConnection();