import "server-only";
import type { Order } from "./order";
import { table } from "./store";

export const orders = table("orders");
/** The customer sees everything about their order except the shop's private note. */
export const forCustomer = (o: Order): Order => ({ ...o, memo: undefined });
