import { Request, Response, NextFunction } from "express";

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  console.error("Unhandled Error:", err);
  
  const status = err.status || 500;
  let message="Having and issue with the LLM, please try after sometime"
  if (status === "429"){
    message="You have exceed you daily limit"
  }
  else if(status === "500"){
    message="Having an issue with the server!"
  }
  const code = err.code || "INTERNAL_SERVER_ERROR";

  res.status(status).json({
    error: {
      message,
    }
  });
};
