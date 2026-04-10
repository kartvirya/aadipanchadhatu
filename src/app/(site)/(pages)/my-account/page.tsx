import MyAccount from "@/components/MyAccount";
import React from "react";

import { Metadata } from "next";
import { pageDescriptions } from "@/lib/site-metadata";

export const metadata: Metadata = {
  title: "My account",
  description: pageDescriptions.myAccount,
};

const MyAccountPage = () => {
  return (
    <main>
      <MyAccount />
    </main>
  );
};

export default MyAccountPage;
