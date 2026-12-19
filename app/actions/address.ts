"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  isCompleteAddress,
  parseAddress,
  type Address,
  type AddressErrors,
} from "@/lib/address";

export type AddressFormState = {
  status: "idle" | "success" | "error";
  message: string;
  address: Address;
  inviteConsent: boolean;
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

  const { address, inviteConsent: consentRequested, errors } = parseAddress(formData);

  const current = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { lastName: true, inviteConsent: true },
  });

  // Consent requires a last name and a complete address to send the letter (RGPD D2, D6).
  const complete = isCompleteAddress(address);
  if (consentRequested && (!complete || !current?.lastName)) {
    errors.inviteConsent = !current?.lastName
      ? "Renseignez votre nom dans votre profil pour recevoir une invitation."
      : "Renseignez une adresse complète pour recevoir une invitation.";
  }

  if (Object.keys(errors).length > 0) {
    return {
      status: "error",
      message: "Merci de corriger les champs indiqués.",
      address,
      inviteConsent: consentRequested,
      errors,
    };
  }

  // An incomplete or cleared address withdraws the consent automatically.
  const inviteConsent = consentRequested && complete;
  const wasConsenting = current?.inviteConsent ?? false;
  const now = new Date();

  // Empty fields are stored as null so the address can be cleared.
  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      street: address.street || null,
      postalCode: address.postalCode || null,
      city: address.city || null,
      country: address.country || null,
      inviteConsent,
      // Keep proof of when consent was given and withdrawn.
      ...(inviteConsent && !wasConsenting ? { inviteConsentGivenAt: now } : {}),
      ...(!inviteConsent && wasConsenting ? { inviteConsentWithdrawnAt: now } : {}),
    },
  });

  revalidatePath("/profil");

  return {
    status: "success",
    message:
      wasConsenting && !inviteConsent
        ? "Adresse enregistrée. Vous ne recevrez plus d'invitation par courrier."
        : "Adresse enregistrée.",
    address,
    inviteConsent,
    errors: {},
  };
}
