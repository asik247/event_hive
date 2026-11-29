import { Router } from "express";
import { event_controllar } from "./event.controllar";
import auth from "../../middleware/auth.middleware";
import { USER_ROLE } from "../../types/type";

const router = Router();

//* create_events
router.post("/",auth(USER_ROLE.organizer),event_controllar.create_events);

//* get all events
router.get("/",event_controllar.get_all_events);

//* get single event
router.get("/:id",event_controllar.get_single_event);

//! export
export const event_route = router;