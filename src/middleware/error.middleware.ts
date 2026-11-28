import type { NextFunction, Request, Response } from "express";

 const global_error_handler = (error:any,req:Request,res:Response,next:NextFunction)=>{
    console.error(error.stack); // Log the error
  const statusCode = error?.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: error.message || "Internal Server Error",
  });
}
export default global_error_handler