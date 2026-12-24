"use server";
import { revalidatePath } from "next/cache";
import { isKitchen, signIn } from "@/lib/kitchen-auth";
import { applyTransition, transitions, type Transition } from "@/lib/orders";

export async function kitchenSignIn(_: string | null, form: FormData): Promise<string | null> {
  const result = await signIn(String(form.get("password") ?? ""));
  if (result === "ok") {
    revalidatePath("/kitchen");
    return null;
  }
  return {
    wrong: "That password isn't right.",
    locked: "Too many tries. Wait 10 minutes and try again.",
    unset: "Set KITCHEN_PASSWORD in the server's environment first.",
  }[result];
}

export async function moveOrder(token: string, step: Transition): Promise<void> {
  if (!(await isKitchen())) throw new Error("Not signed in");
  if (!Object.hasOwn(transitions, step)) throw new Error("Unknown step");
  applyTransition(token, step);
  revalidatePath("/kitchen");
  revalidatePath(`/order/${token}`);
}
