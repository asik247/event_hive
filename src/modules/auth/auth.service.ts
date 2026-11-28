import { pool } from "../../config/db";
import bcrypt from "bcryptjs";
import jwt from 'jsonwebtoken'
import type { Iusers } from "./auth.interface";
import { AppError } from "../../utils/AppError";
import { config } from "../../config/env";

//* signup_user
const signup_user = async (payload: Iusers) => {
  const { name, email, password, role } = payload;

  //* validation (400)
  if (!name || !email || !password) {
    throw new AppError(400, "Name, email and password are required");
  }
  if (role !== undefined && !["attendee", "organizer"].includes(role)) {
    throw new AppError(400, "Role must be attendee or organizer");
  }

  //* checked user already exist
  const is_user_exist = await pool.query(
    `
        SELECT * FROM users WHERE email = $1
    `,
    [email],
  );

  if (is_user_exist.rows.length > 0) {
    throw new AppError(409, "Email already registered");
  }

  //* hash password
  const hash_password = await bcrypt.hash(password, 10);

  //* insert user in neon_db
  const users = await pool.query(
    `
        INSERT INTO users (name,email,password,role) VALUES ($1,$2,$3,COALESCE($4,'attendee')) RETURNING id, name, email, role, created_at, updated_at
    `,
    [name, email, hash_password, role ?? null],
  );

  return users.rows[0];
};

//* login_user
const login_user = async (payload:{email:string,password:string}) =>{
    const {email,password} = payload;
    /**
     * 1.if db this email -- users exist then token genera
     * 2.plane password === hash_password (user.rows[0].password)
     * 3.generate Accesstoken + RefreshToken -- diffrent secret
    */
    if(!email || !password){
        throw new AppError(400,'Email and password are required')
    }
    const user = await pool.query(`
        SELECT * FROM users WHERE email = $1
    `,[email])
    const result = user.rows[0]
    if(user.rowCount === 0){
        throw new AppError (401,'invalid email or password')
    }
    const match_password = await bcrypt.compare(password,user.rows[0].password)

    if(!match_password){
        throw new AppError (401,'invalid email or password')
    }
    //* jwt payload
    const jwt_payload = {
        id:user.rows[0].id,
        email:user.rows[0].email,
        role:user.rows[0].role
    }
    // console.log('jwt payload',jwt_payload);
    //* generate Accesstoken
    const access_token = jwt.sign(jwt_payload,config.jwt_secret as string,{expiresIn:(config.jwt_expire_in ||'7d') as any})
    // console.log("access_token",access_token);
    //* return user + Accesstoken
    return {token:access_token,user:{
        id:result.id,
        name:result.name,
        email:result.email,
        role:result.role
    }}
}


//! export
export const auth_service = {
  signup_user,
  login_user
};
