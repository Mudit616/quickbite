import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { HiOutlineMail, HiOutlineCheckCircle, HiOutlineArrowLeft } from "react-icons/hi";
import AuthCard from "../components/auth/AuthCard";
import FormField from "../components/auth/FormField";
import AuthSubmitButton from "../components/auth/AuthSubmitButton";
import { useAuth } from "../hooks/useAuth";
import { staggerContainer, fadeUp } from "../utils/motionVariants";

export default function ForgotPassword() {
  const { forgotPassword, isLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [demoResetPath, setDemoResetPath] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return setError("Email is required.");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
    setError("");

    const result = await forgotPassword(email);
    if (result.success === true) {
      setSent(true);
      setDemoResetPath(result.demoResetPath ?? null);
    } else {
      setSent(false);
      setError(result.message || "Something went wrong. Please try again.");
    }
  };

  return (
    <AuthCard
      eyebrow="Reset password"
      title={sent ? "Check your email" : "Forgot your password?"}
      subtitle={
        sent
          ? "We've sent reset instructions if that address is registered."
          : "Enter the email on your account and we'll send a reset link."
      }
      footer={
        <Link to="/login" className="inline-flex items-center gap-1.5 font-semibold text-chili hover:underline">
          <HiOutlineArrowLeft className="h-4 w-4" />
          Back to sign in
        </Link>
      }
    >
      <AnimatePresence mode="wait">
        {!sent ? (
          <motion.form
            key="form"
            variants={staggerContainer(0.08)}
            initial="hidden"
            animate="show"
            exit={{ opacity: 0 }}
            onSubmit={handleSubmit}
            noValidate
            className="space-y-4"
          >
            <motion.div variants={fadeUp}>
              <FormField
                label="Email"
                name="email"
                type="email"
                icon={HiOutlineMail}
                placeholder="you@example.com"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError("");
                }}
                error={error}
              />
            </motion.div>

            <motion.div variants={fadeUp}>
              <AuthSubmitButton loading={isLoading} loadingText="Sending link…">
                Send reset link
              </AuthSubmitButton>
            </motion.div>
          </motion.form>
        ) : (
          <motion.div
            key="sent"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col items-center text-center"
          >
            <span className="grid h-14 w-14 place-items-center rounded-full bg-basil/15 text-basil">
              <HiOutlineCheckCircle className="h-7 w-7" />
            </span>
            <p className="mt-4 text-sm text-ink-soft">
              Didn't get anything? Check your spam folder, or try a different address.
            </p>

            {demoResetPath && (
              <div className="mt-5 w-full rounded-xl border border-dashed border-mango-dark/50 bg-mango/10 p-3.5 text-left">
                <p className="text-xs font-semibold uppercase tracking-wide text-mango-dark">Demo shortcut</p>
                <p className="mt-1 text-xs text-ink-soft">
                  This app has no email server, so here's the link it would have sent:
                </p>
                <Link
                  to={demoResetPath}
                  className="mt-2 inline-block truncate text-xs font-medium text-chili hover:underline"
                >
                  {demoResetPath}
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setSent(false)}
              className="mt-5 text-sm font-medium text-chili hover:underline"
            >
              Use a different email
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </AuthCard>
  );
}
