"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { parseAddress, type Address, type AddressErrors } from "@/lib/address";

export type AddressFormState = {
  status: "idle" | "success" | "error";
  message: string;
  address: Address;
  errors: AddressErrors;
};

export async function updateAddress(
  prevState: AddressFormState,
  formData: FormData,
): Promise<AddressFormState> {
  const session = await auth();
  if (!session?.user?.id) {
    return {
      ...prevState,
      status: "error",
      message: "Vous devez être connecté pour modifier votre adresse.",
      errors: {},
    };
  }

  const { address, errors } = parseAddress(formData);
  if (Object.keys(errors).length > 0) {
    return {
      status: "error",
      message: "Merci de corriger les champs indiqués.",
      address,
      errors,
    };
  }

  // Empty fields are stored as null so the address can be cleared.
  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      street: address.street || null,
      postalCode: address.postalCode || null,
      city: address.city || null,
      country: address.country || null,
    },
  });

  revalidatePath("/profil");

  return {
    status: "success",
    message: "Adresse enregistrée.",
    address,
    errors: {},
  };
}
