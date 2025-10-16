"use client";

import React from "react";

const TermsPage = () => {
  return (
    <div className="space-y-6 px-4">
      <div>
        <h2 className="sm:font-bold md:font-extrabold text-[#212121] md:text-lg sm:text-base mb-2">
          1. Your Responsibilities
        </h2>
        <ul className="list-disc list-inside space-y-2 pl-4 text-[#424242] font-semibold">
          <li>You must be at least 18 years old to use this app.</li>
          <li>
            Keep your login details safe. You’re responsible for anything done
            using your account.
          </li>
          <li>
            Whether you're a Pet Owner or a Veterinarian, you must provide
            accurate information.
          </li>
          <li>Don’t upload harmful, false, or offensive content.</li>
          <li>
            Veterinarians are solely responsible for the advice and services
            they provide through the app.
          </li>
        </ul>
      </div>

      <div>
        <h2 className="sm:font-bold md:font-extrabold text-[#212121] md:text-lg sm:text-base mb-2">2. Our Services</h2>
        <ul className="list-disc list-inside space-y-2 pl-4 text-[#424242] font-semibold">
          <li>
            The app helps Pet Owners track pet health and connect with
            Veterinarians.
          </li>
          <li>
            It also helps Veterinarians manage appointments and share pet
            updates.
          </li>
          <li>
            We do not offer veterinary services ourselves and are not
            responsible for any advice or services provided through the app.
          </li>
          <li>
            Some features may require payment. All fees are final unless stated
            otherwise.
          </li>
          <li>
            See our [Privacy Policy] to learn how your data is collected and
            used.
          </li>
        </ul>
      </div>

      <div>
        <h2 className="sm:font-bold md:font-extrabold text-[#212121] md:text-lg sm:text-base mb-2 ">3. Legal Staff</h2>
        <ul className="list-disc list-inside space-y-2 pl-4 text-[#424242] font-semibold">
          <li>
            We own all app content, branding, and design. Don’t copy or reuse
            without permission.
          </li>
          <li>
            We may update these Terms occasionally. We'll let you know through
            the app.
          </li>
          <li>We can suspend or delete accounts that violate our terms.</li>
        </ul>
      </div>
    </div>
  );
};

export default TermsPage;
