import React from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";
import { verifyEmailApi } from "../util/ApiUtil";

const emailVerificationSchema = Yup.object().shape({
  verificationCode: Yup.string().required("Email verification code is required"),
});

const VerifyEmail = () => {
  const { verificationCode } = useParams();
  const navigate = useNavigate();

  const onFormSubmit = async (values) => {
    const response = await verifyEmailApi(values.verificationCode);

    if (response.status === 1) {
      toast.success("Email verified successfully!");
      navigate("/login");
    } else {
      toast.error(response.payLoad || "Email verification failed.");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-5">
      <div className="max-w-xl p-8 text-center text-purple-800 bg-white shadow-xl lg:max-w-3xl rounded-3xl lg:p-12">
        <h3 className="text-2xl">Thanks for signing up</h3>
        <div className="flex justify-center my-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-24 h-24 text-green-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1"
              d="M3 19v-8.93a2 2 0 01.89-1.664l7-4.666a2 2 0 012.22 0l7 4.666A2 2 0 0121 10.07V19M3 19a2 2 0 002 2h14a2 2 0 002-2M3 19l6.75-4.5M21 19l-6.75-4.5M3 10l6.75 4.5M21 10l-6.75 4.5m0 0l-1.14.76a2 2 0 01-2.22 0l-1.14-.76"
            />
          </svg>
        </div>

        <div className="space-y-1">
          <p>We&apos;re happy you&apos;re here.</p>
          <p>Below is your verification code</p>
        </div>

        <Formik
          enableReinitialize
          initialValues={{
            verificationCode: verificationCode || "",
          }}
          validationSchema={emailVerificationSchema}
          onSubmit={onFormSubmit}
        >
          <Form>
            <div className="mt-4">
              <Field
                type="text"
                name="verificationCode"
                className="block w-full mt-1 text-center text-purple-800 border-gray-300 rounded-md shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              />
              <div className="mt-1 text-xs italic text-red-600">
                <ErrorMessage name="verificationCode" />
              </div>

              <button
                type="submit"
                className="px-4 py-2 mt-4 text-white bg-indigo-600 rounded hover:bg-indigo-700"
              >
                Verify Email
              </button>

              <p className="mt-5 text-sm">
                Note: The verification code is valid only for 24 hours
              </p>
            </div>
          </Form>
        </Formik>
      </div>
    </div>
  );
};

export default VerifyEmail;