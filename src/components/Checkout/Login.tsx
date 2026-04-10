"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";

const Login = () => {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="bg-white shadow-1 rounded-[10px] py-5 px-5.5 text-dark-4 text-sm">
        Checking sign-in…
      </div>
    );
  }

  if (session?.user) {
    return (
      <div className="bg-white shadow-1 rounded-[10px] py-5 px-5.5 border-l-4 border-green-600">
        <p className="font-medium text-dark">Signed in</p>
        <p className="text-sm text-dark mt-1">{session.user.email}</p>
        {session.user.name ? (
          <p className="text-sm text-dark-4 mt-0.5">{session.user.name}</p>
        ) : null}
        <p className="text-custom-sm text-dark-4 mt-3">
          Your order will be placed on this account.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white shadow-1 rounded-[10px] border border-amber-200 bg-amber-50/80">
      <div className="py-5 px-5.5 sm:px-8.5">
        <p className="font-medium text-dark mb-2">Sign in to place your order</p>
        <p className="text-custom-sm text-dark-4 mb-5">
          Checkout requires an account. After signing in you&apos;ll return here to
          complete your order.
        </p>
        <Link
          href="/signin?callbackUrl=/checkout"
          className="inline-flex font-medium text-white bg-blue py-3 px-10.5 rounded-md ease-out duration-200 hover:bg-blue-dark"
        >
          Sign in
        </Link>
      </div>
    </div>
  );
};

export default Login;
