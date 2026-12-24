/** Everything about the restaurant that you are likely to change. */
export const site = {
  name: "Pietra",
  description: "Stone-baked pizza, ordered online. Pay with Google Pay or PhonePe.",
  hours: "Every day, 11 am to 11 pm",
  deliveryFee: 40,
  freeDeliveryOver: 599,
} as const;

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
