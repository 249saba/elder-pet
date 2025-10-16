"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useFormik } from "formik";
import * as Yup from "yup";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import {
  useStripe,
  useElements,
  CardNumberElement,
  CardExpiryElement,
  CardCvcElement,
} from "@stripe/react-stripe-js";
import { handleToastMessage } from "@/components/toastify";
import { useApiRequest } from "@/components/utils/backendService/backendCall";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

const validationSchema = Yup.object({
  cardName: Yup.string().required("Card name is required"),
});

function PaymentForm() {
  const stripe = useStripe();
  const elements = useElements();

  const [loading, setLoading] = useState(false);
  const searchParams = useSearchParams();
  const router = useRouter();
  const { apiRequest } = useApiRequest();
  const vetID = searchParams.get("vetID") || "";
  const petID = searchParams.get("petID") || "";
    const EndTime = searchParams.get("endTime") || "";
  const StartDate = searchParams.get("Date") || "";
  const time = searchParams.get("time") || "";
  const duration = searchParams.get("duration") || "";
    const charges = searchParams.get("charges") || "";

  const formik = useFormik({
    initialValues: {
      cardName: "",
    },
    validationSchema,
    onSubmit: async (values) => {
      if (!stripe || !elements) return;

      setLoading(true);
      try {
        const { error, paymentMethod } = await stripe.createPaymentMethod({
          type: "card",
          card: elements.getElement(CardNumberElement)!,
          billing_details: {
            name: values.cardName,
          },
        });

        if (error) {
          console.error(error);
          handleToastMessage("error", error.message);
          setLoading(false);
          return;
        }
        if(paymentMethod){
           router.push(
                `/user/appointment-summary?vetID=${vetID}&endTime=${EndTime}&charges=${charges}&petID=${petID}&Date=${StartDate}&time=${time}&duration=${duration}&paymentMethodId=${paymentMethod?.id}`
              );
        }

        // let payload = {
        //   userId: vetID,
        //   amount: charges,
        //   currency: "usd",
        //   paymentMethodId: paymentMethod?.id,
        // };
        // apiRequest(
        //   "payments/create-payment-intent",
        //   "POST",
        //   JSON.stringify(payload),
        //   { "Content-Type": "application/json" }
        // ).then(async ({ ok, data }) => {
        //   if (ok && !data?.error) {
        //     const clientSecret = data.clientSecret;
        //     const { error, paymentIntent } = await stripe.confirmCardPayment(
        //       clientSecret,
        //       {
        //         payment_method: {
        //           card: elements.getElement(CardNumberElement)!,
        //           billing_details: {
        //             name: values.cardName,
        //           },
        //         },
        //       }
        //     );
        //     if (error) {
        //       handleToastMessage("error", error.message);
        //       setLoading(false);
        //       return;
        //     }
        //     if (paymentIntent?.status === "succeeded") {
        //        setLoading(false);
        //       handleToastMessage("success", "Payment successful!");
        //       router.push(
        //         `/user/appointment-summary?vetID=${vetID}&endTime=${EndTime}&charges=${charges}&petID=${petID}&Date=${StartDate}&time=${time}&duration=${duration}&paymentMethodId=${paymentMethod?.id}`
        //       );
        //     }
        //   }
        // });

        // if (!res.ok) throw new Error("Payment failed");

        // router.push("/user/appointment-summary");
      } catch (error) {
         setLoading(false);
         handleToastMessage("error", "Something went wrong");
             
      } 
    },
  });

  return (
    <div className="flex flex-col justify-center items-center px-4 md:py-10">
      <div className="w-full">
        <form
          onSubmit={formik.handleSubmit}
          className="md:space-y-6 sm:space-y-4"
        >
          {/* Card Name */}
          <div>
            <label className="md:text-sm sm:text-base font-bold text-[#424242] sm:mb-2 md:mb-1 block">
              Card Name
            </label>
            <input
              type="text"
              name="cardName"
              placeholder="Andrew Ainsley"
              value={formik.values.cardName}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className={`w-full h-[50px] px-4 font-semibold sm:py-3 md:py-2.5 bg-[#EEEEEE] text-sm rounded-[10px] outline-none placeholder:text-[#9E9E9E] ${
                formik.touched.cardName && formik.errors.cardName
                  ? "border border-red-500"
                  : ""
              }`}
            />
            {formik.touched.cardName && formik.errors.cardName && (
              <p className="text-red-500 text-xs mt-1">
                {formik.errors.cardName}
              </p>
            )}
          </div>

          {/* Card Number */}
          <div>
            <label className="md:text-sm sm:text-base font-bold text-[#424242] sm:mb-1 md:mb-1 block">
              Card Number
            </label>
            <div className="w-full font-semibold h-[50px] px-4 flex items-center bg-[#EEEEEE] text-sm rounded-[10px]">
              <CardNumberElement className="w-full bg-transparent outline-none" />
            </div>
          </div>

          {/* Expiry + CVV */}
          <div className="flex gap-4">
            <div className="w-1/2">
              <label className="md:text-sm sm:text-base font-bold text-[#424242] sm:mb-2 md:mb-1 block">
                Expiry
              </label>
              <div className="w-full font-semibold h-[50px] px-4 flex items-center bg-[#EEEEEE] text-sm rounded-[10px]">
                <CardExpiryElement className="w-full bg-transparent outline-none" />
              </div>
            </div>

            <div className="w-1/2">
              <label className="md:text-sm sm:text-base font-bold text-[#424242] sm:mb-2 md:mb-1 block">
                CVV
              </label>
              <div className="w-full font-semibold h-[50px] px-4 flex items-center bg-[#EEEEEE] text-sm rounded-[10px]">
                <CardCvcElement className="w-full bg-transparent outline-none" />
              </div>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={!stripe || loading}
            className="md:w-full sm:absolute md:relative sm:bottom-20 md:top-10 sm:w-[90%] cursor-pointer bg-[#DB7E2D] text-white font-extrabold sm:py-4 md:py-3 rounded-[10px] mt-8 hover:opacity-90 transition"
          >
            {loading ? "Processing..." : "Proceed Payment"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Elements stripe={stripePromise}>
      <PaymentForm />
    </Elements>
  );
}
