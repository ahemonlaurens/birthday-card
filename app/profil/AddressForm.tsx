"use client";

import { useActionState } from "react";
import { updateAddress, type AddressFormState } from "@/app/actions/address";
import {
  ADDRESS_FIELDS,
  ADDRESS_PURPOSE,
  INVITE_CONSENT_LABEL,
  type Address,
} from "@/lib/address";

export default function AddressForm({
  initialAddress,
  initialInviteConsent,
  hasLastName,
}: {
  initialAddress: Address;
  initialInviteConsent: boolean;
  hasLastName: boolean;
}) {
  const initialState: AddressFormState = {
    status: "idle",
    message: "",
    address: initialAddress,
    inviteConsent: initialInviteConsent,
    errors: {},
  };
  const [state, formAction, pending] = useActionState(updateAddress, initialState);
  const consentError = state.errors.inviteConsent;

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
              aria-describedby={error ? `${id}-error` : "addr-purpose"}
            />
            {error && (
              <span id={`${id}-error`} className="addrError">
                {error}
              </span>
            )}
          </div>
        );
      })}
      <p id="addr-purpose" className="addrPurpose">
        {ADDRESS_PURPOSE}
      </p>
      <div className="addrConsent">
        <label>
          <input
            // Re-mount when the saved value changes so the box reflects the server state.
            key={String(state.inviteConsent)}
            type="checkbox"
            name="inviteConsent"
            defaultChecked={state.inviteConsent}
            disabled={!hasLastName}
            aria-invalid={consentError ? true : undefined}
            aria-describedby="addr-consent-help"
          />
          {INVITE_CONSENT_LABEL}
        </label>
        <span id="addr-consent-help" className={consentError ? "addrError" : "addrHelp"}>
          {consentError ??
            (hasLastName
              ? "Facultatif. Nécessite une adresse complète. Vous pouvez décocher à tout moment."
              : "Renseignez d'abord votre nom ci-dessus pour pouvoir recevoir une invitation.")}
        </span>
      </div>
      <button type="submit" className="addrSubmit" disabled={pending}>
        {pending ? "Enregistrement…" : "Enregistrer"}
      </button>
      <p aria-live="polite" className={`addrMsg ${state.status}`}>
        {state.message}
      </p>
    </form>
  );
}
