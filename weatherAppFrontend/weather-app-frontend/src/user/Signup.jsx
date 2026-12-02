import React, { useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";

import BPTN from "../images/BPTN.png";

import toast from "react-hot-toast";
import { Link } from "react-router-dom";
// Eye icon to display or hide password
import { AiFillEyeInvisible, AiFillEye } from "react-icons/ai";
import { signUpApi } from "../util/ApiUtil";

import {
  FIRSTNAME_MIN_LENGTH,
  FIRSTNAME_MAX_LENGTH,
  LASTNAME_MIN_LENGTH,
  LASTNAME_MAX_LENGTH,
  EMAIL_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  USERNAME_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_LENGTH,
} from "../common/constants";

// Yup validations for all fields in the sign up page
const SignupSchema = Yup.object().shape({
  firstName: Yup.string()
    .min(FIRSTNAME_MIN_LENGTH, "Too Short!")
    .max(FIRSTNAME_MAX_LENGTH, "Too Long!")
    .required("First Name cannot be empty"),
  lastName: Yup.string()
    .min(LASTNAME_MIN_LENGTH, "Too Short!")
    .max(LASTNAME_MAX_LENGTH, "Too Long!")
    .required("Last Name cannot be empty"),
  username: Yup.string()
    .min(USERNAME_MIN_LENGTH, "Too Short!")
    .max(USERNAME_MAX_LENGTH, "Too Long!")
    .required("User Name cannot be empty"),
  phone: Yup.string().required("Phone Number cannot be empty"),
  email: Yup.string()
    .email("Looks like this is not an email")
    .matches("[^@ ]+@[^@ ]+\\.[^@ ]+", "Email is not valid")
    .max(EMAIL_MAX_LENGTH, "Email is too long")
    .required("Email cannot be empty"),
  password: Yup.string()
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{8,})/,
      "Must Contain 8 Characters, One Uppercase, One Lowercase, One Number and One Special Case Character"
    )
    .min(PASSWORD_MIN_LENGTH, "Too Short!")
    .max(PASSWORD_MAX_LENGTH, "Too Long!")
    .required("Password cannot be blank"),
});

export default function Signup() {
  const [open, setOpen] = useState(false);

  // Submit form values to the signup endpoint and notify the user
  const onFormSubmit = async (values, actions) => {
    const apiResponse = await signUpApi(
      values.firstName,
      values.lastName,
      values.username,
      values.phone,
      values.email,
      values.password
    );

    if (apiResponse.status === 1) {
      toast(
        `Congratulations on successfully signing up!! Verification email has been sent to ${values.email}`
      );
      actions.resetForm();
    } else {
      toast(apiResponse.payLoad);
      actions.resetForm();
    }
  };

  // Handle toggle for Eye icon (password)
  const toggle = () => {
    setOpen((prev) => !prev);
  };

  return (
    <Formik
      initialValues={{
        firstName: "",
        lastName: "",
        username: "",
        email: "",
        phone: "",
        password: "",
      }}
      validationSchema={SignupSchema}
      onSubmit={onFormSubmit}
    >
      <div className="flex flex-col items-center justify-center min-h-screen px-4 py-6">
        <div className="flex flex-col items-center text-center">
          <img
            alt="Weather app logo"
            className="h-20 w-20"
            src="https://cdn-icons-png.flaticon.com/512/4052/4052984.png"
          />
          <h3 className="mt-2 text-4xl font-bold text-purple-800">Join us !</h3>
        </div>

        <div className="w-full max-w-lg px-4 py-5 mt-6 bg-white shadow-md rounded-lg sm:px-6 sm:py-6">
          <Form className="space-y-4">
            <div>
              <label
                className="block text-purple-700 text-md mb-1 text-left"
                htmlFor="firstName"
              >
                First Name
              </label>
              <Field
                id="firstName"
                type="text"
                name="firstName"
                placeholder="Enter your first name"
                className="block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              />
              <div className="text-red-600 text-xs italic mt-1 text-left">
                <ErrorMessage name="firstName" />
              </div>
            </div>

            <div>
              <label
                className="block text-purple-700 text-md mb-1 text-left"
                htmlFor="lastName"
              >
                Last Name
              </label>
              <Field
                id="lastName"
                type="text"
                name="lastName"
                placeholder="Enter your last name"
                className="block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              />
              <div className="text-red-600 text-xs italic mt-1 text-left">
                <ErrorMessage name="lastName" />
              </div>
            </div>

            <div>
              <label
                className="block text-purple-700 text-md mb-1 text-left"
                htmlFor="username"
              >
                Username
              </label>
              <Field
                id="username"
                type="text"
                name="username"
                placeholder="Enter your username"
                className="block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              />
              <div className="text-red-600 text-xs italic mt-1 text-left">
                <ErrorMessage name="username" />
              </div>
            </div>

            <div>
              <label
                className="block text-purple-700 text-md mb-1 text-left"
                htmlFor="phone"
              >
                Phone
              </label>
              <Field
                id="phone"
                type="text"
                name="phone"
                placeholder="Enter your phone number"
                className="block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              />
              <div className="text-red-600 text-xs italic mt-1 text-left">
                <ErrorMessage name="phone" />
              </div>
            </div>

            <div>
              <label
                className="block text-purple-700 text-md mb-1 text-left"
                htmlFor="email"
              >
                Email
              </label>
              <Field
                id="email"
                type="text"
                name="email"
                placeholder="Enter your email"
                className="block w-full border-gray-300 rounded-md shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
              />
              <div className="text-red-600 text-xs italic mt-1 text-left">
                <ErrorMessage name="email" />
              </div>
            </div>

            <div>
              <label
                className="block text-purple-700 text-md mb-1 text-left"
                htmlFor="password"
              >
                Password
              </label>
              <div className="flex items-center gap-2">
                <Field
                  id="password"
                  type={open ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  className="block w-full min-w-0 border-gray-300 rounded-md shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
                />
                <button
                  type="button"
                  onClick={toggle}
                  aria-label={open ? "Hide password" : "Show password"}
                  className="text-2xl text-gray-600 hover:text-purple-700 shrink-0"
                >
                  {open ? <AiFillEyeInvisible /> : <AiFillEye />}
                </button>
              </div>
              <div className="text-red-600 text-xs italic mt-1 text-left">
                <ErrorMessage name="password" />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full px-4 py-2 tracking-wide text-white transition-colors duration-200 bg-purple-700 rounded-md hover:bg-purple-600 focus:outline-none focus:bg-purple-600"
              >
                Register
              </button>
            </div>
          </Form>

          <div className="mt-4 text-sm text-gray-600 text-left">
            Already have an account?{" "}
            <Link to="/login" className="text-purple-600 hover:underline">
              Log in
            </Link>
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-center w-full px-3 py-2 space-x-3 border border-gray-200 rounded-md bg-gray-50">
              <p className="text-sm text-gray-700">Powered by</p>
              <span className="inline-flex items-center justify-center px-2.5 py-1 rounded bg-slate-900">
                <img
                  className="h-5 w-auto object-contain"
                  src={BPTN}
                  alt="Obsidi"
                />
              </span>
            </div>
          </div>
        </div>
      </div>
    </Formik>
  );
}