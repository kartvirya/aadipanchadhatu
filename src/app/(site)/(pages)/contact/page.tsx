export const dynamic = "force-dynamic";

import Contact from "@/components/Contact";
import { getWarehouseLocationFromDb } from "@/lib/cms/warehouse-location";
import { prisma } from "@/lib/db/client";
import { pageDescriptions } from "@/lib/site-metadata";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
  description: pageDescriptions.contact,
};

const ContactPage = async () => {
  const warehouse = await getWarehouseLocationFromDb(prisma);
  return (
    <main>
      <Contact warehouse={warehouse} />
    </main>
  );
};

export default ContactPage;
