"use client";

import { useActionState } from "react";
import { updateAddress, type AddressFormState } from "@/app/actions/address";
import { ADDRESS_FIELDS, type Address } from "@/lib/address";

export default function AddressForm({ initialAddress }: { initialAddress: Address }) {
  const initialState: AddressFormState = {
    status: "idle",
    message: "",
    address: initialAddress,
    errors: {},
  };
  const [state, formAction, pending] = useActionState(updateAddress, initialState);

  return (
    <form action={formAction} className="addrForm" noValidate>
      {ADDRESS_FIELDS.map((field) => {
        const error = state.errors[field.name];
        const id = `addr-${field.name}`;
        return (
          <div className="addrField" key={field.name}>
            <label htmlFor={id}>{field.label}</label>
            <input
              id={id}
              name={field.name}
              type="text"
              defaultValue={state.address[field.name]}
              maxLength={field.maxLength}
              autoComplete={field.autoComplete}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${id}-error` : undefined}
            />
            {error && (
              <span id={`${id}-error`} className="addrError">
                {error}
              </span>
            )}
          </div>
        );
      })}
      <button type="submit" className="addrSubmit" disabled={pending}>
        {pending ? "Enregistrement…" : "Enregistrer"}
      </button>
      <p aria-live="polite" className={`addrMsg ${state.status}`}>
        {state.message}
      </p>
    </form>
  );
}
