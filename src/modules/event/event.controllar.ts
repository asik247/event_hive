import type { Request, Response } from "express";
import { event_service } from "./event.service";

//* create_events
const create_events = async (req: Request, res: Response) => {
  try {
    const organizer_id = req.user!.id;
    const result = await event_service.create_events(req.body, organizer_id);

    res.status(201).send({
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error: any) {
    const statusCode = error?.statusCode || 500;
    res.status(statusCode).send({
      success: false,
      message: statusCode === 500 ? "Internal server error" : error.message,
    });
  }
};

//* get_all_events
const get_all_events = async (req: Request, res: Response) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search.trim() : undefined;

    const result = await event_service.get_all_events(search);

    res.status(200).send({
      success: true,
      message: "Events retrieved successfully",
      data:result
    });
  } catch (error:any) {
    const statusCode = error?.statusCode || 500;
    res.status(statusCode).send({
      success:false,
      message:statusCode === 500 ? "Internal server error" : error?.message
    })
  }
};

//* get_single_event
const get_single_event = async (req: Request, res: Response) => {
  try {
    const {id} = req.params;
    
    const result = await event_service.get_single_event(Number(id));

    res.status(200).send({
      success: true,
      message: "Event retrieved successfully",
      data:result
    });
  } catch (error:any) {
    const statusCode = error?.statusCode || 500;
    res.status(statusCode).send({
      success:false,
      message:statusCode === 500 ? "Internal server error" : error?.message
    })
  }
};

//! export
export const event_controllar = {
  create_events,
  get_all_events,
  get_single_event
};
