"use client";
// @flow strict
import { isValidEmail } from "../../../../utils/check-email";
import axios from "axios";
import { useState } from "react";
import { TbMailForward } from "react-icons/tb";
import { toast } from "react-toastify";

function ContactForm() {
  const [error, setError] = useState({ 
    email: false, 
    required: false
  });
  const [isLoading, setIsLoading] = useState(false);
  const [userInput, setUserInput] = useState({
    name: "",
    email: "",
    message: "",
  });

  const checkRequired = () => {
    if (userInput.email && userInput.message && userInput.name) {
      setError({ ...error, required: false });
    }
  };

  const handleSendMail = async (e) => {
    e.preventDefault();

    // Reset errors
    setError({ email: false, required: false });

    // Validate required fields
    if (!userInput.email || !userInput.message || !userInput.name) {
      setError({ ...error, required: true });
      toast.error("All fields are required!");
      return;
    }

    // Validate email
    if (!isValidEmail(userInput.email)) {
      setError({ ...error, email: true });
      toast.error("Please provide a valid email!");
      return;
    }

    try {
      setIsLoading(true);

      // Send contact form directly without reCAPTCHA
      console.log('Sending contact form...');
      const res = await axios.post('/api/contact', userInput, {
        timeout: 10000, // 10 second timeout
        headers: {
          'Content-Type': 'application/json'
        }
      });

      if (res.data.success) {
        toast.success(res.data.message || "Message sent successfully!");
        setUserInput({
          name: "",
          email: "",
          message: "",
        });
        setError({ email: false, required: false });
      } else {
        toast.error(res.data.message || "Failed to send message");
      }

    } catch (error) {
      console.error('Contact form error:', error);
      
      if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else if (error.message?.includes('timeout')) {
        toast.error("Request timed out. Please check your connection and try again.");
      } else if (error.message) {
        toast.error(error.message);
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <p className="font-medium mb-5 text-[#16f2b3] text-xl uppercase">Contact me</p>
      <div className="max-w-3xl text-white rounded-lg border border-[#464c6a] p-3 lg:p-5">
        <p className="text-sm text-[#d3d8e8]">
          {"If you have any questions or concerns, please don't hesitate to contact me. I am open to any work opportunities that align with my skills and interests."}
        </p>
        
        <form onSubmit={handleSendMail} className="mt-6 flex flex-col gap-4">
          {/* Name Field */}
          <div className="flex flex-col gap-2">
            <label className="text-base" htmlFor="name">
              Your Name: <span className="text-red-400">*</span>
            </label>
            <input
              id="name"
              className="bg-[#10172d] w-full border rounded-md border-[#353a52] focus:border-[#16f2b3] ring-0 outline-0 transition-all duration-300 px-3 py-2"
              type="text"
              maxLength="100"
              required={true}
              onChange={(e) => setUserInput({ ...userInput, name: e.target.value })}
              onBlur={checkRequired}
              value={userInput.name}
              placeholder="Enter your full name"
            />
          </div>

          {/* Email Field */}
          <div className="flex flex-col gap-2">
            <label className="text-base" htmlFor="email">
              Your Email: <span className="text-red-400">*</span>
            </label>
            <input
              id="email"
              className="bg-[#10172d] w-full border rounded-md border-[#353a52] focus:border-[#16f2b3] ring-0 outline-0 transition-all duration-300 px-3 py-2"
              type="email"
              maxLength="100"
              required={true}
              value={userInput.email}
              onChange={(e) => setUserInput({ ...userInput, email: e.target.value })}
              onBlur={() => {
                checkRequired();
                setError({ ...error, email: !isValidEmail(userInput.email) });
              }}
              placeholder="Enter your email address"
            />
            {error.email && (
              <p className="text-sm text-red-400">Please provide a valid email!</p>
            )}
          </div>

          {/* Message Field */}
          <div className="flex flex-col gap-2">
            <label className="text-base" htmlFor="message">
              Your Message: <span className="text-red-400">*</span>
            </label>
            <textarea
              id="message"
              className="bg-[#10172d] w-full border rounded-md border-[#353a52] focus:border-[#16f2b3] ring-0 outline-0 transition-all duration-300 px-3 py-2 resize-vertical"
              maxLength="500"
              name="message"
              required={true}
              onChange={(e) => setUserInput({ ...userInput, message: e.target.value })}
              onBlur={checkRequired}
              rows="4"
              value={userInput.message}
              placeholder="Write your message here..."
            />
            <div className="text-xs text-gray-400">
              {userInput.message.length}/500 characters
            </div>
          </div>

          {/* Error Messages */}
          <div className="flex flex-col items-center gap-2">
            {error.required && (
              <p className="text-sm text-red-400">All fields are required!</p>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              className="flex items-center gap-1 hover:gap-3 rounded-full bg-gradient-to-r from-pink-500 to-violet-600 px-5 md:px-12 py-2.5 md:py-3 text-center text-xs md:text-sm font-medium uppercase tracking-wider text-white no-underline transition-all duration-200 ease-out hover:text-white hover:no-underline md:font-semibold disabled:opacity-70 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                      fill="none"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Sending Message...
                </span>
              ) : (
                <span className="flex items-center gap-1">
                  Send Message
                  <TbMailForward size={20} />
                </span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ContactForm;