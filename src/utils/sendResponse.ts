import type { Response } from "express";

type ResponseType<T> = {
  statusCode: number;
  success: boolean;
  message: string;
  data?: T;
  error: any;
};

 const sendResponse = <T>(res: Response, data: ResponseType<T>) => {
  res.status(data.statusCode).send({
    statuCode: data.statusCode,
    success: data.success,
    message: data.message,
    data: data.data,
    error: data.error,
  });
};
export default sendResponse;
