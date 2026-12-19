export type AddressField = "street" | "postalCode" | "city" | "country";

export type Address = Record<AddressField, string>;

export const ADDRESS_FIELDS: {
  name: AddressField;
  label: string;
  maxLength: number;
  autoComplete: string;
}[] = [
  { name: "street", label: "Rue", maxLength: 200, autoComplete: "street-address" },
  { name: "postalCode", label: "Code postal", maxLength: 20, autoComplete: "postal-code" },
  { name: "city", label: "Ville", maxLength: 100, autoComplete: "address-level2" },
  { name: "country", label: "Pays", maxLength: 100, autoComplete: "country-name" },
];

export const EMPTY_ADDRESS: Address = {
  street: "",
  postalCode: "",
  city: "",
  country: "",
};

// Purpose of the address, shown under the form (RGPD D1).
export const ADDRESS_PURPOSE =
  "Utilisée uniquement pour vous envoyer par courrier une invitation à visiter notre magasin pour votre anniversaire.";

// Consent checkbox label (RGPD D6).
export const INVITE_CONSENT_LABEL =
  "Je souhaite recevoir par courrier une invitation à visiter le magasin pour mon anniversaire";

// Letters (any language), digits, spaces and common address punctuation.
const ALLOWED = /^[\p{L}\p{M}\p{N} .,'’\-/#°()]*$/u;
const POSTAL_CODE = /^[\p{L}\p{N} \-]*$/u;

export type AddressErrors = Partial<Record<AddressField | "inviteConsent", string>>;

export function isCompleteAddress(address: Address): boolean {
  return ADDRESS_FIELDS.every((field) => address[field.name] !== "");
}

export function parseAddress(formData: FormData): {
  address: Address;
  inviteConsent: boolean;
  errors: AddressErrors;
} {
  const address = { ...EMPTY_ADDRESS };
  const errors: AddressErrors = {};

  for (const field of ADDRESS_FIELDS) {
    const raw = formData.get(field.name);
    const value = typeof raw === "string" ? raw.trim().replace(/\s+/g, " ") : "";
    address[field.name] = value;

    if (value.length > field.maxLength) {
      errors[field.name] = `${field.maxLength} caractères maximum.`;
    } else if (!(field.name === "postalCode" ? POSTAL_CODE : ALLOWED).test(value)) {
      errors[field.name] = "Caractères non autorisés.";
    }
  }

  const inviteConsent = formData.get("inviteConsent") === "on";

  return { address, inviteConsent, errors };
}
