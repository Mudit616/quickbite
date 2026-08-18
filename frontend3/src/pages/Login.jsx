import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { HiOutlineMail, HiOutlineLockClosed } from "react-icons/hi";
import AuthCard from "../components/auth/AuthCard";
import FormField from "../components/auth/FormField";
import AuthSubmitButton from "../components/auth/AuthSubmitButton";
import SocialAuthButtons from "../components/auth/SocialAuthButtons";
import ToggleSwitch from "../components/common/ToggleSwitch";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/useToast";
import { staggerContainer, fadeUp } from "../utils/motionVariants";

function validate({ email, password }) {
  const errors = {};
  if (!email.trim()) errors.email = "Email is required.";
  else if (!/^\S+@\S+\.\S+$/.test(email)) errors.email = "Enter a valid email address.";
  if (!password) errors.password = "Password is required.";
  return errors;
}

export default function Login() {
  const { login, isLoading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: "", password: "" });
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");

  const redirectTo = location.state?.from || "/";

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

    const result = await login({ ...form, rememberMe });
    if (result.success) {
      showToast(`Welcome back, ${result.user.name.split(" ")[0]}!`, "success");
      navigate(redirectTo, { replace: true });
    } else {
      setFormError(result.message);
    }
  };

  return (
    <AuthCard
      eyebrow="Welcome back"
      title="Sign in to QuickBite"
      subtitle="Pick up right where your last order left off."
      footer={
        <>
          New here?{" "}
          <Link to="/register" className="font-semibold text-chili hover:underline">
            Create an account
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
            placeholder="••••••••"
            autoComplete="current-password"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
          />
        </motion.div>

        <motion.div variants={fadeUp} className="flex items-center justify-between pt-1">
          <ToggleSwitch checked={rememberMe} onChange={setRememberMe} label="Remember me" />
          <Link to="/forgot-password" className="text-sm font-medium text-chili hover:underline">
            Forgot password?
          </Link>
        </motion.div>

        <motion.div variants={fadeUp}>
          <AuthSubmitButton loading={isLoading} loadingText="Signing in…">
            Sign in
          </AuthSubmitButton>
        </motion.div>

        <motion.div variants={fadeUp} className="flex items-center gap-3 py-1">
          <span className="h-px flex-1 bg-line" />
          <span className="text-xs font-medium uppercase tracking-wide text-muted">or continue with</span>
          <span className="h-px flex-1 bg-line" />
        </motion.div>

        <motion.div variants={fadeUp}>
          <SocialAuthButtons
            onUnavailable={(provider) => showToast(`${provider} sign-in isn't connected in this demo.`, "info")}
          />
        </motion.div>
      </motion.form>
    </AuthCard>
  );
}
