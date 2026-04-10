import Signin from "@/components/Auth/Signin";
import React, { Suspense } from "react";
import { Metadata } from "next";
import { pageDescriptions } from "@/lib/site-metadata";

export const metadata: Metadata = {
  title: "Sign in",
  description: pageDescriptions.signin,
};

const SigninPage = () => {
  return (
    <main>
      <Suspense
        fallback={
          <div className="py-24 text-center text-dark-4">Loading sign in…</div>
        }
      >
        <Signin />
      </Suspense>
    </main>
  );
};

export default SigninPage;
