import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { updateProfile } from "@/app/actions/profile";
import AddressForm from "@/app/profil/AddressForm";

export default async function ProfilPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      firstName: true,
      lastName: true,
      birthDate: true,
      street: true,
      postalCode: true,
      city: true,
      country: true,
      inviteConsent: true,
    },
  });

  const birthDateValue = user?.birthDate ? user.birthDate.toISOString().slice(0, 10) : "";

  const initialAddress = {
    street: user?.street ?? "",
    postalCode: user?.postalCode ?? "",
    city: user?.city ?? "",
    country: user?.country ?? "",
  };

  return (
    <div className="pg">
      <div className="pg_cont">
        <div className="topBar">
          <Link href="/" className="backLink">
            ← Retour à la carte
          </Link>
        </div>
        <div className="profileCard">
          <h1>Mon profil</h1>
          <p className="profileName">{session.user.email}</p>

          <h2>Identité</h2>
          <form action={updateProfile} className="profilForm">
            <label htmlFor="firstName">Prénom</label>
            <input
              id="firstName"
              name="firstName"
              type="text"
              required
              defaultValue={user?.firstName ?? ""}
            />

            <label htmlFor="lastName">Nom</label>
            <input
              id="lastName"
              name="lastName"
              type="text"
              required
              defaultValue={user?.lastName ?? ""}
            />

            <label htmlFor="birthDate">Date de naissance</label>
            <input id="birthDate" name="birthDate" type="date" defaultValue={birthDateValue} />

            <button type="submit" className="btn profilBtn">
              Valider
            </button>
          </form>

          <h2>Adresse</h2>
          <AddressForm
            initialAddress={initialAddress}
            initialInviteConsent={user?.inviteConsent ?? false}
            hasLastName={!!user?.lastName}
          />
        </div>
      </div>
    </div>
  );
}
