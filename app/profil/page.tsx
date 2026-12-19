import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import AddressForm from "@/app/profil/AddressForm";

export default async function ProfilPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { street: true, postalCode: true, city: true, country: true },
  });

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
          <p className="profileName">{session.user.name ?? session.user.email}</p>
          <h2>Adresse</h2>
          <AddressForm initialAddress={initialAddress} />
        </div>
      </div>
    </div>
  );
}
