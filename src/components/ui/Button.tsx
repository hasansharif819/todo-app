const Button = ({
  variant = "default",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "danger" | "default";
}) => {
  const base =
    "inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-sm shadow-sm transition active:scale-[.98]";
  const variants: Record<string, string> = {
    default: "bg-white border border-gray-200 hover:bg-gray-50",
    primary: "bg-gray-900 text-white hover:bg-black",
    ghost: "bg-transparent hover:bg-gray-100",
    danger: "bg-red-600 text-white hover:bg-red-700",
  };
  return (
    <button
      className={`${base} ${variants[variant]} ${props.className || ""}`}
      {...props}
    />
  );
};

export default Button;
