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

// Letters (any language), digits, spaces and common address punctuation.
const ALLOWED = /^[\p{L}\p{M}\p{N} .,'’\-/#°()]*$/u;
const POSTAL_CODE = /^[\p{L}\p{N} \-]*$/u;

export type AddressErrors = Partial<Record<AddressField, string>>;

export function parseAddress(formData: FormData): {
  address: Address;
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

  return { address, errors };
}
