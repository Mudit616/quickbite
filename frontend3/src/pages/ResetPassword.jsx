import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { HiOutlineLockClosed, HiOutlineExclamationCircle } from "react-icons/hi";
import AuthCard from "../components/auth/AuthCard";
import FormField from "../components/auth/FormField";
import AuthSubmitButton from "../components/auth/AuthSubmitButton";
import PasswordStrengthMeter from "../components/auth/PasswordStrengthMeter";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { staggerContainer, fadeUp } from "../utils/motionVariants";

export default function ResetPassword() {
  const { resetPassword, isLoading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [form, setForm] = useState({ password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    if (formError) setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.password) nextErrors.password = "Password is required.";
    else if (form.password.length < 8) nextErrors.password = "Use at least 8 characters.";
    if (form.confirmPassword !== form.password) nextErrors.confirmPassword = "Passwords don't match.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const result = await resetPassword({ token, password: form.password });
    if (result.success) {
      showToast(result.message, "success");
      navigate("/login", { replace: true });
    } else {
      setFormError(result.message);
    }
  };

  if (!token) {
    return (
      <AuthCard
        eyebrow="Reset password"
        title="Missing reset link"
        subtitle="This page needs a reset token from your email link."
      >
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-chili/15 text-chili">
            <HiOutlineExclamationCircle className="h-7 w-7" />
          </span>
          <p className="text-sm text-ink-soft">
            Head back to Forgot Password and request a fresh link.
          </p>
          <Link
            to="/forgot-password"
            className="rounded-full bg-chili px-6 py-2.5 text-sm font-medium text-paper transition-transform hover:scale-[1.03]"
          >
            Request a new link
          </Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      eyebrow="Reset password"
      title="Set a new password"
      subtitle="Choose something you haven't used before."
      footer={
        <Link to="/login" className="font-semibold text-chili hover:underline">
          Back to sign in
        </Link>
      }
    >
      <motion.form
        variants={staggerContainer(0.08)}
        initial="hidden"
        animate="show"
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
        {formError && (
          <motion.div
            variants={fadeUp}
            role="alert"
            className="rounded-xl border border-chili/30 bg-chili/10 px-4 py-2.5 text-sm font-medium text-chili-dark"
          >
            {formError}
          </motion.div>
        )}

        <motion.div variants={fadeUp}>
          <FormField
            label="New password"
            name="password"
            icon={HiOutlineLockClosed}
            isPassword
            placeholder="At least 8 characters"
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
          />
          <PasswordStrengthMeter password={form.password} />
        </motion.div>

        <motion.div variants={fadeUp}>
          <FormField
            label="Confirm new password"
            name="confirmPassword"
            icon={HiOutlineLockClosed}
            isPassword
            placeholder="Re-enter your password"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
          />
        </motion.div>

        <motion.div variants={fadeUp}>
          <AuthSubmitButton loading={isLoading} loadingText="Updating…">
            Update password
          </AuthSubmitButton>
        </motion.div>
      </motion.form>
    </AuthCard>
  );
}
