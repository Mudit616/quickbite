import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { HiOutlineUser, HiOutlineMail, HiOutlineLockClosed } from "react-icons/hi";
import AuthCard from "../components/auth/AuthCard";
import FormField from "../components/auth/FormField";
import AuthSubmitButton from "../components/auth/AuthSubmitButton";
import SocialAuthButtons from "../components/auth/SocialAuthButtons";
import PasswordStrengthMeter from "../components/auth/PasswordStrengthMeter";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { staggerContainer, fadeUp } from "../utils/motionVariants";

function validate({ name, email, password, confirmPassword }) {
  const errors = {};
  if (!name.trim()) errors.name = "Name is required.";
  if (!email.trim()) errors.email = "Email is required.";
  else if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = "Enter a valid email address.";
  if (!password) errors.password = "Password is required.";
  else if (password.length < 8) errors.password = "Use at least 8 characters.";
  else if (!/(?=.*[A-Za-z])(?=.*\d)/.test(password))
    errors.password = "Password must contain at least one letter and one number.";
  if (confirmPassword !== password) errors.confirmPassword = "Passwords don't match.";
  return errors;
}

export default function Register() {
  const { register, isLoading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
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
    const validationErrors = validate(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const result = await register(form);
    if (result.success) {
      showToast(`Account created — welcome, ${result.user.name.split(" ")[0]}!`, "success");
      navigate("/", { replace: true });
    } else {
      setFormError(result.message);
    }
  };

  return (
    <AuthCard
      eyebrow="Get started"
      title="Create your account"
      subtitle="Save addresses, track orders, and reorder in one tap."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-chili hover:underline">
            Sign in
          </Link>
        </>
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
            label="Full name"
            name="name"
            icon={HiOutlineUser}
            placeholder="Ada Lovelace"
            autoComplete="name"
            value={form.name}
            onChange={handleChange}
            error={errors.name}
          />
        </motion.div>

        <motion.div variants={fadeUp}>
          <FormField
            label="Email"
            name="email"
            type="email"
            icon={HiOutlineMail}
            placeholder="you@example.com"
            autoComplete="email"
            value={form.email}
            onChange={handleChange}
            error={errors.email}
          />
        </motion.div>

        <motion.div variants={fadeUp}>
          <FormField
            label="Password"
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
            label="Confirm password"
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
          <AuthSubmitButton loading={isLoading} loadingText="Creating account…">
            Create account
          </AuthSubmitButton>
        </motion.div>

        <motion.div variants={fadeUp} className="flex items-center gap-3 py-1">
          <span className="h-px flex-1 bg-line" />
          <span className="text-xs font-medium uppercase tracking-wide text-muted">or continue with</span>
          <span className="h-px flex-1 bg-line" />
        </motion.div>

        <motion.div variants={fadeUp}>
          <SocialAuthButtons
            onUnavailable={(provider) => showToast(`${provider} sign-up isn't connected in this demo.`, "info")}
          />
        </motion.div>

        <motion.p variants={fadeUp} className="text-center text-[11px] leading-relaxed text-muted">
          By creating an account you agree to QuickBite's Terms of Service and Privacy Policy.
        </motion.p>
      </motion.form>
    </AuthCard>
  );
}
