import type { Request, Response } from "express";
import { auth_service } from "./auth.service";
import sendResponse from "../../utils/sendResponse";

//* signup_user
const signup_user = async (req: Request, res: Response) => {
  try {
    const result = await auth_service.signup_user(req.body);
    res.status(201).send({
      success: true,
      message: "User registered successfully",
      data: result,
    });
  } catch (error: any) {
    const statusCode = error?.statusCode ?? 500;

    res.status(statusCode).send({
      success: false,
      errors: [
        {
          error: statusCode === 500 ? "Internal server error" : error?.message,
          message: "Something went wrong during user registration.",
        },
      ],
    });
  }
};

//* login user
const login_user = async (req: Request, res: Response) => {
  try {
    const result = await auth_service.login_user(req.body);
  
    res.status(200).send({
      success: true,
      message: "Login successful",
      data: result,
    });

    //! reuseable response from uitls---sendResponse
    // sendResponse()


  } catch (error:any) {
    const statusCode = error?.statusCode || 500;
    res.status(statusCode).send({
        success:false,
         errors: [
        {
          error: statusCode === 500 ? "Internal server error" : error?.message,
          message: "Something went wrong during login.",
        },
      ],
    })
  }
};

//! export
export const auth_controllar = {
  signup_user,
  login_user,
};
