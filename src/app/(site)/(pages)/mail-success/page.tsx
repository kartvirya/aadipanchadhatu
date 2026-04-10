import React from "react";
import MailSuccess from "@/components/MailSuccess";

import { Metadata } from "next";
import { pageDescriptions } from "@/lib/site-metadata";

export const metadata: Metadata = {
  title: "Message sent",
  description: pageDescriptions.mailSuccess,
};

const MailSuccessPage = () => {
  return (
    <main>
      <MailSuccess />
    </main>
  );
};

export default MailSuccessPage;
