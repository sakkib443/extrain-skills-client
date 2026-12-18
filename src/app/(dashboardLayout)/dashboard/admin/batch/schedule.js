import { WEEKDAYS } from "./batchShared";

export const sortDays = (days) => [...days].sort((a, b) => WEEKDAYS.indexOf(a) - WEEKDAYS.indexOf(b));
